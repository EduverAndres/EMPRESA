import { Check, Minus } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

/**
 * Los tres diferenciadores de `nexus-marca`, enfrentados a lo que el cliente
 * suele encontrar. «Lo habitual» describe una experiencia frecuente, no a un
 * competidor concreto.
 */
const filas = [
  {
    criterio: "Qué construyen",
    habitual: "Una página web o un catálogo, y hasta ahí.",
    nexus:
      "Además modelamos tus datos, armamos tableros y conectamos modelos de lenguaje a tu operación.",
  },
  {
    criterio: "Con qué lo construyen",
    habitual: "La misma plantilla y la misma herramienta para todos los proyectos.",
    nexus:
      "El stack lo elige el problema: lo que necesita tu proyecto, no lo que ya sabemos usar.",
  },
  {
    criterio: "Después de entregar",
    habitual: "El proyecto se entrega y el contacto se enfría.",
    nexus:
      "Seguimos ahí: ajustes, soporte y monitoreo con el producto en uso, en los términos pactados al empezar.",
  },
];

/**
 * Comparativa en tabla real (semántica y legible por lectores de pantalla).
 * En móvil cada fila se apila y cada celda muestra su encabezado.
 *
 * La columna de NEXUS lleva una línea de señal que se traza de arriba abajo
 * al entrar en pantalla (`.linea-y`): es el único acento de la sección.
 */
export default function Diferencia() {
  return (
    <section className="relative pt-24 pb-12 sm:pt-36 sm:pb-16">
      <div className="contenedor">
        <SectionHeading
          kicker="La diferencia"
          title="Lo que cambia cuando trabajas con nosotros"
          description="Tres diferencias concretas frente a lo que se suele encontrar en el mercado."
        />

        <Reveal delay={80} className="mt-14 bg-paper sm:mt-20 lg:ml-[calc(25%+0.5rem)]">
          <table className="w-full border-collapse text-left max-md:block">
            <caption className="sr-only">
              Comparativa entre lo habitual en el mercado y la forma de trabajar de NEXUS
            </caption>
            <thead className="max-md:hidden">
              <tr className="border-b border-line-strong text-sm">
                <th scope="col" className="w-[22%] pb-4 font-medium text-fg-subtle">
                  <span className="sr-only">Criterio</span>
                </th>
                <th scope="col" className="w-[34%] pb-4 pr-8 font-medium text-fg-subtle">
                  Lo habitual
                </th>
                <th scope="col" className="relative pb-4 pl-8 font-medium text-fg">
                  Con NEXUS
                </th>
              </tr>
            </thead>
            <tbody className="max-md:block">
              {filas.map((f, i) => (
                <tr
                  key={f.criterio}
                  className="border-b border-line align-top max-md:block max-md:py-6"
                >
                  <th
                    scope="row"
                    className="py-7 pr-6 font-display text-titulo-card font-normal text-fg max-md:block max-md:py-0"
                  >
                    {f.criterio}
                  </th>
                  <td className="py-7 pr-8 text-fg-subtle max-md:mt-4 max-md:block max-md:py-0">
                    <span className="flex gap-3">
                      <Minus size={16} strokeWidth={1.5} aria-hidden className="mt-1 flex-none" />
                      <span>
                        <span className="sr-only md:hidden">Lo habitual: </span>
                        {f.habitual}
                      </span>
                    </span>
                  </td>
                  <td className="relative py-7 pl-8 text-fg max-md:mt-3 max-md:block max-md:py-0 max-md:pl-0">
                    <span
                      aria-hidden
                      className="linea-y absolute top-0 bottom-0 left-0 w-px bg-signal max-md:hidden"
                      style={{ "--trazo-delay": `${300 + i * 180}ms` } as React.CSSProperties}
                    />
                    <span className="flex gap-3">
                      <Check size={16} strokeWidth={1.75} aria-hidden className="mt-1 flex-none text-signal" />
                      <span>
                        <span className="sr-only md:hidden">Con NEXUS: </span>
                        {f.nexus}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}
