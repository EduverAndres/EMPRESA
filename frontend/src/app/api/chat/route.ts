import { NextResponse, after } from "next/server";
import { buildSystemPrompt } from "@/lib/chat-context";
import { enviarOportunidad } from "@/lib/chat-lead";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
// Nemotron Ultra es un modelo grande (550B): una respuesta completa puede
// tardar 20-40 s. Sin esto, Vercel cortaría la función a los 10-15 s.
export const maxDuration = 60;

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY = 12;
const MODEL = process.env.NVIDIA_MODEL || "nvidia/nemotron-3-ultra-550b-a55b";
/**
 * Modelo de respaldo. Nemotron Ultra (550B) en el endpoint alojado de NVIDIA
 * tiene una latencia muy irregular: en pruebas respondió en 20 s y, minutos
 * después, no llegó a responder en 90 s. Si el principal no empieza a
 * contestar en `PRIMARY_WAIT_MS`, o falla, se pasa a este. `off` lo desactiva.
 */
const FALLBACK_MODEL = (() => {
  const v = (process.env.NVIDIA_FALLBACK_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b").trim();
  return v.toLowerCase() === "off" ? "" : v;
})();
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const UPSTREAM_TIMEOUT_MS = 55_000;
const PRIMARY_WAIT_MS = 15_000;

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

  /**
   * Pide la respuesta a un modelo. `esperaMaxima` limita solo el tiempo hasta
   * que llegan las cabeceras; una vez empieza a transmitir, manda el límite
   * global de `abortar`.
   */
  const pedir = async (model: string, esperaMaxima: number) => {
    const local = new AbortController();
    const cortar = () => local.abort();
    abortar.signal.addEventListener("abort", cortar);
    const espera = setTimeout(cortar, esperaMaxima);
    try {
      return await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          model,
          stream: true,
          temperature: 0.6,
          top_p: 0.95,
          max_tokens: 320,
          // Sin razonamiento visible: el modelo contesta directamente. Con él
          // activo, la respuesta tarda bastante más y gasta tokens en un texto
          // (`reasoning_content`) que el visitante nunca ve.
          chat_template_kwargs: { enable_thinking: false },
          messages: historial,
        }),
        signal: local.signal,
      });
    } finally {
      clearTimeout(espera);
    }
  };

  let upstream: Response;
  let modelo = MODEL;
  try {
    try {
      upstream = await pedir(MODEL, FALLBACK_MODEL ? PRIMARY_WAIT_MS : UPSTREAM_TIMEOUT_MS);
      const recuperable =
        upstream.status === 429 || upstream.status === 404 || upstream.status >= 500;
      if (FALLBACK_MODEL && !upstream.ok && recuperable) {
        await upstream.body?.cancel();
        throw new Error(`HTTP ${upstream.status}`);
      }
    } catch (err) {
      if (!FALLBACK_MODEL || abortar.signal.aborted) throw err;
      console.warn(
        `[chat] ${MODEL} no respondió a tiempo o falló (${err instanceof Error ? err.message : err}); se usa ${FALLBACK_MODEL}.`
      );
      modelo = FALLBACK_MODEL;
      upstream = await pedir(FALLBACK_MODEL, UPSTREAM_TIMEOUT_MS);
    }
  } catch (err) {
    clearTimeout(temporizador);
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

  // Los errores se resuelven antes de empezar a transmitir: una vez enviado el
  // primer byte del cuerpo ya no se puede cambiar el código de estado.
  if (!upstream.ok) {
    clearTimeout(temporizador);
    const data = await upstream.json().catch(() => null);
    const detalle =
      data?.error?.message ?? data?.detail ?? data?.title ?? `HTTP ${upstream.status}`;
    console.error("[chat] NVIDIA rechazó la petición:", upstream.status, detalle);

    if (upstream.status === 401 || upstream.status === 403) {
      return NextResponse.json(
        { error: "El asistente no está configurado correctamente. Escríbenos por WhatsApp." },
        { status: 503 }
      );
    }
    if (upstream.status === 429) {
      return NextResponse.json(
        { error: "El asistente está saturado en este momento. Intenta en unos minutos." },
        { status: 429 }
      );
    }
    if (upstream.status === 404) {
      console.error(
        `[chat] El modelo "${modelo}" no existe o no está disponible para esta clave.`
      );
    }

    return NextResponse.json(
      { error: "No se pudo obtener respuesta. Intenta de nuevo." },
      { status: 502 }
    );
  }

  if (!upstream.body) {
    clearTimeout(temporizador);
    return NextResponse.json(
      { error: "No se pudo obtener respuesta. Intenta de nuevo." },
      { status: 502 }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      let pendiente = "";
      let huboTexto = false;
      let bloqueado = false;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // Se normaliza CRLF a "\n" antes de buscar el corte entre eventos:
          // si el servidor usa CRLF, la búsqueda de "\n\n" no encontraría nada.
          pendiente += decoder
            .decode(value, { stream: true })
            .replace(/\r\n/g, "\n");

          // Los eventos SSE se separan por una línea en blanco. Un fragmento
          // puede cortar un evento por la mitad, así que lo que quede sin
          // cerrar se guarda para la siguiente vuelta.
          let corte: number;
          while ((corte = pendiente.indexOf("\n\n")) !== -1) {
            const evento = pendiente.slice(0, corte);
            pendiente = pendiente.slice(corte + 2);

            for (const linea of evento.split("\n")) {
              if (!linea.startsWith("data:")) continue;
              const carga = linea.slice(5).trim();
              if (!carga || carga === "[DONE]") continue;

              let json: unknown;
              try {
                json = JSON.parse(carga);
              } catch {
                continue;
              }

              // Formato OpenAI: el texto llega en `choices[0].delta.content`.
              // `reasoning_content` (si lo hubiera) se ignora a propósito.
              const dato = json as {
                choices?: {
                  finish_reason?: string | null;
                  delta?: { content?: string | null };
                }[];
              };

              const eleccion = dato.choices?.[0];
              if (eleccion?.finish_reason === "content_filter") bloqueado = true;
              // El widget muestra texto plano: se quitan los asteriscos de
              // negrita que algunos modelos añaden aunque se les pida no usarlos.
              const texto = (eleccion?.delta?.content ?? "").replace(/\*+/g, "");

              if (texto) {
                huboTexto = true;
                controller.enqueue(encoder.encode(texto));
              }
            }
          }
        }

        // El modelo terminó sin emitir texto: filtro de seguridad o respuesta
        // vacía. Se envía el mensaje de reserva por el mismo canal.
        if (!huboTexto) {
          controller.enqueue(
            encoder.encode(bloqueado ? SIN_TEXTO_BLOQUEADO : SIN_TEXTO_VACIO)
          );
        }
      } catch (err) {
        console.error("[chat] La transmisión se interrumpió:", err);
        // Si ya se envió texto no se añade nada: el visitante se queda con la
        // parte que sí llegó, que es más útil que un aviso pegado al final.
        if (!huboTexto) {
          controller.enqueue(encoder.encode(CORTE_INESPERADO));
        }
      } finally {
        clearTimeout(temporizador);
        reader.releaseLock();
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
