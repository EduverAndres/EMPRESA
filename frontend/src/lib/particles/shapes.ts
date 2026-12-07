/**
 * Figuras de partículas.
 *
 * Todo el 3D del sitio está hecho del mismo material: puntos de tinta que se
 * ordenan en una figura distinta según el contexto. Cada figura es una función
 * pura que devuelve `count` posiciones (x, y, z) dentro de un volumen de radio
 * ~1.2, listas para subirse a la GPU.
 *
 * Salvo el caos, las figuras se dibujan como alambre punteado: los puntos se
 * reparten a lo largo de aristas y circunferencias, proporcionalmente a su
 * longitud. Así una misma densidad de puntos se lee como estructura y no como
 * nube, que es justo el contraste que cuenta el hero.
 */

export type ShapeName =
  | "caos"
  | "red"
  | "esfera"
  | "bloques"
  | "columnas"
  | "cilindros"
  | "plano"
  | "telefono"
  | "toro"
  | "anillos"
  | "casa"
  // Inteligencia artificial: figuras de función, a propósito lejos de la
  // «red neuronal» de nodos y conexiones que usa todo el mundo.
  | "ondas"
  | "capas"
  | "prisma"
  | "tendencia"
  | "embudo"
  | "nudo";

type Vec3 = [number, number, number];

/** Un trazo: devuelve el punto en `t ∈ [0, 1]` y su longitud aproximada. */
interface Path {
  at: (t: number) => Vec3;
  length: number;
}

/** Generador determinista: misma figura en servidor, cliente y cada visita. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function segment(a: Vec3, b: Vec3): Path {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return {
    length,
    at: (t) => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ],
  };
}

/** Circunferencia de radio `r` en el plano definido por los ejes `u` y `v`. */
function circle(center: Vec3, r: number, u: Vec3, v: Vec3): Path {
  return {
    length: 2 * Math.PI * r,
    at: (t) => {
      const a = t * Math.PI * 2;
      const c = Math.cos(a) * r;
      const s = Math.sin(a) * r;
      return [
        center[0] + u[0] * c + v[0] * s,
        center[1] + u[1] * c + v[1] * s,
        center[2] + u[2] * c + v[2] * s,
      ];
    },
  };
}

/** Las doce aristas de una caja alineada con los ejes. */
function boxEdges(c: Vec3, sx: number, sy: number, sz: number): Path[] {
  const hx = sx / 2,
    hy = sy / 2,
    hz = sz / 2;
  const v = (x: number, y: number, z: number): Vec3 => [
    c[0] + x * hx,
    c[1] + y * hy,
    c[2] + z * hz,
  ];
  const edges: [Vec3, Vec3][] = [];
  for (const y of [-1, 1])
    for (const z of [-1, 1]) edges.push([v(-1, y, z), v(1, y, z)]);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) edges.push([v(x, -1, z), v(x, 1, z)]);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) edges.push([v(x, y, -1), v(x, y, 1)]);
  return edges.map(([a, b]) => segment(a, b));
}

/** Rectángulo plano en z constante (las cuatro aristas). */
function rect(cx: number, cy: number, z: number, w: number, h: number): Path[] {
  const x0 = cx - w / 2,
    x1 = cx + w / 2,
    y0 = cy - h / 2,
    y1 = cy + h / 2;
  return [
    segment([x0, y0, z], [x1, y0, z]),
    segment([x1, y0, z], [x1, y1, z]),
    segment([x1, y1, z], [x0, y1, z]),
    segment([x0, y1, z], [x0, y0, z]),
  ];
}

/** Reparte `count` puntos sobre los trazos según su longitud. */
function sample(paths: Path[], count: number, rand: () => number, jitter = 0.004) {
  const out = new Float32Array(count * 3);
  const total = paths.reduce((sum, p) => sum + p.length, 0);
  let i = 0;
  let acc = 0;

  for (let p = 0; p < paths.length; p++) {
    const path = paths[p];
    acc += path.length;
    // El último trazo se queda con el redondeo, para sumar `count` exacto.
    const until = p === paths.length - 1 ? count : Math.round((acc / total) * count);
    const n = until - i;
    for (let k = 0; k < n; k++) {
      const [x, y, z] = path.at((k + rand() * 0.5) / Math.max(n, 1));
      out[i * 3] = x + (rand() - 0.5) * jitter;
      out[i * 3 + 1] = y + (rand() - 0.5) * jitter;
      out[i * 3 + 2] = z + (rand() - 0.5) * jitter;
      i++;
    }
  }
  return out;
}

