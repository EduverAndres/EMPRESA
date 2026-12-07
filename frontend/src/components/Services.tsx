"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import Visor from "./Visor";
import ParticleField from "./ParticleField";
import SectionHeading from "./SectionHeading";
import { services, shapeByIcon } from "@/lib/services";

/**
 * Servicio destacado: va primero, con más espacio y su lista de entregables
 * a la vista. Cambiar el destacado es cambiar este slug.
 */
const SLUG_DESTACADO = "software-a-medida";

/**
 * Catálogo con visor.
 *
 * Un único lienzo WebGL, fijo junto a la lista, toma la forma del servicio
 * activo: el que tiene el cursor o el foco, o, al hacer scroll, el que cruza
 * el centro de la pantalla. Así funciona igual con ratón, teclado y táctil, y
 * siete figuras cuestan lo mismo que una.
 */
export default function Services() {
  const destacado =
    services.find((s) => s.slug === SLUG_DESTACADO) ?? services[0];
  const ordenados = [destacado, ...services.filter((s) => s.slug !== destacado.slug)];

  const [activo, setActivo] = useState(destacado.slug);
  const listRef = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = list.querySelectorAll<HTMLElement>("[data-slug]");
    const io = new IntersectionObserver(
      (entries) => {
        if (hovering.current) return;
        for (const e of entries) {
          if (e.isIntersecting) setActivo(e.target.getAttribute("data-slug")!);
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const actual = services.find((s) => s.slug === activo) ?? destacado;

  return (
    <section id="servicios" className="relative pt-24 pb-24 sm:pt-32 sm:pb-36">
      <div className="contenedor">
        <SectionHeading
          kicker="Qué hacemos"
          title="Servicios pensados para acompañarte de punta a punta"
          description="Desde el producto que ve tu usuario hasta la infraestructura de datos e inteligencia artificial que lo sostiene por dentro."
        />

        <div className="mt-16 grid gap-10 sm:mt-24 lg:grid-cols-12 lg:gap-8">
          {/* Visor: arriba y fijo en móvil, a la derecha y fijo en escritorio */}
          <div className="sticky top-[4.25rem] z-10 -mx-5 bg-paper/90 px-5 pt-3 pb-4 backdrop-blur-md sm:-mx-8 sm:px-8 lg:order-2 lg:col-span-5 lg:col-start-8 lg:top-28 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <Visor className="mx-auto aspect-[16/10] max-h-[34svh] w-full lg:aspect-square lg:max-h-none">
              <ParticleField
                from="caos"
                to={shapeByIcon[actual.icon]}
                mode="controlled"
                count={2200}
                scale={0.8}
                label={`Figura en partículas que representa: ${actual.title}`}
              />
            </Visor>

            <div className="mt-6 hidden lg:block" aria-live="polite">
              <p className="font-display text-xl text-fg">{actual.title}</p>
              <ul key={actual.slug} className="mt-4 grid gap-2.5">
                {actual.features.map((f, i) => (
                  <li
                    key={f}
                    className="animate-sube flex gap-3 text-sm text-fg-muted"
                    style={{ "--d": `${i * 70}ms` } as React.CSSProperties}
                  >
                    <span aria-hidden className="mt-2 size-1 flex-none rounded-full bg-signal" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            ref={listRef}
            className="lg:order-1 lg:col-span-7"
            onMouseEnter={() => (hovering.current = true)}
            onMouseLeave={() => (hovering.current = false)}
          >
            {/* Destacado */}
            <Reveal>
              <Link
                href={`/servicios/${destacado.slug}`}
                data-slug={destacado.slug}
                data-activo={activo === destacado.slug}
                onMouseEnter={() => setActivo(destacado.slug)}
                onFocus={() => setActivo(destacado.slug)}
                className="group relative block border-t border-fg pt-8 pb-12"
              >
                <span className="text-kicker font-medium text-signal">Servicio destacado</span>
                <h3 className="font-display mt-4 text-titulo-seccion text-fg">
                  {destacado.title}
                </h3>
                <p className="mt-5 max-w-[44ch] text-entrada text-fg-muted">{destacado.short}</p>
                <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {destacado.features.map((f) => (
                    <li key={f} className="flex gap-3 text-sm text-fg">
                      <span aria-hidden className="mt-[0.55rem] h-px w-3 flex-none bg-fg" />
                      {f}
                    </li>
                  ))}
                </ul>
                <span className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-fg">
                  <span className="enlace">Ver servicio</span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            </Reveal>

            {/* Resto del catálogo */}
            <ul className="border-b border-line-strong">
              {ordenados.slice(1).map((s, i) => (
                <Reveal as="li" key={s.slug} delay={(i % 3) * 60}>
                  <Link
                    href={`/servicios/${s.slug}`}
                    data-slug={s.slug}
                    data-activo={activo === s.slug}
                    onMouseEnter={() => setActivo(s.slug)}
                    onFocus={() => setActivo(s.slug)}
                    className="group relative grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 border-t border-line-strong py-7 transition-[padding] duration-700 ease-[var(--ease-out-expo)] data-[activo=true]:pl-5 sm:grid-cols-[minmax(0,15rem)_1fr_auto]"
                  >
                    {/* Marca de fila activa: un trazo de señal que crece desde la izquierda */}
                    <span
                      aria-hidden
                      className="absolute top-0 left-0 h-px w-full origin-left scale-x-0 bg-signal transition-transform duration-700 ease-[var(--ease-out-expo)] group-data-[activo=true]:scale-x-100"
                    />
                    <span className="font-display text-2xl leading-tight text-fg transition-colors group-data-[activo=true]:text-signal">
                      {s.title}
                    </span>
                    <span className="col-span-2 row-start-2 max-w-[40ch] text-sm text-fg-muted sm:col-span-1 sm:row-start-auto">
                      {s.short}
                    </span>
                    <ArrowUpRight
                      size={18}
                      strokeWidth={1.5}
                      className="col-start-2 row-start-1 text-fg-subtle transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-data-[activo=true]:text-signal sm:col-start-3"
                    />
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
