"use client";

import { useEffect, useRef } from "react";
import { buildShape, type ShapeName } from "@/lib/particles/shapes";

/**
 * Campo de partículas en WebGL, sin librerías.
 *
 * Un solo `drawArrays(POINTS)` por frame: cada partícula guarda su posición en
 * la figura de origen y en la de destino, y el shader las interpola en la GPU.
 * JavaScript solo actualiza media docena de uniforms, así que el coste por
 * frame es prácticamente el mismo con 600 puntos que con 3.000.
 *
 * Tres modos de avance de la transformación:
 *  - `scroll`: sigue el recorrido del ancestro `[data-scroll-track]` y le
 *    escribe `--p` (0–1), para que el texto de esa sección pueda animarse con
 *    el mismo valor sin otro listener.
 *  - `reveal`: se ordena una vez, al entrar en pantalla.
 *  - `static`: muestra directamente la figura final.
 *  - `controlled`: la figura la decide el padre con `to`; cada cambio de
 *    prop transforma la figura actual en la nueva, partiendo de donde esté
 *    cada partícula en ese momento (también a mitad de una transición).
 *
 * El bucle solo corre con el lienzo visible y la pestaña activa. Con
 * `prefers-reduced-motion` no hay giro continuo ni entrada animada: se pinta
 * la figura final y solo se repinta cuando cambia algo (scroll o tamaño).
 */

const VERT = `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute float aSeed;

uniform float uMorph;
uniform float uIntro;
uniform float uTime;
uniform vec2 uRot;
uniform float uAspect;
uniform float uScale;
uniform float uSize;

varying float vAlpha;
varying float vSignal;

const float CAM = 4.2;
const float FOCAL = 3.2;

mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }

void main() {
  // Cada partícula arranca con un pequeño desfase según su semilla: la figura
  // se ordena como una ola, no de golpe.
  float t = clamp(uMorph * 1.45 - aSeed * 0.45, 0., 1.);
  t = t * t * (3. - 2. * t);

  vec3 p = mix(aFrom, aTo, t);

  // Deriva orgánica mientras la figura aún no está ordenada.
  float loose = 1. - t;
  p += vec3(
    sin(uTime * 0.55 + aSeed * 31.0),
    cos(uTime * 0.45 + aSeed * 17.0),
    sin(uTime * 0.5 + aSeed * 7.0)
  ) * 0.045 * loose;

  // Remolino a mitad de camino: solo existe durante la transición.
  float swirl = t * loose * 2.2;
  p = rotY(swirl * (aSeed - 0.5) * 2.) * p;

  // Entrada: todo nace de un único punto, el nexo.
  float intro = clamp(uIntro * 1.5 - aSeed * 0.5, 0., 1.);
  intro = 1. - pow(1. - intro, 3.);
  p *= intro;

  p = rotX(uRot.y) * rotY(uRot.x) * p;
  p *= uScale;

  float depth = CAM - p.z;
  gl_Position = vec4(p.x * FOCAL / uAspect, p.y * FOCAL, 0., depth);

  vSignal = step(0.955, aSeed);
  gl_PointSize = uSize * (CAM / depth) * (1. + vSignal * 0.7);

  // Niebla: lo lejano se aclara, lo cercano pesa más.
  vAlpha = clamp(1.15 - (depth - (CAM - 1.4)) / 2.8, 0.18, 1.) * intro;
}
`;

const FRAG = `
precision mediump float;
uniform vec3 uInk;
uniform vec3 uSignalColor;
varying float vAlpha;
varying float vSignal;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float edge = smoothstep(0.5, 0.32, d);
  vec3 color = mix(uInk, uSignalColor, vSignal);
  gl_FragColor = vec4(color, edge * vAlpha * mix(0.78, 1., vSignal));
}
`;

