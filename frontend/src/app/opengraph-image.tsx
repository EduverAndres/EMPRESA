import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

/**
 * Imagen que se ve al compartir el enlace en WhatsApp, LinkedIn o X.
 *
 * Se genera con `next/og` en tiempo de build: no hay ningún PNG que mantener
 * en `public/`. Reproduce el sistema visual del sitio con las primitivas que
 * admite `ImageResponse` (flexbox, colores planos y SVG en línea): papel frío,
 * tinta, la retícula de columnas, marcas de registro y la marca de nodos.
 */

export const alt = `${siteConfig.fullName}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPEL = "#e7e9ec";
const TINTA = "#0e0f12";
const TINTA_SUAVE = "#474c55";
const SENAL = "#2b3bef";
const LINEA = "rgba(14,15,18,0.12)";

/** Cruz de registro en una esquina. */
function Cruz({ x, y }: { x: number; y: number }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      style={{ position: "absolute", left: x - 11, top: y - 11 }}
    >
      <path d="M11 0V22M0 11H22" stroke={TINTA} strokeWidth="1.5" />
    </svg>
  );
}

export default function OpengraphImage() {
  // Partículas de la retícula 3D, proyectadas a mano: la misma
  // figura con la que termina el recorrido del hero.
  const puntos: { x: number; y: number; s: boolean }[] = [];
  const k = 5;
  for (let a = 0; a < k; a++)
    for (let b = 0; b < k; b++)
      for (let c = 0; c < k; c++) {
        // Proyección oblicua: cada eje va en una dirección distinta, así
        // ningún nodo cae encima de otro.
        const x = 905 + (a - 2) * 64 - (b - 2) * 30;
        const y = 300 + (b - 2) * 36 - (c - 2) * 58 + (a - 2) * 12;
        puntos.push({ x, y, s: (a * 7 + b * 3 + c * 5) % 17 === 0 });
      }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: PAPEL,
          fontFamily: "sans-serif",
        }}
      >
        {/* Retícula de columnas */}
        {[84, 343, 602, 861, 1116].map((x) => (
          <div
            key={x}
            style={{ position: "absolute", left: x, top: 0, width: 1, height: 630, backgroundColor: LINEA }}
          />
        ))}

        {/* Figura de partículas */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx="905" cy="300" r="230" fill="none" stroke="rgba(14,15,18,0.18)" strokeWidth="1.5" />
          <path d="M645 300H1165M905 40V560" stroke="rgba(14,15,18,0.14)" strokeWidth="1.5" />
          {puntos.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.s ? 6 : 4} fill={p.s ? SENAL : TINTA} fillOpacity={p.s ? 1 : 0.75} />
          ))}
        </svg>

        <Cruz x={84} y={70} />
        <Cruz x={1116} y={70} />
        <Cruz x={84} y={560} />
        <Cruz x={1116} y={560} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "70px 100px 70px 112px",
            width: "100%",
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg width="54" height="54" viewBox="0 0 32 32">
              <rect x="0.5" y="0.5" width="31" height="31" rx="3" fill="none" stroke={TINTA} strokeOpacity="0.28" />
              <path d="M8 8L24 24M24 8L8 24" stroke={TINTA} strokeWidth="1.4" />
              <circle cx="8" cy="8" r="2.2" fill={TINTA} />
              <circle cx="24" cy="8" r="2.2" fill={TINTA} />
              <circle cx="8" cy="24" r="2.2" fill={TINTA} />
              <circle cx="24" cy="24" r="2.2" fill={TINTA} />
              <circle cx="16" cy="16" r="3.4" fill={SENAL} />
            </svg>
            <div style={{ display: "flex", fontSize: 30, letterSpacing: 7, color: TINTA }}>NEXUS</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 74,
                lineHeight: 0.98,
                letterSpacing: -3,
                color: TINTA,
                maxWidth: 620,
              }}
            >
              Ese proyecto que llevas meses aplazando
            </div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 26, color: TINTA_SUAVE }}>
              Software, datos e inteligencia artificial
            </div>
          </div>

          <div style={{ display: "flex", gap: 40, fontSize: 22, color: TINTA_SUAVE }}>
            <div style={{ display: "flex" }}>{siteConfig.email}</div>
            <div style={{ display: "flex" }}>{siteConfig.whatsapp.display}</div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
