import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import Visor from "./Visor";
import ParticleField from "./ParticleField";
import { services } from "@/lib/services";
import type { ShapeName } from "@/lib/particles/shapes";

const disciplinas: {
  title: string;
  text: string;
  shape: ShapeName;
  slugs: string[];
}[] = [
  {
    title: "Desarrollo de software",
    text: "Construimos productos digitales a medida (sitios, aplicaciones móviles y sistemas internos) eligiendo la arquitectura y el stack correctos para cada proyecto.",
    shape: "plano",
    slugs: ["desarrollo-web", "aplicaciones-moviles", "software-a-medida"],
  },
  {
    title: "Ciencia de datos",
    text: "Convertimos datos dispersos en modelos, predicciones y dashboards que tu equipo realmente usa para tomar decisiones, no solo reportes que nadie vuelve a abrir.",
    shape: "columnas",
    slugs: ["ciencia-de-datos", "inteligencia-artificial", "bases-de-datos"],
  },
];

/**
 * Las dos disciplinas, cada una con su figura y los servicios que agrupa.
 *
 * La segunda columna arranca más abajo que la primera: el desfase separa los
 * dos bloques sin dibujar una caja alrededor de cada uno.
 */
export default function Pillars() {
  return (
    <section className="relative pt-28 pb-20 sm:pt-40 sm:pb-28">
      <div className="contenedor">
        <SectionHeading
          kicker="Lo que hacemos"
          title="Dos disciplinas, un mismo equipo"
          description="No separamos el desarrollo de software del análisis de datos: se combinan en cada proyecto que lo necesita."
        />

        <div className="mt-16 grid gap-16 sm:mt-24 lg:grid-cols-12 lg:gap-8">
          {disciplinas.map((d, i) => (
            <Reveal
              key={d.title}
              delay={i * 120}
              as="article"
              className={`lg:col-span-6 ${i === 1 ? "lg:mt-40" : ""}`}
            >
              <Visor className="aspect-[5/4]">
                <ParticleField from="caos" to={d.shape} mode="reveal" count={1800} scale={0.82} />
              </Visor>

              <h3 className="font-display mt-8 text-titulo-card text-fg">
                {d.title}
              </h3>
              <p className="mt-4 max-w-[46ch] text-pretty text-fg-muted">{d.text}</p>

              <ul className="mt-8 border-t border-line-strong">
                {d.slugs.map((slug) => {
                  const s = services.find((x) => x.slug === slug);
                  if (!s) return null;
                  return (
                    <li key={slug} className="border-b border-line">
                      <Link
                        href={`/servicios/${slug}`}
                        className="group flex items-center justify-between gap-4 py-4 text-fg transition-colors hover:text-signal"
                      >
                        <span>{s.title}</span>
                        <ArrowUpRight
                          size={16}
                          strokeWidth={1.5}
                          className="flex-none text-fg-subtle transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
