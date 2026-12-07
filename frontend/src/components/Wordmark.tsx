/**
 * Logotipo tipográfico NEXUS: tinta plana, sin cromados ni brillos. El
 * espaciado abierto es lo que lo distingue del texto corriente.
 */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-medium tracking-[0.16em] text-fg ${className}`}>
      NEXUS
    </span>
  );
}