type Mode = "scroll" | "reveal" | "static" | "controlled";

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function ParticleField({
  from = "caos",
  to,
  mode = "reveal",
  count = 2600,
  scale = 1,
  size = 2.4,
  tilt = -0.42,
  spin = 0.11,
  intro = true,
  className = "",
  label,
}: {
  /** Figura de partida. */
  from?: ShapeName;
  /** Figura final. Si se omite, se queda en `from`. */
  to?: ShapeName;
  mode?: Mode;
  /** Partículas en escritorio; en pantallas pequeñas se usa ~55 %. */
  count?: number;
  scale?: number;
  /** Diámetro base del punto en píxeles CSS. */
  size?: number;
  /** Inclinación de reposo sobre el eje X, en radianes. */
  tilt?: number;
  /** Velocidad de giro continuo, en radianes por segundo. */
  spin?: number;
  /** Si la figura nace de un punto al montar. */
  intro?: boolean;
  className?: string;
  /** Descripción para lectores de pantalla. Sin ella el lienzo es decorativo. */
  label?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // En modo `controlled` cambiar `to` no debe recrear el contexto WebGL: el
  // efecto principal lee la figura inicial de aquí y expone `retarget`.
  const toRef = useRef(to);
  const retargetRef = useRef<((shape: ShapeName) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const small = window.innerWidth < 640;
    const n = Math.round(count * (small ? 0.55 : 1));

    // --- Programa -----------------------------------------------------------
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    // --- Geometría ----------------------------------------------------------
    const initialTo = mode === "controlled" ? toRef.current : to;
    let fromPos = buildShape(from, n, 11);
    let toPos = initialTo ? buildShape(initialTo, n, 23) : fromPos;
    const seeds = new Float32Array(n);
    // Semilla barajada respecto al índice: si siguiera el orden de la figura,
    // la ola de transformación recorrería las aristas una tras otra.
    let s = 1234567;
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      seeds[i] = s / 2147483647;
    }

    const buffers: WebGLBuffer[] = [];
    const attr = (name: string, data: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(prog, name);
      const buf = gl.createBuffer()!;
      buffers.push(buf);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buf;
    };
    const fromBuf = attr("aFrom", fromPos, 3);
    const toBuf = attr("aTo", toPos, 3);
    attr("aSeed", seeds, 1);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uMorph = u("uMorph");
    const uIntro = u("uIntro");
    const uTime = u("uTime");
    const uRot = u("uRot");
    const uAspect = u("uAspect");
    const uScale = u("uScale");
    const uSize = u("uSize");

    // Los colores salen de los tokens del tema, leídos en el propio lienzo:
    // dentro de una sección `.invertido` las partículas pasan a ser claras.
    const css = getComputedStyle(canvas);
    const ink = css.getPropertyValue("--color-fg").trim() || "#0e0f12";
    const signal = css.getPropertyValue("--color-signal").trim() || "#2b3bef";
    gl.uniform3fv(u("uInk"), hexToRgb(ink));
    gl.uniform3fv(u("uSignalColor"), hexToRgb(signal));

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    // --- Estado -------------------------------------------------------------
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let aspect = 1;
    let morph = mode === "static" || !initialTo ? 1 : 0;
    let morphStart = -1;
    let introValue = intro && !reduced ? 0 : 1;
    let revealStart = -1;
    let time = 0;
    let last = performance.now();
    let yaw = 0.6;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let visible = false;
    let raf = 0;
    let disposed = false;

    const track =
      mode === "scroll"
        ? (canvas.closest("[data-scroll-track]") as HTMLElement | null)
        : null;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = w / h;
      // En lienzos estrechos se reduce la figura para que no se corte a lo ancho.
      const fit = Math.min(1, aspect / 0.95);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uScale, scale * fit);
      gl.uniform1f(uSize, size * dpr);
    };

    const readScroll = () => {
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      track.style.setProperty("--p", p.toFixed(4));
      morph = Math.min(1, p * 1.35);
    };

    const draw = () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uMorph, morph);
      gl.uniform1f(uIntro, introValue);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uRot, yaw + smoothX * 0.55, tilt + smoothY * 0.3);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    const frame = (now: number) => {
      raf = 0;
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      yaw += dt * spin;

      if (introValue < 1) introValue = Math.min(1, introValue + dt / 1.9);
      // `controlled` también se ordena al entrar en pantalla la primera vez;
      // después manda `morphStart`.
      if ((mode === "reveal" || mode === "controlled") && initialTo && revealStart >= 0 && morphStart < 0) {
        morph = Math.min(1, (now - revealStart) / 2400);
      }
      if (mode === "controlled" && morphStart >= 0) {
        morph = Math.min(1, (now - morphStart) / 1500);
      }
      smoothX += (pointerX - smoothX) * 0.05;
      smoothY += (pointerY - smoothY) * 0.05;

      draw();
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduced) {
        draw();
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    // --- Eventos ------------------------------------------------------------
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && (mode === "reveal" || mode === "controlled") && revealStart < 0) {
          revealStart = performance.now();
          if (reduced) morph = 1;
        }
        if (visible) start();
      },
      { threshold: 0.25 }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced || !raf) draw();
    });
    ro.observe(canvas);

    const onScroll = () => {
      readScroll();
      if (reduced) draw();
    };
    if (track) {
      readScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    const onPointer = (e: PointerEvent) => {
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
    };
    if (finePointer && !reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
    }

    const onVisibility = () => {
      if (!document.hidden && visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onLost = (e: Event) => {
      e.preventDefault();
      disposed = true;
      cancelAnimationFrame(raf);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    /** Posición actual de cada partícula, con el mismo desfase que el shader. */
    const currentPositions = () => {
      const out = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        let t = Math.min(1, Math.max(0, morph * 1.45 - seeds[i] * 0.45));
        t = t * t * (3 - 2 * t);
        for (let k = 0; k < 3; k++) {
          const j = i * 3 + k;
          out[j] = fromPos[j] + (toPos[j] - fromPos[j]) * t;
        }
      }
      return out;
    };

    retargetRef.current = (shape) => {
      fromPos = currentPositions();
      toPos = buildShape(shape, n, 23);
      gl.bindBuffer(gl.ARRAY_BUFFER, fromBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, fromPos);
      gl.bindBuffer(gl.ARRAY_BUFFER, toBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, toPos);
      morph = reduced ? 1 : 0;
      morphStart = performance.now();
      if (reduced) draw();
      else if (visible) start();
    };

    resize();
    draw();

    return () => {
      retargetRef.current = null;
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
    // `to` queda fuera a propósito en modo `controlled`: ver `toRef`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, mode === "controlled" ? null : to, mode, count, scale, size, tilt, spin, intro]);

  useEffect(() => {
    if (mode !== "controlled" || !to) return;
    if (toRef.current === to) return;
    toRef.current = to;
    retargetRef.current?.(to);
  }, [mode, to]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
