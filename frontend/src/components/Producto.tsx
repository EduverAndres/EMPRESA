import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import Visor from "./Visor";
import ParticleField from "./ParticleField";
import SectionHeading from "./SectionHeading";
import DispositivoCerquita from "./DispositivoCerquita";

/**
 * Productos propios.
 *
 * Los textos salen de los sitios públicos de cada producto. A propósito no se
 * repite ninguna cifra ni testimonio de esos sitios: aquí no se pueden
 * verificar, y la regla de marca es no publicar lo que no se puede comprobar.
 */
const productos = [
  {
    id: "cerquita",
    nombre: "Cerquita",
    url: "https://cerquita.online/",
    dominio: "cerquita.online",
    resumen:
      "Pedidos y reservas para restaurantes y negocios de Barranquilla: domicilio, recogida o reserva de mesa, con el pedido en vivo y precio de carta, sin recargos ocultos.",
    publicos: [
      { quien: "Clientes", que: "Piden a domicilio, recogen o reservan mesa, y siguen el pedido en vivo." },
      { quien: "Negocios", que: "Venden con su propia marca, su tienda y su tablero de pedidos." },
      { quien: "Empresas", que: "Gestionan los domicilios de su equipo desde una sola cuenta." },
      { quien: "Domiciliarios", que: "Entregan en su barrio, sin horario fijo." },
    ],
    construido: [
      "Seguimiento del pedido en vivo, estado por estado",
      "Pedido desde la mesa con QR, sin crear cuenta",
      "Pagos en efectivo, tarjeta, PSE o Nequi",
      "Cuentas empresariales con topes de presupuesto y facturación con NIT",
    ],
    nota: "Funciona en el navegador, sin descargar nada.",
  },
  {
    id: "finca-y-raiz",
    nombre: "Finca y Raíz",
    url: "https://finca-y-raiz.vercel.app/",
    dominio: "finca-y-raiz.vercel.app",
    resumen:
      "Portal de casas, apartamentos y fincas en Colombia con un asesor de IA que conversa contigo y responde con propiedades publicadas de verdad, no con respuestas genéricas.",
    publicos: [
      { quien: "Comprar", que: "Cuentas tu presupuesto y lo que buscas; el asesor te muestra opciones reales del catálogo." },
      { quien: "Vender", que: "Publicas tu propiedad con ayuda para fijar el precio y escribir la descripción." },
      { quien: "Arrendar", que: "Filtras por zona, canon y tipo de inmueble mientras conversas." },
      { quien: "Acompañamiento", que: "De la primera conversación a la firma, sin formularios interminables." },
    ],
    construido: [
      "Asesor con IA conectado al catálogo real de propiedades",
      "Búsqueda conversacional por presupuesto, zona y tipo de inmueble",
      "Publicación de propiedades con ayuda para precio y descripción",
      "Catálogo filtrable por ciudad y cuentas de usuario",
    ],
    nota: "Asesor disponible a cualquier hora, por chat.",
  },
];

function Ficha({
  p,
  visual,
  invertir,
}: {
  p: (typeof productos)[number];
  visual: React.ReactNode;
  invertir?: boolean;
}) {
  return (
    <article className="grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
      <Reveal className={`lg:col-span-5 ${invertir ? "lg:order-2 lg:col-start-8" : ""}`}>
        {visual}
      </Reveal>

      <div className={`lg:col-span-6 ${invertir ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
        <Reveal>
          <p className="text-kicker font-medium text-fg-subtle">{p.dominio}</p>
          <h3 className="font-display mt-3 text-titulo-seccion text-fg">
            <span className="ranura block">{p.nombre}</span>
          </h3>
          <p className="mt-5 max-w-[48ch] text-pretty text-entrada text-fg-muted">{p.resumen}</p>
        </Reveal>

        <Reveal delay={80} className="mt-10">
          <dl className="grid gap-px overflow-hidden rounded-sm bg-line ring-1 ring-line sm:grid-cols-2">
            {p.publicos.map((x) => (
              <div key={x.quien} className="bg-paper p-5">
                <dt className="font-display text-lg text-fg">{x.quien}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{x.que}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={140} className="mt-10">
          <p className="text-kicker font-medium text-fg-subtle">Lo que construimos</p>
          <ul className="mt-4 border-t border-line-strong">
            {p.construido.map((c) => (
              <li key={c} className="flex gap-4 border-b border-line py-3 text-fg">
                <span aria-hidden className="mt-[0.55rem] size-1.5 flex-none rotate-45 bg-signal" />
                {c}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-primario group">
              Visitar {p.nombre}
              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
            <span className="text-sm text-fg-subtle">{p.nota}</span>
          </div>
        </Reveal>
      </div>
    </article>
  );
}

/**
 * Única sección invertida de la página (tinta de fondo): marca el paso de
 * «lo que hacemos» a «lo que ya está en línea», y rompe el ritmo de papel
 * claro en la mitad del recorrido. Los dos productos alternan lado.
 */
export default function Producto() {
  const [cerquita, finca] = productos;
  return (
    <section id="productos" className="invertido relative overflow-hidden py-28 sm:py-40">
      <div className="contenedor">
        <SectionHeading
          kicker="Productos propios"
          title="No solo construimos para otros: estos ya están en línea"
          description="Dos plataformas construidas por NEXUS, cada una con un problema real detrás."
        />

        <div className="mt-20 grid gap-32 sm:mt-28 sm:gap-44">
          <Ficha p={cerquita} visual={<DispositivoCerquita />} />
          <Ficha
            p={finca}
            invertir
            visual={
              <Visor className="aspect-square">
                <ParticleField
                  from="caos"
                  to="casa"
                  mode="reveal"
                  count={2200}
                  scale={0.72}
                  tilt={-0.5}
                  label="Casa de alambre punteado sobre su lote, hecha de partículas"
                />
              </Visor>
            }
          />
        </div>
      </div>
    </section>
  );
}
