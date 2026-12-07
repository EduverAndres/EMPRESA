import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import Visor from "./Visor";
import ParticleField from "./ParticleField";
import { iaEnNuestroTrabajo } from "@/lib/ia";

/**
 * Trabajamos con IA: la sección en tinta que lo dice sin rodeos.
 *
 * Cada tarea se parte en dos columnas, «la IA» y «el equipo», para que se lea
 * de un vistazo que la IA acompaña y una persona responde. La figura es un
 * nudo de tres hebras: una sola pieza continua, no una red de neuronas.
 */
export default function IATrabajo() {
  return (
    <section id="ia" className="invertido relative scroll-mt-20 overflow-hidden py-28 sm:py-40">
      <div className="contenedor">
        <SectionHeading
          kicker="Inteligencia artificial"
          title="Trabajamos con IA, y la ponemos a trabajar en tu negocio"
          description="La usamos a diario en nuestro propio flujo cuando la tarea lo pide, siempre con una persona que revisa y decide. Así dedicamos más tiempo a lo que necesita criterio."
        />

        <div className="mt-16 grid gap-14 sm:mt-24 lg:grid-cols-12 lg:gap-8">
          <Reveal as="figure" className="self-start lg:sticky lg:top-28 lg:col-span-5">
            <Visor className="aspect-square">
              <ParticleField
                from="caos"
                to="nudo"
                mode="reveal"
                count={3600}
                scale={0.95}
                size={2.8}
                tilt={-0.3}
                label="Nudo de tres hebras en partículas: personas e inteligencia artificial en una misma pieza."
              />
            </Visor>
            <figcaption className="mt-5 flex items-center gap-3 text-sm text-fg-muted">
              <span aria-hidden className="h-px w-6 bg-signal" />
              Personas e IA, en la misma pieza
            </figcaption>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal className="hidden grid-cols-[11rem_1fr_1fr] gap-6 border-b border-line-strong pb-4 text-sm sm:grid">
              <span className="text-fg-subtle">En cada tarea</span>
              <span className="flex items-center gap-2 text-signal">
                <span aria-hidden className="size-1.5 rounded-full bg-signal" />
                La IA
              </span>
              <span className="flex items-center gap-2 text-fg">
                <span aria-hidden className="size-1.5 rounded-full bg-fg" />
                El equipo
              </span>
            </Reveal>

            <ul>
              {iaEnNuestroTrabajo.map((t, i) => (
                <Reveal
                  as="li"
                  key={t.tarea}
                  delay={i * 70}
                  className="grid gap-3 border-b border-line py-7 sm:grid-cols-[11rem_1fr_1fr] sm:gap-6"
                >
                  <span className="font-display text-2xl text-fg">{t.tarea}</span>
                  <p className="text-pretty text-fg-muted">
                    <span className="mr-2 text-sm text-signal sm:hidden">La IA</span>
                    {t.ia}
                  </p>
                  <p className="text-pretty text-fg">
                    <span className="mr-2 text-sm text-fg-subtle sm:hidden">El equipo</span>
                    {t.equipo}
                  </p>
                </Reveal>
              ))}
            </ul>

            <Reveal delay={200} className="mt-10 max-w-[52ch]">
              <p className="font-display text-[clamp(1.35rem,2.3vw,1.9rem)] leading-snug text-fg">
                La IA acelera el trabajo. Las decisiones, y la responsabilidad por
                el resultado, siguen siendo nuestras.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
