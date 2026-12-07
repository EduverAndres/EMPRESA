import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CTA from "@/components/CTA";
import MissionVision from "@/components/MissionVision";
import Visor from "@/components/Visor";
import ParticleField from "@/components/ParticleField";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Nosotros",
  description: `Misión y visión de ${siteConfig.fullName}: por qué construimos software y cómo acompañamos a cada cliente.`,
  alternates: { canonical: "/nosotros" },
  openGraph: {
    title: `Nosotros — ${siteConfig.fullName}`,
    description: `Misión y visión de ${siteConfig.fullName}: por qué construimos software y cómo acompañamos a cada cliente.`,
    url: "/nosotros",
  },
};

export default function NosotrosPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24">
          <div className="contenedor grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <p className="animate-sube text-kicker font-medium text-fg-muted">Nuestro rumbo</p>
              <h1
                className="animate-sube font-display mt-5 text-titulo-seccion font-normal text-balance text-fg"
                style={{ "--d": "120ms" } as React.CSSProperties}
              >
                Un rumbo claro detrás de cada línea de código
              </h1>
              <p
                className="animate-sube mt-6 max-w-[46ch] text-pretty text-entrada text-fg-muted"
                style={{ "--d": "220ms" } as React.CSSProperties}
              >
                En {siteConfig.name} trabajamos con un propósito y una dirección
                definidos: construir software que genere valor real para quienes
                confían en nosotros.
              </p>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <Visor className="aspect-square">
                <ParticleField from="caos" to="anillos" mode="reveal" count={1800} scale={0.82} />
              </Visor>
            </div>
          </div>
        </section>

        <section className="relative pb-24 sm:pb-32">
          <div className="contenedor">
            <MissionVision />
          </div>
        </section>

        <CTA />
      </main>
      <Footer />
    </>
  );
}