const X: Vec3 = [1, 0, 0];
const Y: Vec3 = [0, 1, 0];
const Z: Vec3 = [0, 0, 1];

const builders: Record<ShapeName, (count: number, rand: () => number) => Float32Array> = {
  // Se asigna más abajo; declarado aquí para que el tipo esté completo.
  casa: () => new Float32Array(0),
  /** Ideas sueltas: varios grumos y polvo alrededor. Sin aristas. */
  caos(count, rand) {
    const out = new Float32Array(count * 3);
    const clusters: Vec3[] = Array.from({ length: 7 }, () => [
      (rand() - 0.5) * 2.4,
      (rand() - 0.5) * 1.9,
      (rand() - 0.5) * 2.0,
    ]);
    const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;
    for (let i = 0; i < count; i++) {
      let x: number, y: number, z: number;
      if (rand() < 0.62) {
        const c = clusters[Math.floor(rand() * clusters.length)];
        const s = 0.18 + rand() * 0.22;
        x = c[0] + gauss() * s;
        y = c[1] + gauss() * s;
        z = c[2] + gauss() * s;
      } else {
        // Polvo uniforme dentro de una esfera de radio 1.7.
        const r = 1.7 * Math.cbrt(rand());
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        x = r * Math.sin(ph) * Math.cos(th);
        y = r * Math.cos(ph) * 0.8;
        z = r * Math.sin(ph) * Math.sin(th);
      }
      out[i * 3] = x;
      out[i * 3 + 1] = y;
      out[i * 3 + 2] = z;
    }
    return out;
  },

  /** Retícula cúbica de 5×5×5 nodos: el sistema ya construido. */
  red(count, rand) {
    const k = 5;
    const s = 1.7;
    const step = s / (k - 1);
    const o = -s / 2;
    const paths: Path[] = [];
    for (let a = 0; a < k; a++)
      for (let b = 0; b < k; b++) {
        const p = o + a * step;
        const q = o + b * step;
        paths.push(segment([o, p, q], [-o, p, q]));
        paths.push(segment([p, o, q], [p, -o, q]));
        paths.push(segment([p, q, o], [p, q, -o]));
      }
    return sample(paths, count, rand);
  },

  esfera(count, rand) {
    // Espiral de Fibonacci: reparto uniforme sin polos apelotonados.
    const out = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const R = 1.15 + (rand() - 0.5) * 0.01;
      out[i * 3] = Math.cos(th) * r * R;
      out[i * 3 + 1] = y * R;
      out[i * 3 + 2] = Math.sin(th) * r * R;
    }
    return out;
  },

  /** Software a medida: módulos que encajan, apilados en escalera. */
  bloques(count, rand) {
    const cells: Vec3[] = [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 1, 0], [1, 1, 0],
      [0, 2, 0],
      [0, 0, 1], [1, 0, 1],
      [0, 0, 2],
    ];
    const size = 0.56;
    const gap = 0.1;
    const pitch = size + gap;
    const paths = cells.flatMap(([i, j, k]) =>
      boxEdges(
        [(i - 0.9) * pitch, (j - 0.9) * pitch, (k - 0.9) * pitch],
        size,
        size,
        size
      )
    );
    return sample(paths, count, rand);
  },

  /** Datos: rejilla de barras con alturas suaves, como un gráfico en 3D. */
  columnas(count, rand) {
    const n = 4;
    const w = 0.32;
    const pitch = 0.5;
    const paths: Path[] = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const h = 0.35 + 1.45 * Math.abs(Math.sin(i * 1.3 + j * 0.7 + 0.4));
        const cx = (i - (n - 1) / 2) * pitch;
        const cz = (j - (n - 1) / 2) * pitch;
        paths.push(...boxEdges([cx, -0.9 + h / 2, cz], w, h, w));
      }
    return sample(paths, count, rand);
  },

  /** Bases de datos: tres discos apilados. */
  cilindros(count, rand) {
    const paths: Path[] = [];
    const r = 0.95;
    for (let d = 0; d < 3; d++) {
      const top = 0.75 - d * 0.62;
      const bottom = top - 0.42;
      paths.push(circle([0, top, 0], r, X, Z));
      paths.push(circle([0, bottom, 0], r, X, Z));
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const x = Math.cos(ang) * r;
        const z = Math.sin(ang) * r;
        paths.push(segment([x, top, z], [x, bottom, z]));
      }
    }
    return sample(paths, count, rand);
  },

  /** Web: ventana de navegador en vista explosionada, capa por capa. */
  plano(count, rand) {
    const paths: Path[] = [
      ...rect(0, 0, -0.35, 2.3, 1.55),
      segment([-1.15, 0.6, -0.35], [1.15, 0.6, -0.35]),
      ...rect(-0.55, 0.15, 0, 1.0, 0.5),
      ...rect(0.55, 0.15, 0, 0.9, 0.5),
      ...rect(0, -0.42, 0.35, 2.0, 0.38),
    ];
    return sample(paths, count, rand);
  },

  /** Móvil: carcasa, pantalla y componentes separados en profundidad. */
  telefono(count, rand) {
    const paths: Path[] = [
      ...rect(0, 0, -0.4, 0.95, 1.9),
      ...rect(0, 0, 0, 0.85, 1.75),
      ...rect(0, 0.45, 0.4, 0.7, 0.45),
      ...rect(0, -0.15, 0.4, 0.7, 0.3),
      ...rect(0, -0.6, 0.4, 0.7, 0.3),
    ];
    return sample(paths, count, rand);
  },

  /** IA: toro de alambre, anillos del tubo alrededor de un eje. */
  toro(count, rand) {
    const R = 0.85;
    const r = 0.38;
    const paths: Path[] = [];
    const rings = 28;
    for (let i = 0; i < rings; i++) {
      const a = (i / rings) * Math.PI * 2;
      const dir: Vec3 = [Math.cos(a), 0, Math.sin(a)];
      paths.push(circle([dir[0] * R, 0, dir[2] * R], r, dir, Y));
    }
    paths.push(circle([0, 0, 0], R + r, X, Z));
    paths.push(circle([0, 0, 0], R - r, X, Z));
    return sample(paths, count, rand);
  },

  /** Consultoría: giróscopo de tres anillos y un núcleo. */
  anillos(count, rand) {
    const t = Math.SQRT1_2;
    const paths: Path[] = [
      circle([0, 0, 0], 1.15, X, Y),
      circle([0, 0, 0], 1.05, X, Z),
      circle([0, 0, 0], 0.95, [t, 0, t], Y),
      circle([0, 0, 0], 0.22, X, Y),
      circle([0, 0, 0], 0.22, Y, Z),
      segment([0, -1.15, 0], [0, 1.15, 0]),
    ];
    return sample(paths, count, rand);
  },

  /**
   * Asistentes: ondas concéntricas sobre una superficie, como la huella de
   * una voz. Cada anillo sube o baja según una onda amortiguada.
   */
  ondas(count, rand) {
    const paths: Path[] = [];
    const rings = 16;
    for (let i = 0; i < rings; i++) {
      const r = 0.08 + (i / (rings - 1)) * 1.22;
      const y = 0.34 * Math.cos(r * 7.2) * Math.exp(-r * 1.1) - 0.05;
      paths.push(circle([0, y, 0], r, X, Z));
    }
    // Eje de la fuente: de dónde sale la voz.
    paths.push(segment([0, -0.55, 0], [0, 0.75, 0]));
    return sample(paths, count, rand);
  },

  /**
   * Documentos que se leen solos: hojas apiladas en cascada, con renglones;
   * la de arriba ya convertida en una tabla de campos.
   */
  capas(count, rand) {
    const paths: Path[] = [];
    const W = 1.1;
    const D = 1.4;
    // Rectángulo horizontal (plano XZ) a la altura y.
    const hoja = (cx: number, y: number, cz: number) => {
      const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
      return [
        segment([x0, y, z0], [x1, y, z0]),
        segment([x1, y, z0], [x1, y, z1]),
        segment([x1, y, z1], [x0, y, z1]),
        segment([x0, y, z1], [x0, y, z0]),
      ];
    };
    const n = 5;
    for (let i = 0; i < n; i++) {
      const y = -0.56 + i * 0.28;
      const cx = -0.28 + i * 0.14;
      const cz = 0.16 - i * 0.08;
      paths.push(...hoja(cx, y, cz));
      if (i < n - 1) {
        // Renglones de texto de distinto largo.
        for (let l = 0; l < 6; l++) {
          const z = cz - D / 2 + 0.24 + l * 0.18;
          const largo = W * (0.45 + 0.4 * Math.abs(Math.sin(i * 2.1 + l * 1.7)));
          paths.push(segment([cx - W / 2 + 0.16, y, z], [cx - W / 2 + 0.16 + largo, y, z]));
        }
      } else {
        // Última hoja: los datos ya extraídos, en filas y columnas.
        for (let l = 1; l < 5; l++) {
          const z = cz - D / 2 + l * (D / 5);
          paths.push(segment([cx - W / 2, y, z], [cx + W / 2, y, z]));
        }
        paths.push(segment([cx - W / 2 + W * 0.38, y, cz - D / 2], [cx - W / 2 + W * 0.38, y, cz + D / 2]));
      }
    }
    return sample(paths, count, rand);
  },

  /**
   * Búsqueda en tu propia información: un haz de preguntas entra en un prisma
   * y sale abierto en respuestas, cada una por su camino. De frente se lee
   * como un prisma de óptica.
   */
  prisma(count, rand) {
    const paths: Path[] = [];
    const h = 0.42; // medio fondo del prisma
    const tri: Vec3[] = [
      [-0.62, -0.5, 0],
      [0.62, -0.5, 0],
      [0, 0.62, 0],
    ];
    for (let i = 0; i < 3; i++) {
      const a = tri[i];
      const b = tri[(i + 1) % 3];
      paths.push(segment([a[0], a[1], -h], [b[0], b[1], -h]));
      paths.push(segment([a[0], a[1], h], [b[0], b[1], h]));
      paths.push(segment([a[0], a[1], -h], [a[0], a[1], h]));
    }
    // Haz de entrada: varias preguntas que convergen en un punto de la cara.
    const entrada: Vec3 = [-0.33, 0.06, 0];
    for (let k = 0; k < 5; k++) {
      paths.push(segment([-1.55, -0.32 + k * 0.05, (k - 2) * 0.1], entrada));
    }
    // Abanico de salida: respuestas que se separan.
    const salida: Vec3 = [0.33, 0.06, 0];
    for (let k = 0; k < 7; k++) {
      const ang = -0.62 + k * 0.17;
      paths.push(
        segment(salida, [0.33 + Math.cos(ang) * 1.25, 0.06 + Math.sin(ang) * 1.25, (k - 3) * 0.08])
      );
    }
    return sample(paths, count, rand);
  },

  /**
   * Predicción: una serie en cinta (lo que ya pasó) que continúa en un abanico
   * punteado de escenarios (lo que viene), sobre una línea base.
   */
  tendencia(count, rand) {
    const paths: Path[] = [];
    const f = (x: number) => -0.42 + 0.3 * (x + 1.3) + 0.17 * Math.sin(x * 4.6) + 0.05 * Math.sin(x * 12);
    const x0 = -1.3;
    const xHoy = 0.3;
    const steps = 60;
    const prof = 0.28;
    // Historia: dos curvas paralelas y travesaños, como una cinta.
    for (let i = 0; i < steps; i++) {
      const a = x0 + ((xHoy - x0) * i) / steps;
      const b = x0 + ((xHoy - x0) * (i + 1)) / steps;
      for (const z of [-prof, prof]) paths.push(segment([a, f(a), z], [b, f(b), z]));
      if (i % 2 === 0) paths.push(segment([a, f(a), -prof], [a, f(a), prof]));
    }
    // Pronóstico: centro y bandas que se abren, en tramos cortos (punteado).
    const yHoy = f(xHoy);
    const pendiente = (f(xHoy) - f(xHoy - 0.25)) / 0.25;
    for (let i = 0; i < 22; i++) {
      const a = xHoy + i * 0.046;
      const b = a + 0.026;
      for (const banda of [-1, -0.5, 0, 0.5, 1]) {
        const y = (x: number) => yHoy + pendiente * 0.5 * (x - xHoy) + banda * 0.6 * (x - xHoy);
        paths.push(segment([a, y(a), 0], [b, y(b), 0]));
      }
    }
    // Línea base.
    paths.push(segment([x0, -0.95, 0], [1.35, -0.95, 0]));
    return sample(paths, count, rand, 0.005);
  },

  /**
   * Automatización  /**
   * Automatización: un remolino que recibe tareas sueltas por arriba y las
   * entrega ordenadas por abajo, una detrás de otra.
   */
  embudo(count, rand) {
    const paths: Path[] = [];
    const vueltas = 7;
    const seg = 220;
    const yTop = 0.95;
    const yBot = -0.2;
    for (let i = 0; i < seg; i++) {
      const at = (t: number): Vec3 => {
        const r = 1.2 * Math.pow(1 - t, 1.6) + 0.1;
        const a = t * vueltas * Math.PI * 2;
        return [Math.cos(a) * r, yTop + (yBot - yTop) * t, Math.sin(a) * r];
      };
      paths.push(segment(at(i / seg), at((i + 1) / seg)));
    }
    // Salida: cubos pequeños en fila, cada vez más alejados.
    for (let k = 0; k < 4; k++) {
      paths.push(...boxEdges([0, -0.42 - k * 0.24, 0], 0.16, 0.16, 0.16));
    }
    return sample(paths, count, rand);
  },

  /**
   * Trabajo junto a la IA: un nudo de trébol de tres hebras paralelas. Una
   * sola pieza continua, sin principio ni fin, en la que no se distingue qué
   * hebra empezó el trazo.
   */
  nudo(count, rand) {
    const paths: Path[] = [];
    const seg = 260;
    for (const off of [-0.11, 0, 0.11]) {
      const at = (t: number): Vec3 => {
        const a = t * Math.PI * 2;
        const r = 0.62 + (0.3 + off) * Math.cos(3 * a);
        return [r * Math.cos(2 * a), (0.3 + off) * Math.sin(3 * a) * 1.4, r * Math.sin(2 * a)];
      };
      for (let i = 0; i < seg; i++) paths.push(segment(at(i / seg), at((i + 1) / seg)));
    }
    return sample(paths, count, rand);
  },
};

