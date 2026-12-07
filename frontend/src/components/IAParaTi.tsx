"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import Visor from "./Visor";
import ParticleField from "./ParticleField";
import AssistantButton from "./AssistantButton";
import { iaImplementacion, iaParaTi } from "@/lib/ia";

/**
 * Lo que construimos con IA para el cliente.
 *
 * Mismo patrón que el catálogo de servicios: un solo lienzo fijo toma la
 * figura de la capacidad activa (cursor, foco o la fila que cruza el centro
 * de la pantalla). Las figuras son de función —ondas, hojas, prisma,
 * tendencia, embudo—, no la típica red de nodos.
 */
export default function IAParaTi() {
  const [activo, setActivo] = useState(iaParaTi[0].id);
  const listRef = useRef<HTMLUListElement>(null);
  const hovering = useRef(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (hovering.current) return;
        for (const e of entries) {
          if (e.isIntersecting) setActivo(e.target.getAttribute("data-id")!);
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    list.querySelectorAll("[data-id]").forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const actual = iaParaTi.find((c) => c.id === activo) ?? iaParaTi[0];

  return (
    <section className="relative pt-24 pb-20 sm:pt-36 sm:pb-28">
      <div className="contenedor">
        <SectionHeading
          kicker="IA en tus procesos"
          title="Dónde la IA le ahorra horas a tu equipo"
          description="La conectamos a tus sistemas y a tus datos, en tareas concretas. Estas son las que más nos piden."
        />

        <div className="mt-16 grid gap-10 sm:mt-24 lg:grid-cols-12 lg:gap-8">
          <div className="sticky top-[4.25rem] z-10 -mx-5 bg-paper/90 px-5 pt-3 pb-4 backdrop-blur-md sm:-mx-8 sm:px-8 lg:order-2 lg:col-span-5 lg:col-start-8 lg:top-28 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <Visor className="mx-auto aspect-[16/10] max-h-[30svh] w-full lg:aspect-square lg:max-h-none">
              <ParticleField
                from="caos"
                to={actual.figura}
                mode="controlled"
                count={2400}
                scale={0.82}
                swing
                label={`Figura en partículas que representa: ${actual.titulo}`}
              />
            </Visor>
            <p aria-live="polite" className="mt-4 hidden text-sm text-fg-muted lg:block">
              <span className="text-fg">Por ejemplo: </span>
              <span key={actual.id} className="animate-sube inline-block">
                {actual.ejemplo}
              </span>
            </p>
          </div>

          <ul
            ref={listRef}
            className="border-b border-line-strong lg:order-1 lg:col-span-7"
            onMouseEnter={() => (hovering.current = true)}
            onMouseLeave={() => (hovering.current = false)}
          >
            {iaParaTi.map((c, i) => (
              <Reveal as="li" key={c.id} delay={(i % 3) * 60}>
                <div
                  tabIndex={0}
                  data-id={c.id}
                  data-activo={activo === c.id}
                  onMouseEnter={() => setActivo(c.id)}
                  onFocus={() => setActivo(c.id)}
                  className="group relative border-t border-line-strong py-8 outline-none transition-[padding] duration-700 ease-[var(--ease-out-expo)] focus-visible:ring-2 focus-visible:ring-signal data-[activo=true]:pl-5"
                >
                  <span
                    aria-hidden
                    className="absolute top-0 left-0 h-px w-full origin-left scale-x-0 bg-signal transition-transform duration-700 ease-[var(--ease-out-expo)] group-data-[activo=true]:scale-x-100"
                  />
                  <h3 className="font-display text-2xl leading-tight text-fg transition-colors group-data-[activo=true]:text-signal sm:text-[1.75rem]">
                    {c.titulo}
                  </h3>
                  <p className="mt-3 max-w-[52ch] text-pretty text-fg-muted">{c.texto}</p>
                  <p className="mt-3 max-w-[52ch] text-sm text-fg lg:hidden">
                    <span className="text-fg-subtle">Por ejemplo: </span>
                    {c.ejemplo}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* Cómo la implementamos: secuencia real, numerada. */}
        <Reveal className="mt-20 sm:mt-28">
          <h3 className="text-kicker font-medium text-fg">Cómo la implementamos</h3>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
            {iaImplementacion.map((p, i) => (
              <li key={p.titulo} className="bg-paper p-6 sm:p-7">
                <span aria-hidden className="numero-contorno font-display text-5xl leading-none">
                  {i + 1}
                </span>
                <span className="font-display mt-6 block text-xl text-fg">{p.titulo}</span>
                <span className="mt-2 block text-pretty text-sm text-fg-muted">{p.texto}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        {/* Prueba verificable: el asistente de este mismo sitio. */}
        <Reveal
          delay={80}
          className="mt-8 flex flex-col gap-6 rounded-sm bg-paper-raised p-6 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <p className="max-w-[58ch] text-pretty text-fg-muted">
            <span className="font-display block text-xl text-fg">Este sitio ya lo hace.</span>
            El asistente de esta página es un modelo de lenguaje, NVIDIA Nemotron,
            conectado a la información de NEXUS. Cuéntale tu caso y te orienta.
          </p>
          <AssistantButton className="flex-none" />
        </Reveal>
      </div>
    </section>
  );
}
