import Reveal from "./Reveal";
import { mision, vision } from "@/lib/nosotros";

const blocks = [mision, vision].map((b) => ({ title: b.titulo, text: b.texto }));

/**
 * Misión y visión: dos columnas separadas por la retícula, sin tarjetas. El
 * texto es el protagonista, así que va a tamaño de entrada.
 */
export default function MissionVision() {
  return (
    <div className="grid gap-16 border-t border-line-strong pt-10 md:grid-cols-2 md:gap-8">
      {blocks.map((block, i) => (
        <Reveal key={block.title} delay={60 + i * 120} as="article">
          <h2 className="font-display text-titulo-apoyo text-fg">
            <span className="ranura block">{block.title}</span>
          </h2>
          <p className="mt-6 max-w-[44ch] text-pretty text-entrada text-fg-muted">{block.text}</p>
        </Reveal>
      ))}
    </div>
  );
}
