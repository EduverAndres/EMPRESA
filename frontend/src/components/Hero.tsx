import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import ParticleField from "./ParticleField";
import AssistantButton from "./AssistantButton";
import { siteConfig } from "@/lib/site-config";

/**
 * Los tres diferenciadores de `.claude/skills/nexus-marca/SKILL.md`.
 *
 * PENDIENTE: cuando existan los datos duros (años operando, proyectos
 * entregados y tiempo de respuesta) sustituyen a estos tres bloques. Hasta
 * entonces no se publica ninguna cifra: una inventada haría más daño que la
 * ausencia.
 */
const proof = [
  {
    label: "Datos e IA, no solo web",
    detail: "Modelos, dashboards e integraciones de IA",
  },
  {
    label: "El stack lo elige el problema",
    detail: "No forzamos la misma tecnología en todo",
  },
  {
    label: "Seguimos después de entregar",
    detail: "Soporte y ajustes con el producto en marcha",
  },
];

/**
 * Guías de construcción alrededor de la figura: ejes, un círculo de encaje y
 * un anillo graduado que gira muy despacio. Convierten el lienzo en un visor
 * técnico en vez de una nube flotando en el vacío. Se trazan al cargar.
 */
function Guias() {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r1 = 46;
    const r2 = i % 6 === 0 ? 43.5 : 45;
    return `M${50 + Math.cos(a) * r1} ${50 + Math.sin(a) * r1}L${50 + Math.cos(a) * r2} ${50 + Math.sin(a) * r2}`;
  }).join("");

  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-0 h-full w-full text-fg"
      fill="none"
      stroke="currentColor"
    >
      <g strokeOpacity="0.22" vectorEffect="non-scaling-stroke">
        <path
          d="M2 50H98"
          pathLength={1}
          className="animate-traza"
          style={{ "--d": "300ms" } as React.CSSProperties}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M50 2V98"
          pathLength={1}
          className="animate-traza"
          style={{ "--d": "450ms" } as React.CSSProperties}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="50"
          cy="50"
          r="38"
          pathLength={1}
          className="animate-traza"
          style={{ "--d": "600ms" } as React.CSSProperties}
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g className="animate-gira" strokeOpacity="0.35">
        <path d={ticks} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/**
 * Hero con recorrido.
 *
 * La sección mide 2,1 pantallas y su contenido queda fijo mientras se
 * recorre. En ese tramo las partículas pasan del caos (la idea suelta, el
 * Excel que se quedó corto) a una retícula ordenada (el sistema construido).
 * `ParticleField` publica el avance como `--p` y el texto lo usa en CSS:
 * el titular se retira y aparecen los diferenciadores.
 */
export default function Hero() {
  return (
    <section
      id="inicio"
      data-scroll-track
      className="relative h-[210svh] scroll-mt-0"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="hero-lienzo absolute inset-x-0 top-[8svh] h-[36svh] will-change-transform sm:h-[44svh] lg:inset-y-0 lg:right-[-4%] lg:left-[40%] lg:top-0 lg:h-full">
          <Guias />
          <ParticleField
            from="caos"
            to="red"
            mode="scroll"
            count={2800}
            scale={0.92}
            label="Partículas dispersas que, al desplazarse por la página, se ordenan en una retícula tridimensional."
          />
        </div>

        <div className="contenedor relative flex h-full flex-col justify-end pb-[9svh] lg:justify-center lg:pb-0">
          <div className="hero-copia max-w-[42rem] will-change-transform">
            <p
              className="animate-sube text-kicker font-medium text-fg-muted"
              style={{ "--d": "100ms" } as React.CSSProperties}
            >
              Software, datos e inteligencia artificial
            </p>

            <h1 className="font-display mt-5 text-display font-normal text-fg">
              <span className="animate-sube block" style={{ "--d": "180ms" } as React.CSSProperties}>
                Ese proyecto
              </span>
              <span className="animate-sube block" style={{ "--d": "260ms" } as React.CSSProperties}>
                que llevas
              </span>
              <span className="animate-sube block" style={{ "--d": "340ms" } as React.CSSProperties}>
                meses aplazando
              </span>
            </h1>

            <p
              className="animate-sube mt-7 max-w-[34rem] text-pretty text-base text-fg-muted sm:text-entrada"
              style={{ "--d": "460ms" } as React.CSSProperties}
            >
              Ya sea una idea sin empezar, un Excel que se quedó corto o un
              sistema que no se habla con los demás: lo construimos bien, con
              inteligencia artificial donde aporta, y te acompañamos después.
            </p>

            <div
              className="animate-sube mt-9 flex flex-wrap gap-3"
              style={{ "--d": "560ms" } as React.CSSProperties}
            >
              <Link href="/#contacto" className="btn btn-primario">
                Iniciemos tu proyecto
              </Link>
              <AssistantButton />
            </div>
          </div>

          {/* Aparece cuando la estructura ya está ordenada. */}
          <ul className="hero-prueba absolute inset-x-5 bottom-[7svh] grid gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line sm:inset-x-8 sm:grid-cols-3 lg:bottom-[9svh]">
            {proof.map((item) => (
              <li key={item.label} className="bg-paper-raised/90 p-5 backdrop-blur sm:p-6">
                <span className="block font-display text-lg text-fg">{item.label}</span>
                <span className="mt-1.5 block text-sm text-fg-muted">{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          aria-hidden
          className="hero-indicador absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-kicker text-fg-subtle lg:flex"
        >
          <ArrowDownRight size={14} strokeWidth={1.5} />
          <span className="h-px w-16 bg-line-strong" />
        </div>

        <p className="sr-only">
          {siteConfig.name}: {siteConfig.tagline}
        </p>
      </div>
    </section>
  );
}
