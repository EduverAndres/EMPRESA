import Link from "next/link";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import Visor from "./Visor";
import ParticleField from "./ParticleField";
import { mision, principios, vision } from "@/lib/nosotros";
import { siteConfig } from "@/lib/site-config";

/**
 * Quiénes somos en la home: quién está detrás, hacia dónde va el estudio y
 * los compromisos con los que trabaja.
 *
 * Sin foto del fundador por decisión suya: en su lugar va una figura de
 * anillos concéntricos con el nombre sobre el visor, como la ficha de un
 * plano. No se publica biografía que no haya confirmado él.
 */
export default function Nosotros() {
  return (
    <section id="nosotros" className="relative scroll-mt-20 pt-24 pb-16 sm:pt-36 sm:pb-24">
      <div className="contenedor">
        <SectionHeading
          kicker="Quiénes somos"
          title="Detrás de cada proyecto, un equipo que responde"
          description={`${siteConfig.name} es el estudio de software, datos e inteligencia artificial fundado por ${siteConfig.founder} en Colombia. Cada proyecto se trabaja de cerca, con reglas claras desde el primer día.`}
        />

        <div className="mt-16 grid gap-14 sm:mt-24 lg:grid-cols-12 lg:gap-8">
          <Reveal as="figure" className="self-start lg:sticky lg:top-28 lg:col-span-5">
            <Visor className="aspect-[4/5]">
              <ParticleField from="caos" to="anillos" mode="reveal" count={1600} scale={0.78} />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 border-t border-line bg-paper-raised/80 px-5 py-4 backdrop-blur sm:px-6">
                <span>
                  <span className="block font-display text-xl text-fg">{siteConfig.founder}</span>
                  <span className="mt-0.5 block text-sm text-fg-muted">Fundador</span>
                </span>
                <span aria-hidden className="font-display text-4xl leading-none text-fg/15">
                  EG
                </span>
              </figcaption>
            </Visor>
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            {[mision, vision].map((b, i) => (
              <Reveal
                key={b.titulo}
                delay={80 + i * 120}
                as="article"
                className="border-t border-line-strong pt-6 pb-12"
              >
                <h3 className="text-kicker font-medium text-signal">{b.titulo}</h3>
                <p className="font-display mt-5 text-pretty text-[clamp(1.35rem,2.3vw,1.9rem)] leading-snug text-fg">
                  {b.texto}
                </p>
              </Reveal>
            ))}

            <Reveal delay={320}>
              <h3 className="border-t border-line-strong pt-6 text-kicker font-medium text-fg-subtle">
                Cómo trabajamos cada proyecto
              </h3>
              <ul className="mt-6 grid gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line sm:grid-cols-2">
                {principios.map((p) => (
                  <li key={p.titulo} className="bg-paper p-5">
                    <span className="block font-display text-lg text-fg">{p.titulo}</span>
                    <span className="mt-1.5 block text-sm text-fg-muted">{p.texto}</span>
                  </li>
                ))}
              </ul>
              <Link href="/nosotros" className="enlace mt-8 inline-block text-fg">
                Más sobre nosotros
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
