import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

/**
 * Solo tecnologías verificables en este repositorio (`package.json`, la
 * configuración y las rutas de API), cada una con el papel que cumple aquí.
 * Nada aspiracional: si no se usa en este sitio, no aparece.
 */
const stack = [
  { nombre: "Next.js", papel: "Páginas, rutas de API y metadatos" },
  { nombre: "React", papel: "Interfaz construida por componentes" },
  { nombre: "TypeScript", papel: "Tipado de todo el código" },
  { nombre: "Tailwind CSS", papel: "Sistema de estilos y diseño" },
  { nombre: "Node.js", papel: "Servidor de las rutas de API" },
  { nombre: "Vercel", papel: "Despliegue y alojamiento" },
  { nombre: "Resend", papel: "Correos del formulario de contacto" },
  { nombre: "NVIDIA Nemotron", papel: "Modelo del asistente de chat" },
];

/**
 * Matriz de capacidades: celdas separadas por líneas de un píxel, sin cajas.
 * Es la pausa entre el producto y el cierre, así que el título va en el nivel
 * de apoyo.
 */
export default function TechStack() {
  return (
    <section className="relative pt-24 pb-16 sm:pt-36 sm:pb-20">
      <div className="contenedor">
        <SectionHeading
          size="apoyo"
          kicker="Capacidades"
          title="Elegimos la herramienta correcta, no la única que sabemos usar"
          description="Con estas está hecho este mismo sitio."
        />

        <Reveal delay={80} className="mt-14 sm:mt-20 lg:ml-[calc(25%+0.5rem)]">
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line md:grid-cols-4">
            {stack.map((t) => (
              <li
                key={t.nombre}
                className="group relative bg-paper p-5 transition-colors duration-500 hover:bg-paper-raised sm:p-6"
              >
                <span className="font-display block text-xl text-fg sm:text-2xl">{t.nombre}</span>
                <span className="mt-6 block text-sm leading-snug text-fg-muted sm:mt-10">{t.papel}</span>
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-px w-full origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
