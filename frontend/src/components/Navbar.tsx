"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Wordmark from "./Wordmark";
import LogoMark from "./LogoMark";
import { siteConfig } from "@/lib/site-config";

/** Ids de sección que el indicador de navegación puede marcar como activa. */
const SECTION_IDS = ["inicio", "servicios", "ia", "productos", "nosotros", "contacto"];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("inicio");

  useEffect(() => {
    let ticking = false;

    // El listener solo marca una bandera; la lectura del scroll (que fuerza
    // al navegador a recalcular el layout) se hace una vez por frame.
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 12);
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Resalta el enlace de la sección que ocupa la franja central de la pantalla.
  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Bloquea el scroll del fondo mientras el menú móvil está abierto.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ${
        scrolled || open
          ? "border-b border-line bg-paper/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="contenedor flex h-[4.25rem] items-center justify-between gap-4">
        <Link
          href="/#inicio"
          className="group flex flex-none items-center gap-3 text-fg"
          aria-label={`${siteConfig.name}: inicio`}
        >
          <LogoMark size={30} className="transition-transform duration-700 ease-out-expo group-hover:rotate-90" />
          <Wordmark className="text-[0.95rem]" />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {siteConfig.nav.map((item) => {
            const id = item.href.split("#")[1];
            const isActive = active === id;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative py-2 text-sm transition-colors ${
                  isActive ? "text-fg" : "text-fg-muted hover:text-fg"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 bottom-0.5 h-px origin-left bg-fg transition-transform duration-500 ease-out-expo ${
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        <div className="flex flex-none items-center gap-2">
          <Link href="/#contacto" className="btn btn-primario hidden py-3! text-sm! md:inline-flex">
            Hablemos
          </Link>

          <button
            type="button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded text-fg ring-1 ring-line-strong transition-colors hover:bg-fg/5 md:hidden"
          >
            {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {/* Menú móvil: la altura se anima con grid-template-rows en vez de
          animar `height` con JavaScript. */}
      <div
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-500 ease-out-expo md:hidden ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="contenedor flex flex-col pt-2 pb-6">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-line py-4 font-display text-2xl text-fg"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/#contacto" onClick={() => setOpen(false)} className="btn btn-primario mt-6">
              Hablemos
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
