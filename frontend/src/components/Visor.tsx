import type { ReactNode } from "react";

/**
 * Marco de las figuras 3D: un rectángulo de papel levantado con marcas de
 * registro en las cuatro esquinas y un punteado de fondo, como la ventana de
 * un programa de modelado. Da escala y referencia a las partículas.
 */
export default function Visor({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <div className="punteado absolute inset-0 rounded-sm bg-paper-raised/55 ring-1 ring-line" />
      <span aria-hidden className="cruz -top-[5px] -left-[5px]" />
      <span aria-hidden className="cruz -top-[5px] -right-[5px]" />
      <span aria-hidden className="cruz -bottom-[5px] -left-[5px]" />
      <span aria-hidden className="cruz -right-[5px] -bottom-[5px]" />
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
