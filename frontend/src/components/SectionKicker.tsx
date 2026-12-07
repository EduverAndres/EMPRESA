import type { ReactNode } from "react";

/**
 * Nombre de sección. En minúsculas de frase y con un trazo corto delante: se
 * lee como la etiqueta de un plano, no como un rótulo gritado en mayúsculas.
 */
export default function SectionKicker({
  children,
  tone = "brand",
  className = "",
}: {
  children: ReactNode;
  tone?: "brand" | "muted";
  className?: string;
}) {
  return (
    <p
      className={`flex items-center gap-3 text-kicker font-medium ${
        tone === "brand" ? "text-fg" : "text-fg-subtle"
      } ${className}`}
    >
      <span aria-hidden className="h-px w-6 flex-none bg-current" />
      {children}
    </p>
  );
}
