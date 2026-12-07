"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import LogoMark from "./LogoMark";
import { ABRIR_CHAT_EVENT } from "@/lib/chat-events";
import { siteConfig } from "@/lib/site-config";

interface Message {
  role: "user" | "model";
  text: string;
}

const GREETING: Message = {
  role: "model",
  text: `Hola, soy el consultor virtual de ${siteConfig.name}. Te ayudo con software a medida, datos, BI e inteligencia artificial. ¿Qué te gustaría resolver en tu negocio?`,
};

// Arrancar con la caja de texto vacía deja al visitante sin saber qué preguntar.
// Estas tres cubren las dudas más habituales antes de contactar.
const SUGGESTIONS = [
  "Llevo mi negocio en Excel y ya no me alcanza",
  "Quiero un tablero con los indicadores de mi empresa",
  "¿Cómo puedo usar IA en mi negocio?",
];

/** Separación entre el inicio del desvanecido de una letra y el de la siguiente. */
const LETRA_STAGGER_MS = 16;
/** Duración del desvanecido de cada letra. Debe coincidir con `.chat-letra`. */
const LETRA_FADE_MS = 280;
/** Tope de revelado para un mismo fragmento recibido. */
const FRAGMENTO_MAX_MS = 500;

/**
 * Reparto del desvanecido dentro de un fragmento recién llegado.
 *
 * El modelo no manda las letras de una en una: manda trozos. Sin escalonar,
 * cada trozo aparecería de golpe. Escalonándolo dentro del propio trozo se
 * mantiene la lectura letra a letra, pero sin inventarse un retardo que no
 * existe: el ritmo global lo sigue marcando la llegada real de los datos.
 */
function pasoDelFragmento(cantidad: number) {
  if (cantidad <= 1) return 0;
  return Math.min(LETRA_STAGGER_MS, FRAGMENTO_MAX_MS / cantidad);
}

/**
 * Respuesta del asistente, con revelado letra a letra mientras llega.
 *
 * El escalonado se hace con `animation-delay` por letra, así que la animación
 * corre entera en el compositor: no hay ni un temporizador de JavaScript por
 * carácter.
 *
 * La estructura —copia accesible + copia visible— es la misma durante y
 * después de la transmisión. Es deliberado: el panel es una región
 * `aria-live`, y si al terminar se sustituyera este marcado por texto plano,
 * el lector de pantalla vería un nodo nuevo y volvería a anunciar la respuesta
 * entera.
 */
