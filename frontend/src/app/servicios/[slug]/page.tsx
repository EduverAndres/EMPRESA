import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CTA from "@/components/CTA";
import Reveal from "@/components/Reveal";
import Visor from "@/components/Visor";
import ParticleField from "@/components/ParticleField";
import SectionKicker from "@/components/SectionKicker";
import { services, getServiceBySlug, shapeByIcon } from "@/lib/services";

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return {
    title: service.title,
    description: service.short,
    openGraph: { title: service.title, description: service.short },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const otherServices = services.filter((s) => s.slug !== service.slug);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="relative pt-28 pb-20 sm:pt-36 sm:pb-28">
          <div className="contenedor">
            <Link
              href="/#servicios"
              className="group inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
            >
              <ArrowLeft size={15} strokeWidth={1.5} className="transition-transform duration-500 group-hover:-translate-x-0.5" />
              <span className="enlace">Volver a servicios</span>
            </Link>

            <div className="mt-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-6">
                <p className="animate-sube text-kicker font-medium text-fg-muted">Servicio</p>
                <h1
                  className="animate-sube font-display mt-5 text-titulo-seccion font-normal text-balance text-fg"
                  style={{ "--d": "120ms" } as React.CSSProperties}
                >
                  {service.title}
                </h1>
                <p
                  className="animate-sube mt-6 max-w-[42ch] text-pretty text-entrada text-fg-muted"
                  style={{ "--d": "220ms" } as React.CSSProperties}
                >
                  {service.short}
                </p>
              </div>

              <div className="lg:col-span-5 lg:col-start-8">
                <Visor className="aspect-square">
                  <ParticleField
                    from="caos"
                    to={shapeByIcon[service.icon]}
                    mode="reveal"
                    count={2200}
                    scale={0.85}
                    label={`Figura en partículas que representa: ${service.title}`}
                  />
                </Visor>
              </div>
            </div>
          </div>
        </section>

        <section className="relative pb-24 sm:pb-32">
          <div className="contenedor grid gap-12 lg:grid-cols-12 lg:gap-8">
            <Reveal className="lg:col-span-3">
              <SectionKicker>En qué consiste</SectionKicker>
            </Reveal>
            <Reveal delay={60} className="space-y-6 lg:col-span-5">
              {service.description.map((paragraph, i) => (
                <p key={i} className="text-pretty text-lg leading-relaxed text-fg">
                  {paragraph}
                </p>
              ))}
            </Reveal>

            <Reveal delay={120} className="lg:col-span-3 lg:col-start-10">
              <p className="text-kicker font-medium text-fg-subtle">Incluye</p>
              <ul className="mt-4 border-t border-line-strong">
                {service.features.map((feature) => (
                  <li key={feature} className="flex gap-3 border-b border-line py-3.5 text-sm leading-relaxed text-fg">
                    <span aria-hidden className="mt-[0.5rem] size-1.5 flex-none rotate-45 bg-signal" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section className="relative pb-8">
          <div className="contenedor">
            <Reveal className="grid gap-8 lg:grid-cols-12">
              <SectionKicker tone="muted" className="lg:col-span-3">
                Otros servicios
              </SectionKicker>
              <ul className="grid border-t border-line-strong sm:grid-cols-2 lg:col-span-9">
                {otherServices.map((s) => (
                  <li key={s.slug} className="border-b border-line sm:odd:border-r sm:odd:pr-6 sm:even:pl-6">
                    <Link
                      href={`/servicios/${s.slug}`}
                      className="group flex items-center justify-between gap-4 py-4 font-display text-lg text-fg transition-colors hover:text-signal"
                    >
                      {s.title}
                      <ArrowUpRight
                        size={16}
                        strokeWidth={1.5}
                        className="flex-none text-fg-subtle transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <CTA />
      </main>
      <Footer />
    </>
  );
}
