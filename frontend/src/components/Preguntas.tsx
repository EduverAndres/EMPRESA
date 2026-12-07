import { Plus } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { preguntas } from "@/lib/preguntas";

/**
 * Preguntas frecuentes con `<details>` nativo: funciona sin JavaScript, con
 * teclado y con lector de pantalla. La apertura se anima en CSS
 * (`.pregunta::details-content`) donde el navegador lo admite.
 *
 * Publica también el marcado FAQPage para buscadores, con el mismo texto.
 */
export default function Preguntas() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preguntas.map((p) => ({
      "@type": "Question",
      name: p.pregunta,
      acceptedAnswer: { "@type": "Answer", text: p.respuesta },
    })),
  };

  return (
    <section id="preguntas" className="relative scroll-mt-20 pt-16 pb-8 sm:pt-24 sm:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="contenedor">
        <SectionHeading
          size="apoyo"
          kicker="Preguntas frecuentes"
          title="Lo que conviene saber antes de escribir"
        />

        <Reveal delay={80} className="mt-12 border-t border-line-strong bg-paper sm:mt-16 lg:ml-[calc(25%+0.5rem)]">
          {preguntas.map((p) => (
            <details key={p.pregunta} className="pregunta group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-fg transition-colors hover:text-signal [&::-webkit-details-marker]:hidden">
                <span className="font-display text-lg sm:text-xl">{p.pregunta}</span>
                <span className="grid size-9 flex-none place-items-center rounded-full ring-1 ring-line-strong transition-[rotate,background-color,color] duration-500 ease-out-expo group-open:rotate-45 group-open:bg-fg group-open:text-paper">
                  <Plus size={16} strokeWidth={1.5} aria-hidden />
                </span>
              </summary>
              <p className="max-w-[60ch] pb-7 text-pretty text-fg-muted">{p.respuesta}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