// Casa: añadida después del objeto para mantener los builders agrupados.
builders.casa = (count, rand) => {
  const w = 1.7; // frente
  const d = 1.2; // fondo
  const h = 0.95; // muros
  const roof = 0.62; // altura de la cumbrera sobre los muros
  const y0 = -0.75;
  const y1 = y0 + h;
  const x0 = -w / 2,
    x1 = w / 2,
    z0 = -d / 2,
    z1 = d / 2;
  const paths: Path[] = [
    // Cuerpo
    ...boxEdges([0, y0 + h / 2, 0], w, h, d),
    // Cubierta a dos aguas: cumbrera de lado a lado y cuatro faldones
    segment([x0, y1 + roof, 0], [x1, y1 + roof, 0]),
    segment([x0, y1, z1], [x0, y1 + roof, 0]),
    segment([x0, y1, z0], [x0, y1 + roof, 0]),
    segment([x1, y1, z1], [x1, y1 + roof, 0]),
    segment([x1, y1, z0], [x1, y1 + roof, 0]),
    // Puerta y dos ventanas en la fachada
    segment([-0.12, y0, z1], [-0.12, y0 + 0.55, z1]),
    segment([-0.12, y0 + 0.55, z1], [0.18, y0 + 0.55, z1]),
    segment([0.18, y0 + 0.55, z1], [0.18, y0, z1]),
    ...rect(-0.55, y0 + 0.55, z1, 0.32, 0.26),
    ...rect(0.55, y0 + 0.55, z1, 0.32, 0.26),
    // Lote: el terreno, más grande que la casa, como en un plano de implantación
    segment([-1.3, y0, -1.0], [1.3, y0, -1.0]),
    segment([1.3, y0, -1.0], [1.3, y0, 1.1]),
    segment([1.3, y0, 1.1], [-1.3, y0, 1.1]),
    segment([-1.3, y0, 1.1], [-1.3, y0, -1.0]),
  ];
  return sample(paths, count, rand);
};

export function buildShape(name: ShapeName, count: number, seed = 7): Float32Array {
  return builders[name](count, mulberry32(seed));
}
