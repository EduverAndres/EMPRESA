import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

/** Circunferencia como trazo `d`, para que todo el glifo sean `<path>`. */
const circulo = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/**
 * Glifos de cada etapa, dibujados a mano en una caja de 48×48. Cada trazo se
 * dibuja al entrar en pantalla (`.trazo` con `pathLength={1}`), uno detrás de
 * otro.
 */
const glifos: string[][] = [
  // Descubrimiento: enfocar. Dos círculos concéntricos y una línea de mira.
  [circulo(24, 24, 17), circulo(24, 24, 8), "M24 2v10M24 36v10M2 24h10M36 24h10"],
  // Arquitectura: capas apiladas en isométrico.
  ["M24 8 42 17 24 26 6 17Z", "M6 24l18 9 18-9", "M6 31l18 9 18-9"],
  // Desarrollo iterativo: un ciclo abierto que vuelve sobre sí mismo.
  ["M38 16A16 16 0 1 0 40 28", "M38 6v10H28", circulo(24, 24, 3)],
  // Lanzamiento y soporte: señal que sigue viva después de salir.
  ["M2 30h10l5-14 7 24 6-18 4 8h12", "M2 42h44"],
];

const steps = [
  {
    title: "Descubrimiento",
    description:
      "Entendemos tu negocio, tus usuarios y el problema real antes de tocar una línea de código.",
  },
  {
    title: "Arquitectura y diseño",
    description:
      "Elegimos el stack y la arquitectura según lo que el proyecto necesita, no según lo que ya conocemos.",
  },
  {
    title: "Desarrollo iterativo",
    description:
      "Entregas frecuentes y comunicación constante: nada de meses de silencio hasta la entrega final.",
  },
  {
    title: "Lanzamiento y soporte",
    description:
      "Acompañamos el después: monitoreo, ajustes y soporte una vez el producto está en producción.",
  },
];

/**
 * Proceso: rail horizontal de ancho completo que se corta contra el borde
 * derecho de la pantalla. La línea superior se dibuja a medida que la sección
 * cruza la pantalla (`animation-timeline: view()`), y cada etapa tiene un nodo
 * sobre ella: es una secuencia real, así que la numeración sí informa.
 */
export default function Process() {
  return (
    <section className="relative pt-16 pb-28 [view-timeline-name:--proceso] sm:pt-24 sm:pb-48">
      <div className="contenedor">
        <SectionHeading
          kicker="Cómo trabajamos"
          title="Un proceso claro, de principio a fin"
          description="Cuatro etapas, sin sorpresas: en cada una sabes qué se está haciendo y qué sigue después."
        />
      </div>

      {/* El revelado envuelve al rail completo: los pasos que quedan fuera
          del recorte horizontal nunca llegarían a activarlo por sí solos. */}
      <Reveal delay={80} className="mt-16 sm:mt-24">
        <div className="rail-scroller overflow-x-auto pb-4">
          <ol className="relative flex w-max snap-x snap-mandatory gap-10 pr-5 pl-[max(1.25rem,calc((100vw-76rem)/2+2rem))] sm:gap-14 sm:pr-8 lg:pl-[max(2rem,calc((100vw-76rem)/2+2rem+18rem))]">
            {/* Línea de avance */}
            <span
              aria-hidden
              className="absolute top-[5px] right-0 left-0 h-px bg-line-strong"
            />
            <span
              aria-hidden
              className="rail-avance absolute top-[5px] right-0 left-0 h-px bg-fg"
            />

            {steps.map((step, i) => (
              <li
                key={step.title}
                className="relative w-[76vw] max-w-[19rem] flex-none snap-start pt-10 sm:w-[18rem]"
              >
                <span
                  aria-hidden
                  className="absolute top-0 left-0 size-[11px] rounded-full border border-fg bg-paper"
                />
                <div className="flex items-start justify-between">
                  <span aria-hidden className="numero-contorno font-display text-[5.5rem] leading-none">
                    {i + 1}
                  </span>
                  <svg
                    aria-hidden
                    viewBox="0 0 48 48"
                    className="mt-2 size-12 text-fg"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {glifos[i].map((d, k) => (
                      <path
                        key={k}
                        d={d}
                        pathLength={1}
                        className="trazo"
                        style={{ "--trazo-delay": `${300 + i * 180 + k * 160}ms` } as React.CSSProperties}
                      />
                    ))}
                  </svg>
                </div>
                <h3 className="font-display mt-8 text-titulo-card text-fg">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      {/* Prueba de método, no de resultados: mientras no haya casos de
          clientes que publicar, lo verificable es cómo se trabaja. */}
      <div className="contenedor mt-14 sm:mt-20">
        <p className="max-w-xl text-sm leading-relaxed text-fg-muted lg:ml-[calc(25%+0.5rem)]">
          Los casos de proyectos entregados llegan pronto. Mientras tanto, este
          es el método con el que trabajamos en cada uno.
        </p>
      </div>
    </section>
  );
}
