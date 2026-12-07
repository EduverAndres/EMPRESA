/**
 * Marca NEXUS: cuatro nodos que convergen en uno.
 *
 * La X del nombre dibujada como lo que significa: conexiones que se cruzan en
 * un nexo. Las esquinas son tinta y el nodo central es el único punto de color
 * señal, la misma regla que siguen las partículas del sitio.
 *
 * Hereda `currentColor` para las líneas, así que funciona sobre papel o sobre
 * tinta sin variantes. `uid` se conserva por compatibilidad: ya no hay `<defs>`
 * que necesiten ids únicos.
 */
export default function LogoMark({
  size = 32,
  className = "",
}: {
  size?: number;
  uid?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      <rect x="0.5" y="0.5" width="31" height="31" rx="3" stroke="currentColor" strokeOpacity="0.28" />
      <path d="M8 8L24 24M24 8L8 24" stroke="currentColor" strokeWidth="1.4" />
      {[8, 24].map((x) =>
        [8, 24].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="currentColor" />
        ))
      )}
      <circle cx="16" cy="16" r="3.4" fill="var(--color-signal)" />
    </svg>
  );
}
