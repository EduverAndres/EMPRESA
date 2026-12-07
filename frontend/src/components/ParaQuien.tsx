import Link from "next/link";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

/**
 * Glifos de cada situación en una caja de 48×48. Se dibujan trazo a trazo al
 * entrar en pantalla (`.trazo`).
 */
const glifos: Record<string, string[]> = {
  // Hoja de cálculo con un mensaje encima: el negocio llevado a mano.
  manual: [
    "M4 8h30v26H4Z",
    "M4 16h30M4 25h30M14 8v26M24 8v26",
    "M30 30h15v10h-7l-4 4v-4h-4Z",
  ],
  // Un punto de partida y una trayectoria que sale hacia arriba: la idea.
  idea: ["M8 40a3 3 0 1 0 6 0a3 3 0 1 0-6 0", "M14 37 40 10", "M30 9h11v11", "M4 46h40"],
  // Tres sistemas con conexiones cortadas: no se hablan entre sí.
  sistemas: [
    "M3 5h13v13H3Z",
    "M32 5h13v13H32Z",
    "M17.5 30h13v13h-13Z",
    "M16 11.5h5M27 11.5h5",
    "M9.5 18v6M38.5 18v6",
  ],
};

const perfiles = [
  {
    glifo: "manual",
    titulo: "Tu negocio funciona, pero a mano",
    hoy: "Inventario, pedidos o clientes repartidos entre Excel y WhatsApp. Se escapan cosas y se van las horas.",
    respuesta:
      "Lo pasamos a un sistema propio: un solo lugar, con los datos al día y las tareas repetitivas automatizadas.",
    enlaces: [
      { label: "Software a medida", href: "/servicios/software-a-medida" },
      { label: "Bases de datos", href: "/servicios/bases-de-datos" },
    ],
  },
  {
    glifo: "idea",
    titulo: "Tienes una idea y quieres probarla",
    hoy: "Quieres una primera versión en el mercado y no sabes por dónde empezar ni cuánto puede costar.",
    respuesta:
      "Definimos contigo lo mínimo que hay que construir para salir a probar, y lo construimos bien desde el principio.",
    enlaces: [
      { label: "Desarrollo web", href: "/servicios/desarrollo-web" },
      { label: "Aplicaciones móviles", href: "/servicios/aplicaciones-moviles" },
    ],
  },
  {
    glifo: "sistemas",
    titulo: "Tus sistemas no se hablan",
    hoy: "Ya tienes herramientas montadas, pero cada una guarda su parte y nadie ve el cuadro completo.",
    respuesta:
      "Las conectamos y ponemos datos, tableros o inteligencia artificial encima de lo que ya tienes.",
    enlaces: [
      { label: "Ciencia de datos", href: "/servicios/ciencia-de-datos" },
      { label: "Inteligencia artificial", href: "/servicios/inteligencia-artificial" },
    ],
  },
];

/**
 * Los tres perfiles de cliente de `nexus-marca`, sin priorizar ninguno. Cada
 * columna pasa de la situación de hoy a lo que se construye, para que el
 * visitante se reconozca antes de ver la lista de servicios.
 */
export default function ParaQuien() {
  return (
    <section id="para-quien" className="relative scroll-mt-20 pt-28 pb-12 sm:pt-40 sm:pb-16">
      <div className="contenedor">
        <SectionHeading
          kicker="Para quién"
          title="¿Te suena alguna de estas?"
          description="Llegan con algo en la cabeza o funcionando a medias. Lo que tienen en común es que necesitan que alguien lo construya bien."
        />

        <div className="mt-16 grid gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line sm:mt-24 lg:grid-cols-3">
          {perfiles.map((p, i) => (
            <Reveal key={p.titulo} delay={i * 110} as="article" className="flex flex-col bg-paper p-6 sm:p-9">
              <svg
                aria-hidden
                viewBox="0 0 48 48"
                className="size-14 text-fg"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {glifos[p.glifo].map((d, k) => (
                  <path
                    key={k}
                    d={d}
                    pathLength={1}
                    className="trazo"
                    style={{ "--trazo-delay": `${250 + k * 160}ms` } as React.CSSProperties}
                  />
                ))}
              </svg>

              <h3 className="font-display mt-10 text-titulo-card text-balance text-fg">{p.titulo}</h3>
              <p className="mt-4 text-pretty text-fg-muted">{p.hoy}</p>

              <div className="mt-8 border-t border-line-strong pt-6">
                <p className="text-sm font-medium text-signal">Lo que hacemos</p>
                <p className="mt-2 text-pretty text-fg">{p.respuesta}</p>
              </div>

              <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-8 text-sm">
                {p.enlaces.map((e) => (
                  <li key={e.href}>
                    <Link href={e.href} className="enlace text-fg-muted transition-colors hover:text-fg">
                      {e.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