function RespuestaAsistente({
  texto,
  streaming,
  delays,
}: {
  texto: string;
  streaming: boolean;
  delays?: number[];
}) {
  return (
    <>
      {/* Mientras llega texto, la copia accesible se mantiene vacía: anunciar
          cada fragmento haría que el lector leyera la respuesta a trozos. Se
          rellena entera, y una sola vez, al terminar. */}
      <span className="sr-only">{streaming ? "" : texto}</span>

      <span aria-hidden="true">
        {streaming
          ? // `Array.from` y no `split("")`: parte por caracteres reales y no
            // rompe emojis ni letras acentuadas compuestas.
            Array.from(texto).map((caracter, i) => (
              <span
                key={i}
                className="chat-letra"
                style={{ animationDelay: `${delays?.[i] ?? 0}ms` }}
              >
                {caracter}
              </span>
            ))
          : texto}
      </span>
    </>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  /** Índice del mensaje que se está recibiendo ahora mismo. */
  const [streamingIdx, setStreamingIdx] = useState<number | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const finStreamRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Retardo asignado a cada letra de la respuesta en curso.
   *
   * Es un ref y no estado porque cada letra tiene que conservar el suyo: si el
   * valor cambiara entre renders, el navegador reevaluaría animaciones ya
   * terminadas y las letras antiguas volverían a parpadear.
   */
  const delaysRef = useRef<number[]>([]);

  // Baja al último mensaje sin usar scroll suave: dentro de un panel corto el
  // desplazamiento animado se acumula y llega tarde a la respuesta siguiente.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Cerrar con Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Abrir desde fuera: hoy lo usa el botón secundario del hero.
  useEffect(() => {
    const abrir = () => {
      setOpen(true);
      // Si el panel ya estaba abierto, el efecto de foco de arriba no se
      // vuelve a disparar porque depende de `open`; se enfoca aquí para que
      // la acción siempre lleve el cursor a la caja de texto.
      inputRef.current?.focus();
    };
    window.addEventListener(ABRIR_CHAT_EVENT, abrir);
    return () => window.removeEventListener(ABRIR_CHAT_EVENT, abrir);
  }, []);

  // Cancela cualquier petición en vuelo y cualquier temporizador al desmontar.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (finStreamRef.current) clearTimeout(finStreamRef.current);
    },
    []
  );

  const send = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? input).trim();
      if (!text || loading) return;

      const next: Message[] = [...messages, { role: "user", text }];
      // La respuesta ocupará la posición siguiente a la del mensaje recién
      // añadido; se calcula aquí para poder ir actualizándola con cada trozo.
      const indiceRespuesta = next.length;

      setMessages(next);
      setInput("");
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      // Si el modelo no responde en 30 s, se corta en vez de dejar el
      // indicador "escribiendo" girando indefinidamente.
      // Nemotron Ultra puede tardar 20-40 s en una respuesta completa; el
      // servidor corta a los 55 s, así que el cliente espera un poco más.
      const timeout = setTimeout(() => controller.abort(), 60_000);

      if (finStreamRef.current) clearTimeout(finStreamRef.current);
      delaysRef.current = [];

      let acumulado = "";
      let creado = false;

      /** Reemplaza el contenido de la respuesta en curso. */
      const escribir = (contenido: string) => {
        setMessages((cur) => {
          const copia = [...cur];
          copia[indiceRespuesta] = { role: "model", text: contenido };
          return copia;
        });
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: next }),
          signal: controller.signal,
        });

        // Los errores siguen llegando como JSON con su código de estado: el
        // servidor los resuelve antes de empezar a transmitir.
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          setMessages((cur) => [
            ...cur,
            {
              role: "model",
              text: data.error || "No se pudo obtener respuesta.",
            },
          ]);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const trozo = decoder.decode(value, { stream: true });
          if (!trozo) continue;

          const previos = delaysRef.current.length;
          acumulado += trozo;
          const total = Array.from(acumulado).length;
          const paso = pasoDelFragmento(total - previos);
          for (let i = previos; i < total; i++) {
            delaysRef.current.push(Math.round((i - previos) * paso));
          }

          if (!creado) {
            creado = true;
            // El indicador de "escribiendo" desaparece con la primera letra,
            // no al final: ese es el cambio que se nota respecto a esperar la
            // respuesta entera.
            setLoading(false);
            setStreamingIdx(indiceRespuesta);
            setMessages((cur) => [
              ...cur,
              { role: "model", text: acumulado },
            ]);
          } else {
            escribir(acumulado);
          }
        }

        if (!creado) {
          setMessages((cur) => [
            ...cur,
            {
              role: "model",
              text: "No obtuve respuesta. ¿Puedes intentarlo de nuevo?",
            },
          ]);
        }
      } catch (err) {
        const aborted = err instanceof DOMException && err.name === "AbortError";
        const aviso = aborted
          ? "La respuesta tardó demasiado. Intenta de nuevo o escríbenos por WhatsApp."
          : "No se pudo conectar. Revisa tu conexión e intenta de nuevo.";

        if (creado) {
          // Ya había texto en pantalla: el aviso se añade al final en vez de
          // borrar lo que el visitante estaba leyendo.
          escribir(`${acumulado}\n\n${aviso}`);
        } else {
          setMessages((cur) => [...cur, { role: "model", text: aviso }]);
        }
      } finally {
        clearTimeout(timeout);
        abortRef.current = null;
        setLoading(false);

        // Se deja terminar el desvanecido del último fragmento antes de volver
        // a texto plano; si no, las últimas letras aparecerían de golpe.
        finStreamRef.current = setTimeout(
          () => setStreamingIdx(null),
          FRAGMENTO_MAX_MS + LETRA_FADE_MS
        );
      }
    },
    [input, loading, messages]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  // La caja crece con el texto hasta un tope, en vez de mostrar una barra de scroll.
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  };

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label={`Asistente de ${siteConfig.name}`}
          className="mb-4 flex h-[32rem] max-h-[calc(100svh-8rem)] w-[calc(100vw-2.5rem)] max-w-sm origin-bottom-right animate-sube flex-col overflow-hidden rounded-md bg-paper-raised ring-1 ring-line-strong shadow-[0_40px_90px_-30px_rgba(14,15,18,0.45)] sm:w-[24rem]"
        >
          <header className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <LogoMark size={30} className="flex-none text-fg" />
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-base text-fg">
                Consultor {siteConfig.name}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-fg-subtle">
                <span className="size-1.5 rounded-full bg-success" />
                En línea, responde con IA
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar chat"
              onClick={() => setOpen(false)}
              className="flex size-8 flex-none items-center justify-center rounded text-fg-subtle transition-colors hover:bg-fg/5 hover:text-fg"
            >
              <X size={16} />
            </button>
          </header>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-atomic="false"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[86%] whitespace-pre-wrap rounded-md px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-fg text-paper-raised"
                      : "bg-paper text-fg ring-1 ring-line"
                  }`}
                >
                  {m.role === "model" ? (
                    <RespuestaAsistente
                      texto={m.text}
                      streaming={streamingIdx === i}
                      delays={delaysRef.current}
                    />
                  ) : (
                    m.text
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-md bg-paper px-4 py-3.5 ring-1 ring-line">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="typing-dot size-1.5 rounded-full bg-fg"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {showSuggestions && (
              <div className="space-y-2 pt-1">
                <p className="text-xs text-fg-subtle">Prueba con:</p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="block w-full rounded-md px-3.5 py-2.5 text-left text-sm text-fg-muted ring-1 ring-line transition-colors hover:bg-fg hover:text-paper-raised"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-end gap-2 border-t border-line p-3">
            <label htmlFor="chat-input" className="sr-only">
              Escribe tu pregunta
            </label>
            <textarea
              id="chat-input"
              ref={inputRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Escribe tu pregunta..."
              className="max-h-24 flex-1 resize-none rounded-md bg-paper px-3.5 py-2.5 text-sm text-fg ring-1 ring-line transition-shadow placeholder:text-fg-subtle focus:ring-signal focus:outline-none focus-visible:outline-none"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={loading || !input.trim()}
              aria-label="Enviar mensaje"
              className="flex size-10 flex-none items-center justify-center rounded-md bg-fg text-paper-raised transition-colors hover:bg-signal disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        {!open && (
          <span className="hidden rounded-md bg-paper-raised px-4 py-2.5 text-sm text-fg ring-1 ring-line shadow-[0_20px_40px_-25px_rgba(14,15,18,0.5)] sm:block">
            ¿Tienes dudas? Pregúntanos
          </span>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar chat" : "Abrir chat"}
          aria-expanded={open}
          className="relative flex size-14 flex-none items-center justify-center rounded-full bg-fg text-paper-raised ring-1 ring-paper/25 shadow-[0_20px_40px_-18px_rgba(14,15,18,0.6)] transition-colors duration-500 hover:bg-signal"
        >
          {!open && (
            <span
              aria-hidden
              className="animate-pulse-ring absolute inset-0 rounded-full bg-signal/40"
            />
          )}
          <span className="relative">
            {open ? <X size={22} /> : <MessageCircle size={22} />}
          </span>
        </button>
      </div>
    </div>
  );
}
