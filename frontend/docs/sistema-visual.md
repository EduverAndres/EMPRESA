# Sistema visual de NEXUS

Rediseño de diciembre de 2026. Sustituye al plan de `ritmo-visual.md`, que quedó obsoleto.

## Intención

Minimalista, que transmita innovación y que **no parezca un diseño genérico hecho con IA**. Por eso se descartaron los recursos habituales de las webs tecnológicas: fondos navy con brillos, texto en degradado, etiquetas en mayúsculas sobre cada título, tarjetas idénticas con sombra y una palabra resaltada en el titular.

La identidad la ponen la **geometría** (retícula visible, marcas de registro, figuras de alambre punteado) y la **tipografía**, no el color.

## Tokens

Definidos en `src/app/globals.css`. Los colores van en un `@theme` normal, no `inline`: así las utilidades usan `var(--color-*)` y una sección puede invertir la paleta redefiniendo las variables.

| Token | Valor | Uso |
|---|---|---|
| `paper` | `#e7e9ec` | Fondo base: gris frío, no crema |
| `paper-raised` | `#f3f4f6` | Láminas levantadas (formulario, visores) |
| `fg` | `#0e0f12` | Tinta: texto y partículas |
| `fg-muted` | `#474c55` | Texto secundario |
| `fg-subtle` | `#5f656f` | Metadatos (contraste AA 4.8:1) |
| `signal` | `#2b3bef` | Único color: foco, estado activo y ~4 % de las partículas |
| `line` / `line-strong` | tinta al 12 % / 28 % | Retícula y divisiones |

**Ámbitos:** `invertido` (tinta de fondo, papel de texto) se usa en la sección de productos y en el pie. `claro` devuelve la paleta clara dentro de una zona invertida, por ejemplo la pantalla del teléfono de Cerquita.

**Tipografía:** Funnel Display para los titulares y Funnel Sans para el texto. Es una sola superfamilia, así que el contraste lo hacen el tamaño y el peso. Los titulares van en peso 400. La escala va de `kicker` (13 px) a `display` (hasta 120 px).

## Retícula

Un contenedor (`contenedor`) de 76rem con 12 columnas. `SiteBackground` dibuja las líneas de las columnas 0, 3, 6, 9 y 12. Los encabezados de sección colocan su nombre en las columnas 1–3 y el título a partir de la 4, alineado con la línea del fondo.

## 3D: un solo motor de partículas

`src/components/ParticleField.tsx` es WebGL escrito a mano, sin librerías. Cada partícula guarda su posición en la figura de origen y en la de destino, y el shader las interpola. Por eso el coste por frame es casi el mismo con 600 puntos que con 3.000.

Las figuras están en `src/lib/particles/shapes.ts`: `caos`, `red`, `esfera`, `bloques`, `columnas`, `cilindros`, `plano`, `telefono`, `toro`, `anillos` y `casa`. Cada servicio tiene la suya (`shapeByIcon` en `src/lib/services.ts`).

| Modo | Dónde | Comportamiento |
|---|---|---|
| `scroll` | Hero | Pasa del caos a la retícula según el recorrido; publica `--p` para que el texto lo use en CSS |
| `reveal` | Disciplinas, Finca y Raíz, páginas de servicio, Nosotros | Se ordena una vez al entrar en pantalla |
| `controlled` | Catálogo de servicios | El padre cambia `to` y la figura se transforma desde donde esté |

El bucle solo corre con el lienzo visible y la pestaña activa. Con `prefers-reduced-motion` se pinta la figura final sin animar. El color de las partículas se lee del lienzo, así que funciona dentro de las secciones invertidas.

## Figuras de IA

La IA nunca se dibuja como red neuronal (nodos unidos por líneas). Cada figura representa una función:

- `nudo`: trabajo junto a la IA, como un nudo de trébol de tres hebras en una sola pieza.
- `ondas`: asistentes, como ondas de voz.
- `capas`: lectura de documentos, como hojas apiladas cuya última hoja ya es una tabla.
- `prisma`: respuestas desde la información propia; un haz de preguntas entra y sale abierto.
- `tendencia`: predicción, con una serie en cinta y un abanico punteado de escenarios.
- `embudo`: automatización; un remolino que recibe tareas y las entrega en fila.

Las figuras que se leen de frente (`prisma`, `tendencia`) usan `swing` (balanceo) en lugar de giro completo, para no quedar nunca de canto.

## Calidad del lienzo

- Supermuestreo: el lienzo se dibuja como mínimo a 1,5x y como máximo a 2,5x.
- Hay un 35 % más de partículas en escritorio.
- Los puntos tienen el borde antialiasado a un píxel exacto.
- Desenfoque de cámara según la profundidad.
- Los puntos de señal brillan y titilan.
- Las figuras respiran con una onda lenta.
- Las partículas se apartan del cursor y se tiñen de señal.
- El scroll, el cursor y la inclinación se amortiguan de forma independiente de los FPS.
- El avance del hero (`--p`) también se suaviza.

## Movimiento

- **Un momento orquestado:** la entrada del hero (las líneas suben de una ranura y las partículas nacen de un punto) y su recorrido de scroll.
- **Revelado:** los bloques entran con una leve inclinación en perspectiva (`[data-reveal]`). Los títulos salen de una ranura (`.ranura`) y los glifos SVG se dibujan (`.trazo`).
- **Scroll:** la línea del proceso avanza con una línea de tiempo con nombre (`--proceso`). Donde el navegador no la soporta, aparece completa.
- **Respuesta a la acción:** cortina de color en los botones (`btn`), subrayado trazado en los enlaces (`enlace`) y el teléfono de Cerquita que gira hacia el cursor.

Todo respeta `prefers-reduced-motion`.

## Ritmo de la home

`Hero` (con recorrido) → `ParaQuien` (tres perfiles) → `Pillars` → `Services` → `IATrabajo` (en tinta) → `IAParaTi` (visor interactivo) → `Producto` (en tinta) → `Diferencia` (tabla) → `Process` (rail a sangre) → `TechStack` (matriz de capacidades) → `Nosotros` (fundador, misión y visión) → `Condiciones` (lámina) → `Preguntas` (acordeón) → `CTA` (con los pasos tras escribir) → `Footer` (en tinta).

Cada bloque de confianza usa un recurso distinto para que la página no repita la misma rejilla de celdas: tabla con una línea de señal que se traza (`.linea-y`), lámina con marcas de registro (solo para zonas de acuerdo: condiciones y formulario) y `<details>` nativo que se despliega con `::details-content`.

Los textos de misión, visión, principios y preguntas viven en `src/lib/nosotros.ts` y `src/lib/preguntas.ts`. Las condiciones publicadas (primera reunión gratis de 15 a 30 minutos, precio por cotización, código y soporte definidos en cada contrato) son las únicas confirmadas por el fundador; el asistente usa las mismas en `src/lib/chat-context.ts`.

## Reglas de contenido

El copy se rige por `.claude/skills/nexus-marca/SKILL.md`. En particular, de Cerquita y Finca y Raíz solo se describen funciones: no se copian sus cifras ni sus testimonios, porque desde aquí no se pueden verificar.

No se publica una lista cerrada de tecnologías: `TechStack` describe capacidades por área y el stack lo elige cada proyecto.
