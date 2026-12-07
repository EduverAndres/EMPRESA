"use client";

import { useEffect, useRef } from "react";

/** Estados reales del seguimiento de pedidos de Cerquita. */
const estados = ["Recibido", "Preparando", "En camino", "Entregado"];

/**
 * Teléfono en perspectiva con la pantalla de seguimiento de Cerquita.
 *
 * Es una ilustración de la interfaz, no una captura: no muestra negocios,
 * precios ni pedidos inventados, solo la estructura (estados en vivo, código
 * de entrega y precio de carta). Las capas de la pantalla flotan a distintas
 * profundidades (`translateZ`) y el conjunto gira hacia el cursor.
 *
 * El giro se escribe en dos variables CSS dentro de un rAF: React no vuelve a
 * renderizar con el movimiento del ratón.
 */
export default function DispositivoCerquita() {
  const escenaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = escenaRef.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        el.style.setProperty("--ry", `${(-18 + x * 22).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(8 - y * 14).toFixed(2)}deg`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={escenaRef} className="escena relative mx-auto flex max-w-[22rem] justify-center py-6" aria-hidden>
      {/* Sombra proyectada sobre el plano */}
      <div className="absolute bottom-0 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-[50%] bg-black/50 blur-2xl" />

      <div className="dispositivo relative aspect-[9/18.5] w-[17rem] rounded-[2.4rem] border border-line-strong bg-paper-raised p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
        {/* Pantalla */}
        <div className="dispositivo-capa relative flex h-full flex-col overflow-hidden rounded-[1.9rem] bg-paper-raised p-5 claro" style={{ "--z": "18px" } as React.CSSProperties}>
          <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-line-strong" />

          <div className="flex items-baseline justify-between">
            <span className="font-display text-xl font-medium tracking-tight">Cerquita.</span>
            <span className="text-[11px] text-fg-subtle">Hecho en Barranquilla</span>
          </div>

          <p className="mt-6 text-[11px] text-fg-subtle">Tu pedido</p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
            <div className="barra-estado h-full bg-signal" />
          </div>

          <ol className="mt-5 grid gap-2">
            {estados.map((e, i) => (
              <li
                key={e}
                className="estado flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px]"
                style={{ "--d": `${i * 2}s` } as React.CSSProperties}
              >
                {e}
                <span className="size-1.5 rounded-full bg-current opacity-60" />
              </li>
            ))}
          </ol>

          <div className="mt-auto grid gap-2">
            <div className="rounded-lg border border-line px-3 py-2.5">
              <p className="text-[11px] text-fg-subtle">Código de entrega</p>
              <p className="mt-2.5 mb-1 flex gap-2.5">
                {Array.from({ length: 4 }, (_, i) => (
                  <span key={i} className="size-2 rounded-full bg-fg" />
                ))}
              </p>
            </div>
          </div>
        </div>

        {/* Etiqueta flotante: la capa más cercana */}
        <div
          className="dispositivo-capa absolute top-[38%] -right-14 rounded-md border border-line-strong bg-paper px-3.5 py-2.5 text-xs text-fg shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]"
          style={{ "--z": "70px" } as React.CSSProperties}
        >
          Precio de carta,
          <br />
          sin recargos ocultos
        </div>
        <div
          className="dispositivo-capa absolute bottom-[22%] -left-12 rounded-md border border-line-strong bg-paper px-3.5 py-2.5 text-xs text-fg shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]"
          style={{ "--z": "50px" } as React.CSSProperties}
        >
          Pedido por QR,
          <br />
          sin crear cuenta
        </div>
      </div>
    </div>
  );
}
