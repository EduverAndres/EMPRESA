import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

/**
 * Capacidades por área, no una lista de herramientas.
 *
 * Decisión del fundador: el sitio no publica una lista cerrada de
 * tecnologías, porque cualquier lista se lee como «esto es todo lo que
 * sabemos usar». Se describe qué se construye en cada área; la herramienta
 * se elige en cada proyecto.
 */
const stack = [
  { nombre: "Aplicaciones web", papel: "Sitios, plataformas y paneles internos, del frontend al servidor" },
  { nombre: "Aplicaciones móviles", papel: "iOS y Android, nativas o multiplataforma según el caso" },
  { nombre: "Backend e integraciones", papel: "APIs, pagos y conexión entre los sistemas que ya usas" },
  { nombre: "Datos y analítica", papel: "Modelado, limpieza y tableros con tus indicadores" },
  { nombre: "Inteligencia artificial", papel: "Asistentes y modelos de lenguaje conectados a tu operación" },
  { nombre: "Bases de datos", papel: "Diseño, migración y optimización, relacionales o no" },
  { nombre: "Nube y despliegue", papel: "Infraestructura, despliegue continuo y monitoreo" },
  { nombre: "Automatización", papel: "Tareas repetitivas convertidas en flujos que corren solos" },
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
          title="La tecnología la elige tu proyecto"
          description="Trabajamos en todas las capas de un producto, sin atarnos a un lenguaje, un framework ni un proveedor. Elegimos según lo que necesitas, lo que ya tienes y lo que tu equipo podrá mantener."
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
