import Reveal from "./Reveal";

const blocks = [
  {
    title: "Misión",
    text: "Ayudar a negocios y personas a convertir sus ideas en software sólido, escalable y hecho a medida, acompañándolos de cerca en cada etapa con procesos claros, comunicación honesta y atención al detalle desde el primer día.",
  },
  {
    title: "Visión",
    text: "Convertirnos en un estudio de desarrollo de referencia, reconocido por la calidad de nuestro trabajo, la innovación constante y las relaciones de confianza que construimos con cada cliente que crece junto a nosotros.",
  },
];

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
