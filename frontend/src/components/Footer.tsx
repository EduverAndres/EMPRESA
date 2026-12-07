import Link from "next/link";
import { FacebookIcon, InstagramIcon, LinkedinIcon } from "./icons/BrandIcons";
import SectionKicker from "./SectionKicker";
import LogoMark from "./LogoMark";
import { services } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";

const socialLinks = [
  { icon: InstagramIcon, href: siteConfig.social.instagram, label: "Instagram" },
  { icon: LinkedinIcon, href: siteConfig.social.linkedin, label: "LinkedIn" },
  { icon: FacebookIcon, href: siteConfig.social.facebook, label: "Facebook" },
];

const productos = [
  { label: "Cerquita", href: "https://cerquita.online/" },
  { label: "Finca y Raíz", href: "https://finca-y-raiz.vercel.app/" },
];

const enlace = "enlace w-fit text-sm text-fg-muted transition-colors hover:text-fg";

/**
 * Pie invertido (tinta), con el nombre a todo el ancho del contenedor como
 * remate: la última pieza tipográfica del recorrido.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="invertido relative overflow-hidden">
      <div className="contenedor pt-20 pb-10 sm:pt-28">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <Link href="/#inicio" className="inline-flex items-center gap-3 text-fg" aria-label={`${siteConfig.name}: inicio`}>
              <LogoMark size={32} />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-fg-muted">
              {siteConfig.description}
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socialLinks
                // Solo redes con URL real: un icono que lleva a "#" resta credibilidad.
                .filter((item) => item.href && item.href !== "#")
                .map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="flex size-10 items-center justify-center rounded text-fg-muted ring-1 ring-line-strong transition-colors hover:bg-fg hover:text-paper"
                  >
                    <item.icon size={16} />
                  </a>
                ))}
            </div>
          </div>

          <nav aria-label="Navegación del pie" className="lg:col-span-2 lg:col-start-5">
            <SectionKicker tone="muted">Navegación</SectionKicker>
            <div className="mt-5 flex flex-col gap-3">
              {siteConfig.nav.map((item) => (
                <Link key={item.href} href={item.href} className={enlace}>
                  {item.label}
                </Link>
              ))}
              <Link href="/nosotros" className={enlace}>
                Nosotros
              </Link>
            </div>
          </nav>

          <nav aria-label="Servicios" className="lg:col-span-3">
            <SectionKicker tone="muted">Servicios</SectionKicker>
            <div className="mt-5 flex flex-col gap-3">
              {services.map((service) => (
                <Link key={service.slug} href={`/servicios/${service.slug}`} className={enlace}>
                  {service.title}
                </Link>
              ))}
            </div>
          </nav>

          <div className="lg:col-span-3">
            <SectionKicker tone="muted">Productos</SectionKicker>
            <div className="mt-5 flex flex-col gap-3">
              {productos.map((p) => (
                <a key={p.href} href={p.href} target="_blank" rel="noopener noreferrer" className={enlace}>
                  {p.label}
                </a>
              ))}
            </div>

            <SectionKicker tone="muted" className="mt-10">Contacto</SectionKicker>
            <div className="mt-5 flex flex-col gap-3">
              <a href={`mailto:${siteConfig.email}`} className={`${enlace} whitespace-nowrap`}>
                {siteConfig.email}
              </a>
              <a href={siteConfig.whatsapp.href} target="_blank" rel="noopener noreferrer" className={enlace}>
                {siteConfig.whatsapp.display}
              </a>
              <p className="pt-1 text-sm text-fg-subtle">
                Fundado por <span className="text-fg-muted">{siteConfig.founder}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Nombre a todo el ancho: el tamaño se calcula para que las cinco
            letras ocupen el contenedor sin desbordar. */}
        <p
          aria-hidden
          className="mt-24 select-none font-display text-[clamp(4rem,23vw,19rem)] leading-[0.8] font-normal tracking-[0.04em] text-fg"
        >
          NEXUS
        </p>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-fg-subtle sm:flex-row">
          <p>
            © {year} {siteConfig.fullName}. Todos los derechos reservados.
          </p>
          <p>{siteConfig.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
