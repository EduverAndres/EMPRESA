import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import SectionKicker from "./SectionKicker";
import ContactForm from "./ContactForm";
import { siteConfig } from "@/lib/site-config";

const canales = [
  {
    label: "WhatsApp",
    value: siteConfig.whatsapp.display,
    href: siteConfig.whatsapp.href,
    externo: true,
  },
  {
    label: "Correo",
    value: siteConfig.email,
    href: `mailto:${siteConfig.email}`,
    externo: false,
  },
];

const pasos = [
  "Te respondemos por el medio que elegiste.",
  "Agendamos una primera reunión sin costo, de 15 a 30 minutos.",
  "Si encaja, te enviamos una propuesta con alcance y valor por escrito.",
];

/**
 * Cierre de la página: dos columnas reales sobre la retícula, 5/7.
 *
 * El formulario vive sobre una lámina de
 * papel levantada con marcas de registro, la única «caja» de la página,
 * porque delimita una zona donde se escribe.
 */
export default function CTA() {
  return (
    <section id="contacto" className="relative pt-28 pb-28 sm:pt-44 sm:pb-40">
      <div className="contenedor">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col lg:col-span-5">
            <SectionKicker className="mb-6">Hablemos</SectionKicker>
            <h2 className="font-display text-titulo-seccion font-normal text-fg">
              <span className="ranura block">¿Tienes un proyecto en mente?</span>
            </h2>
            <p className="mt-7 max-w-[38ch] text-entrada text-fg-muted">
              Cuéntanos tu idea, aunque todavía esté a medias. Esto es lo que
              pasa después de escribirnos:
            </p>

            {/* Qué pasa después de escribir: es una secuencia real. */}
            <ol className="mt-10 grid gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line">
              {pasos.map((paso, i) => (
                <li key={paso} className="flex items-baseline gap-4 bg-paper px-5 py-4">
                  <span className="font-display text-lg text-signal tabular-nums">{i + 1}</span>
                  <span className="text-pretty text-fg">{paso}</span>
                </li>
              ))}
            </ol>

            <div className="mt-12 border-t border-line-strong">
              {canales.map((canal) => (
                <a
                  key={canal.label}
                  href={canal.href}
                  {...(canal.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-6 border-b border-line py-5"
                >
                  <span className="w-20 flex-none text-kicker text-fg-subtle">{canal.label}</span>
                  <span className="min-w-0 truncate font-display text-lg text-fg transition-colors group-hover:text-signal sm:text-xl">
                    {canal.value}
                  </span>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden
                    className="ml-auto flex-none text-fg-subtle transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                  />
                </a>
              ))}
            </div>

            <p className="mt-8 text-sm text-fg-muted">
              Te respondemos por el medio que prefieras. Tus datos se usan solo
              para responderte.
            </p>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-6 lg:col-start-7">
            <div className="relative rounded-sm bg-paper-raised p-6 ring-1 ring-line shadow-[0_40px_80px_-50px_rgba(14,15,18,0.45)] sm:p-10">
              <span aria-hidden className="cruz -top-[5px] -left-[5px]" />
              <span aria-hidden className="cruz -top-[5px] -right-[5px]" />
              <span aria-hidden className="cruz -bottom-[5px] -left-[5px]" />
              <span aria-hidden className="cruz -right-[5px] -bottom-[5px]" />
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
