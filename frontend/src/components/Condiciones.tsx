import { CalendarCheck, FileSignature, LifeBuoy, ReceiptText } from "lucide-react";
import Reveal from "./Reveal";
import SectionKicker from "./SectionKicker";

/**
 * Condiciones confirmadas por el fundador. Nada más: si una condición no está
 * aquí, no se promete en ningún texto del sitio ni en el asistente.
 */
const condiciones = [
  {
    icono: CalendarCheck,
    titulo: "Primera reunión sin costo",
    texto: "De 15 a 30 minutos para entender qué necesitas. No te compromete a nada.",
  },
  {
    icono: ReceiptText,
    titulo: "Cotización hecha para tu caso",
    texto: "No publicamos precios: cada proyecto es distinto. Recibes una propuesta con alcance y valor por escrito.",
  },
  {
    icono: FileSignature,
    titulo: "El código, por contrato",
    texto: "Quién queda con la propiedad del código se acuerda en el contrato de cada proyecto, antes de empezar.",
  },
  {
    icono: LifeBuoy,
    titulo: "Soporte pactado desde el inicio",
    texto: "Cada propuesta dice qué soporte incluye después de la entrega. Lo sabes antes de firmar.",
  },
];

/**
 * «Sin letra pequeña»: las condiciones van sobre una lámina con marcas de
 * registro, como un documento que se firma. Es la segunda y última lámina de
 * la página junto con la del formulario: las dos son zonas de acuerdo.
 */
export default function Condiciones() {
  return (
    <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="contenedor grid gap-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-3">
          <SectionKicker className="lg:pt-4">Condiciones</SectionKicker>
        </Reveal>

        <Reveal delay={80} className="lg:col-span-9">
          <div className="relative rounded-sm bg-paper-raised ring-1 ring-line shadow-[0_40px_80px_-50px_rgba(14,15,18,0.4)]">
            <span aria-hidden className="cruz -top-[5px] -left-[5px]" />
            <span aria-hidden className="cruz -top-[5px] -right-[5px]" />
            <span aria-hidden className="cruz -bottom-[5px] -left-[5px]" />
            <span aria-hidden className="cruz -right-[5px] -bottom-[5px]" />

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-6 pt-8 pb-6 sm:px-10 sm:pt-10">
              <h2 className="font-display text-titulo-apoyo font-normal text-fg">
                <span className="ranura block">Sin letra pequeña</span>
              </h2>
              <p className="max-w-[30ch] text-sm text-fg-muted">
                Lo que sabes antes de empezar, aunque todavía no nos hayas escrito.
              </p>
            </div>

            <ul className="grid sm:grid-cols-2">
              {condiciones.map(({ icono: Icono, titulo, texto }, i) => (
                <li
                  key={titulo}
                  className={`flex gap-5 px-6 py-7 sm:px-10 sm:py-9 ${
                    i % 2 === 0 ? "sm:border-r sm:border-line" : ""
                  } ${i < 2 ? "border-b border-line" : i === 2 ? "max-sm:border-b max-sm:border-line" : ""}`}
                >
                  <span className="grid size-11 flex-none place-items-center rounded-full ring-1 ring-line-strong">
                    <Icono size={18} strokeWidth={1.4} aria-hidden className="text-fg" />
                  </span>
                  <span>
                    <span className="block font-display text-xl text-fg">{titulo}</span>
                    <span className="mt-2 block text-pretty text-fg-muted">{texto}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
