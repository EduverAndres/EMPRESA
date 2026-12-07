"use client";

import { ABRIR_CHAT_EVENT } from "@/lib/chat-events";

/**
 * Paso de menor compromiso del hero: abre el asistente en vez de pedir datos.
 *
 * Es un `<button>` y no un enlace porque no navega a ningún sitio; así se
 * comporta como espera el teclado (Enter y Espacio) y los lectores de pantalla
 * lo anuncian como lo que es. `aria-haspopup` avisa de que abre un diálogo.
 */
export default function AssistantButton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new CustomEvent(ABRIR_CHAT_EVENT))}
      className={`btn btn-secundario group ${className}`}
    >
      <span aria-hidden className="relative flex size-2">
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-signal" />
        <span className="relative size-2 rounded-full bg-signal" />
      </span>
      Pregúntale al asistente
    </button>
  );
}
