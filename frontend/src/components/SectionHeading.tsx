import type { ReactNode } from "react";
import Reveal from "./Reveal";
import SectionKicker from "./SectionKicker";

/**
 * Encabezado de sección sobre la retícula de 12 columnas.
 *
 * El nombre de la sección vive en el margen (columnas 1–3) y el título ocupa
 * el resto, alineado con la línea de la columna 3 del fondo. Así ninguna
 * sección necesita una etiqueta encima del título: la estructura ya dice
 * dónde estás.
 *
 * El título sale de una ranura al entrar en pantalla (`.ranura`).
 */
export default function SectionHeading({
  kicker,
  title,
  description,
  size = "principal",
  className = "",
}: {
  kicker: string;
  title: ReactNode;
  description?: ReactNode;
  /** `apoyo` para secciones que deben leerse como pausa. */
  size?: "principal" | "apoyo";
  className?: string;
}) {
  const titleSize =
    size === "apoyo" ? "text-titulo-apoyo" : "text-titulo-seccion";

  return (
    <Reveal className={`grid gap-5 lg:grid-cols-12 lg:gap-8 ${className}`}>
      <SectionKicker className="self-start lg:col-span-3 lg:pt-4">{kicker}</SectionKicker>
      <div className="lg:col-span-9">
        <h2 className={`font-display ${titleSize} max-w-[18ch] font-normal text-balance text-fg`}>
          <span className="ranura block">{title}</span>
        </h2>
        {description && (
          <p className="mt-6 max-w-[52ch] text-pretty text-entrada text-fg-muted">
            {description}
          </p>
        )}
      </div>
    </Reveal>
  );
}
