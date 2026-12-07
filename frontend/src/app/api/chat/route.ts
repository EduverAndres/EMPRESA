import { NextResponse, after } from "next/server";
import { buildSystemPrompt } from "@/lib/chat-context";
import { enviarOportunidad } from "@/lib/chat-lead";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
// Margen para respuestas largas o un modelo lento; lo normal es 1-4 s.
export const maxDuration = 60;

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY = 12;
/**
 * Modelos, elegidos por latencia medida en el endpoint alojado de NVIDIA
 * (diciembre de 2026, prompt real de ~1.500 tokens):
 *  - Super 120B: primera palabra en ~0,8 s, respuesta completa en ~1,2 s.
 *  - Lightning 30B: primera palabra en ~0,5 s, completa en 3-4 s.
 *  - Ultra 550B: primera palabra en 12 s en el mejor caso y, en 2 de 3
 *    intentos, sin respuesta en 60 s. No sirve para un chat en vivo.
 * `NVIDIA_MODEL` y `NVIDIA_FALLBACK_MODEL` los sobrescriben; `off` desactiva
 * el respaldo.
 */
const MODEL = process.env.NVIDIA_MODEL?.trim() || "nvidia/nemotron-3.5-super-vl-120b-a12b";
const FALLBACK_MODEL = (() => {
  const v = (process.env.NVIDIA_FALLBACK_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b").trim();
  return v.toLowerCase() === "off" || v === MODEL ? "" : v;
})();
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
/** Límite de toda la respuesta, transmisión incluida. */
const UPSTREAM_TIMEOUT_MS = 45_000;
/**
 * Si el principal no ha dado la primera palabra en este tiempo, se lanza el
 * respaldo en paralelo y se queda la respuesta que llegue antes. Se mide la
 * primera palabra y no las cabeceras: un modelo saturado puede abrir la
 * conexión enseguida y luego tardar en escribir.
 */
const HEDGE_MS = 2_500;

class ErrorHttp extends Error {
  constructor(public status: number, detalle: string) {
    super(detalle);
  }
}

// Respuestas de reserva cuando el modelo termina sin producir texto. Van
// dentro del propio flujo y no como error HTTP: para cuando se sabe que no hay
// texto, la respuesta ya se está transmitiendo y el código de estado ya se
// envió.
const SIN_TEXTO_BLOQUEADO =
  "No puedo responder a eso. ¿Tienes alguna otra pregunta sobre nuestros servicios?";
const SIN_TEXTO_VACIO =
  "No tengo una respuesta clara para eso. ¿Puedes reformular tu pregunta?";
const CORTE_INESPERADO =
  "Se interrumpió la respuesta. Intenta de nuevo o escríbenos por WhatsApp.";

export async function POST(request: Request) {
  // Sin límite, un script puede vaciar la cuota de la API en minutos.
  const limit = rateLimit(request, { key: "chat", max: 20, windowMs: 60_000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Demasiadas preguntas seguidas. Espera un momento e intenta de nuevo." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let body: { messages?: ChatMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return NextResponse.json({ error: "Falta el mensaje." }, { status: 400 });
  }

  const trimmed = messages.slice(-MAX_HISTORY).map((m) => ({
    role: m.role === "model" ? "model" : "user",
    text: String(m.text ?? "").slice(0, MAX_MESSAGE_LENGTH),
  }));

  const lastUserMessage = [...trimmed].reverse().find((m) => m.role === "user");
  if (!lastUserMessage?.text.trim()) {
    return NextResponse.json({ error: "Falta el mensaje." }, { status: 400 });
  }

  // El widget arranca siempre con un saludo del asistente. Se descarta: no
  // aporta contexto y la conversación queda empezando por el visitante.
  while (trimmed.length > 0 && trimmed[0].role === "model") trimmed.shift();

  // Si el visitante acaba de escribir su teléfono o correo, se avisa al
  // equipo con la conversación. Va en `after` para no retrasar la respuesta.
  after(() => enviarOportunidad(trimmed as { role: "user" | "model"; text: string }[]));

  const apiKey = process.env.NVIDIA_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      "[chat] Falta NVIDIA_API_KEY en las variables de entorno. Revisa /api/health."
    );
    return NextResponse.json(
      { error: "El asistente no está disponible ahora mismo. Escríbenos por WhatsApp y te respondemos." },
      { status: 503 }
    );
  }

  // El tiempo límite cubre toda la transmisión, no solo la primera respuesta:
  // si el modelo se queda a medias, el flujo se corta en vez de dejar al
  // visitante mirando una respuesta que nunca termina.
  const abortar = new AbortController();
  const temporizador = setTimeout(() => abortar.abort(), UPSTREAM_TIMEOUT_MS);

  const historial = [
    { role: "system", content: buildSystemPrompt() },
    ...trimmed.map((m) => ({
      role: m.role === "model" ? "assistant" : "user",
      content: m.text,
    })),
  ];

  const cuerpo = (model: string) =>
    JSON.stringify({
      model,
      stream: true,
      temperature: 0.7,
      top_p: 0.95,
      // Un chat se lee como un mensaje de WhatsApp: corto. Además acota el
      // tiempo total de cada respuesta.
      max_tokens: 220,
      // Sin razonamiento visible: el modelo contesta directamente. Con él
      // activo, la respuesta tarda bastante más y gasta tokens en un texto
      // (`reasoning_content`) que el visitante nunca ve.
      chat_template_kwargs: { enable_thinking: false },
      messages: historial,
    });

  /**
   * Abre la respuesta de un modelo como una secuencia de fragmentos de texto.
   * Lanza `ErrorHttp` si NVIDIA rechaza la petición. Al terminar, `estado`
   * dice si el filtro de contenido cortó la respuesta.
   */
  type Intento = {
    modelo: string;
    control: AbortController;
    textos: AsyncGenerator<string>;
    primero: Promise<IteratorResult<string>>;
    estado: { bloqueado: boolean };
    fallo?: unknown;
  };

  const iniciar = (modelo: string): Intento => {
    const control = new AbortController();
    abortar.signal.addEventListener("abort", () => control.abort());
    const estado = { bloqueado: false };

    const textos = (async function* () {
      const res = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          Accept: "text/event-stream",
        },
        body: cuerpo(modelo),
        signal: control.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        const detalle =
          data?.error?.message ?? data?.detail ?? data?.title ?? `HTTP ${res.status}`;
        throw new ErrorHttp(res.status, String(detalle));
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let pendiente = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          // Se normaliza CRLF a "\n" antes de buscar el corte entre eventos.
          pendiente += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");

          // Los eventos SSE se separan por una línea en blanco. Un fragmento
          // puede cortar un evento por la mitad: lo que quede sin cerrar se
          // guarda para la siguiente vuelta.
          let corte: number;
          while ((corte = pendiente.indexOf("\n\n")) !== -1) {
            const evento = pendiente.slice(0, corte);
            pendiente = pendiente.slice(corte + 2);
            for (const linea of evento.split("\n")) {
              if (!linea.startsWith("data:")) continue;
              const carga = linea.slice(5).trim();
              if (!carga || carga === "[DONE]") continue;
              let dato: {
                choices?: { finish_reason?: string | null; delta?: { content?: string | null } }[];
              };
              try {
                dato = JSON.parse(carga);
              } catch {
                continue;
              }
              // Formato OpenAI: el texto llega en `choices[0].delta.content`;
              // `reasoning_content` se ignora a propósito.
              const eleccion = dato.choices?.[0];
              if (eleccion?.finish_reason === "content_filter") estado.bloqueado = true;
              // El widget muestra texto plano: se quitan los asteriscos de
              // negrita que algunos modelos añaden aunque se les pida no usarlos.
              const texto = (eleccion?.delta?.content ?? "").replace(/\*+/g, "");
              if (texto) yield texto;
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    })();

    return { modelo, control, textos, primero: textos.next(), estado };
  };

  /**
   * Carrera hasta la primera palabra. Empieza el principal; el respaldo entra
   * si el principal falla o tarda más de `HEDGE_MS`. Gana el primero que
   * escribe algo (o que termina sin texto, que también es una respuesta).
   */
  const intentos: Intento[] = [iniciar(MODEL)];
  let respaldoLanzado = !FALLBACK_MODEL;
  const lanzarRespaldo = () => {
    if (respaldoLanzado) return;
    respaldoLanzado = true;
    intentos.push(iniciar(FALLBACK_MODEL));
  };
  let relojHedge: ReturnType<typeof setTimeout> | undefined;
  const hedge = new Promise<"hedge">((r) => {
    relojHedge = setTimeout(() => r("hedge"), HEDGE_MS);
  });

  let ganador: Intento;
  let primero: IteratorResult<string>;
  try {
    while (true) {
      const vivos = intentos.filter((x) => x.fallo === undefined);
      if (vivos.length === 0) throw intentos[intentos.length - 1].fallo;

      const r = await Promise.race<
        "hedge" | { x: Intento; v?: IteratorResult<string>; e?: unknown }
      >([
        ...vivos.map((x) =>
          x.primero.then(
            (v) => ({ x, v }),
            (e) => ({ x, e: e ?? new Error("fallo") })
          )
        ),
        ...(respaldoLanzado ? [] : [hedge]),
      ]);

      if (r === "hedge") {
        lanzarRespaldo();
        continue;
      }
      if (r.e !== undefined) {
        r.x.fallo = r.e;
        if (!(r.e instanceof DOMException)) {
          console.warn(
            `[chat] ${r.x.modelo} falló (${r.e instanceof Error ? r.e.message : r.e}).`
          );
        }
        // 401/403: la clave es mala para todos los modelos; no tiene sentido
        // probar el respaldo.
        if (r.e instanceof ErrorHttp && (r.e.status === 401 || r.e.status === 403)) {
          throw r.e;
        }
        lanzarRespaldo();
        continue;
      }
      ganador = r.x;
      primero = r.v!;
      break;
    }
  } catch (err) {
    clearTimeout(temporizador);
    clearTimeout(relojHedge);
    intentos.forEach((x) => x.control.abort());

    if (err instanceof ErrorHttp) {
      console.error("[chat] NVIDIA rechazó la petición:", err.status, err.message);
      if (err.status === 401 || err.status === 403) {
        return NextResponse.json(
          { error: "El asistente no está configurado correctamente. Escríbenos por WhatsApp." },
          { status: 503 }
        );
      }
      if (err.status === 429) {
        return NextResponse.json(
          { error: "El asistente está saturado en este momento. Intenta en unos minutos." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: "No se pudo obtener respuesta. Intenta de nuevo." },
        { status: 502 }
      );
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      console.error("[chat] NVIDIA no respondió dentro del tiempo límite.");
      return NextResponse.json(
        { error: "La respuesta tardó demasiado. Intenta de nuevo." },
        { status: 504 }
      );
    }
    console.error("[chat] Error inesperado:", err);
    return NextResponse.json(
      { error: "No se pudo obtener respuesta. Intenta de nuevo." },
      { status: 500 }
    );
  }

  // Hay ganador: se cancela el resto para no gastar cuota.
  clearTimeout(relojHedge);
  for (const x of intentos) {
    if (x !== ganador) {
      x.control.abort();
      x.primero.catch(() => {});
    }
  }
  if (ganador.modelo !== MODEL) {
    console.warn(`[chat] Respondió el respaldo ${ganador.modelo}.`);
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let huboTexto = false;
      try {
        if (!primero.done && primero.value) {
          huboTexto = true;
          controller.enqueue(encoder.encode(primero.value));
        }
        if (!primero.done) {
          for await (const texto of ganador.textos) {
            huboTexto = true;
            controller.enqueue(encoder.encode(texto));
          }
        }
        // El modelo terminó sin emitir texto: filtro de seguridad o respuesta
        // vacía. Se envía el mensaje de reserva por el mismo canal.
        if (!huboTexto) {
          controller.enqueue(
            encoder.encode(ganador.estado.bloqueado ? SIN_TEXTO_BLOQUEADO : SIN_TEXTO_VACIO)
          );
        }
      } catch (err) {
        console.error("[chat] La transmisión se interrumpió:", err);
        // Si ya se envió texto no se añade nada: el visitante se queda con la
        // parte que sí llegó, que es más útil que un aviso pegado al final.
        if (!huboTexto) controller.enqueue(encoder.encode(CORTE_INESPERADO));
      } finally {
        clearTimeout(temporizador);
        controller.close();
      }
    },

    cancel() {
      // El visitante cerró la pestaña o canceló: se corta también la petición
      // al modelo en vez de dejarla consumiendo cuota.
      clearTimeout(temporizador);
      abortar.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      // Evita que un proxy intermedio acumule la respuesta y la entregue de
      // golpe, que anularía el streaming.
      "X-Accel-Buffering": "no",
    },
  });
}
