import { siteConfig } from "./site-config";

export interface TurnoConversacion {
  role: "user" | "model";
  text: string;
}

export interface ContactSubmission {
  name: string;
  /** Vacío si el visitante no lo dio (pasa en el chat). */
  email: string;
  /** Vacío si el visitante no lo dio (pasa en el chat). */
  phone: string;
  message: string;
  /** Por dónde llegó el contacto. */
  origen?: "formulario" | "chat";
  /** Conversación completa, cuando el contacto llega por el asistente. */
  conversacion?: TurnoConversacion[];
}

/* -------------------------------------------------------------------------
   Paleta. Colores sólidos en hexadecimal (nada de rgba): Outlook de
   escritorio no entiende transparencias.
   ------------------------------------------------------------------------- */
const TINTA = "#0e0f12";
const TINTA_2 = "#17191e";
const TINTA_3 = "#23262d";
const PAPEL = "#e7e9ec";
const PAPEL_ALTO = "#f6f7f8";
const BLANCO = "#ffffff";
const LINEA = "#dcdfe3";
const TEXTO = "#0e0f12";
const TEXTO_2 = "#474c55";
const TEXTO_3 = "#7a808a";
const SENAL = "#2b3bef";
const SENAL_CLARA = "#8f9bff";
const WHATSAPP = "#128c4b";

const FUENTE_DISPLAY =
  "'Funnel Display', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const FUENTE = "'Funnel Sans', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Mezcla blanco sobre la tinta con la opacidad dada, como color sólido. */
function blancoSobreTinta(alfa: number) {
  const base = [0x0e, 0x0f, 0x12];
  return (
    "#" +
    base
      .map((c) => Math.round(c + (255 - c) * alfa).toString(16).padStart(2, "0"))
      .join("")
  );
}

/** Generador determinista: la franja sale igual en todos los correos. */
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

/**
 * Franja de puntos de la cabecera, hecha con celdas de tabla (sin imágenes,
 * para que se vea igual en Gmail, Outlook y Apple Mail). Cuenta lo mismo que
 * el hero del sitio: a la izquierda, puntos sueltos; a la derecha, la
 * retícula ya ordenada. Algunos puntos van en azul de señal.
 */
function franjaDePuntos() {
  const cols = 34;
  const filas = 7;
  const rand = mulberry32(11);
  let html = "";
  for (let f = 0; f < filas; f++) {
    html += "<tr>";
    for (let c = 0; c < cols; c++) {
      const orden = c / (cols - 1);
      const enReticula = f % 2 === 0 && c % 2 === 0;
      let encendido: boolean;
      let tam: number;
      let alfa: number;
      if (rand() < orden * 1.25 - 0.15) {
        // Zona ordenada: solo la retícula, puntos iguales y firmes.
        encendido = enReticula;
        tam = 4;
        alfa = 0.35 + orden * 0.5;
      } else {
        // Zona suelta: puntos al azar, de tamaños y brillos distintos.
        encendido = rand() < 0.42;
        tam = 2 + Math.floor(rand() * 4);
        alfa = 0.12 + rand() * 0.55;
      }
      const azul = encendido && rand() < 0.07;
      const color = azul ? SENAL_CLARA : blancoSobreTinta(alfa);
      html += `<td width="17" height="15" align="center" valign="middle" style="padding:0;line-height:0;font-size:0;">${
        encendido
          ? `<div style="width:${tam}px;height:${tam}px;border-radius:50%;background-color:${color};margin:0 auto;font-size:0;line-height:0;">&nbsp;</div>`
          : "&nbsp;"
      }</td>`;
    }
    html += "</tr>";
  }
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="border-collapse:collapse;margin:0 auto;">${html}</table>`;
}

/** Marca de NEXUS: cuatro nodos en X con el central en azul, en celdas. */
function marca() {
  const patron = ["10001", "01010", "00200", "01010", "10001"];
  const filas = patron
    .map(
      (fila) =>
        `<tr>${[...fila]
          .map((v) => {
            const color = v === "2" ? SENAL_CLARA : v === "1" ? BLANCO : TINTA;
            return `<td width="5" height="5" style="width:5px;height:5px;padding:0;font-size:0;line-height:0;background-color:${color};">&nbsp;</td>`;
          })
          .join("")}</tr>`
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${filas}</table>`;
}

/**
 * Número para wa.me: solo dígitos y con indicativo. Un celular colombiano de
 * 10 dígitos que empieza por 3 recibe el 57 delante.
 */
function numeroWhatsApp(telefono: string) {
  const d = telefono.replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("3")) return `57${d}`;
  return d;
}

/** Botón «a prueba de balas»: celda con fondo, se ve también en Outlook. */
function boton(href: string, texto: string, fondo: string, colorTexto = BLANCO, borde = fondo) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:separate;">
    <tr><td align="center" bgcolor="${fondo}" style="background-color:${fondo};border:1px solid ${borde};border-radius:6px;">
      <a href="${href}" target="_blank" style="display:block;padding:15px 10px;font-family:${FUENTE};font-size:15px;font-weight:700;color:${colorTexto};text-decoration:none;letter-spacing:0.01em;">${texto}</a>
    </td></tr></table>`;
}

/** Fecha en hora de Colombia, que es donde trabaja el equipo. */
function fechaColombia() {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

/**
 * Correo que recibe el equipo con cada contacto nuevo, del formulario o del
 * asistente.
 *
 * Está pensado para actuar en segundos: el nombre en grande, tres botones
 * (WhatsApp con un mensaje ya escrito, llamar, responder por correo), el
 * mensaje o la conversación y los siguientes pasos del proceso.
 *
 * Todo con tablas y estilos en línea: es lo único que respetan a la vez
 * Gmail, Outlook y Apple Mail. La fuente Funnel carga donde el cliente lo
 * permite (Apple Mail, iOS) y en el resto cae a Helvetica o Arial.
 */
export function renderContactEmail({
  name,
  email,
  phone,
  message,
  origen = "formulario",
  conversacion,
}: ContactSubmission) {
  const nombre = escapeHtml(name || "Visitante");
  const primerNombre = escapeHtml((name || "").trim().split(/\s+/)[0] || "");
  const correo = escapeHtml(email);
  const telefono = escapeHtml(phone);
  const wa = phone ? numeroWhatsApp(phone) : "";
  const telLink = phone.replace(/[^\d+]/g, "");
  const fecha = fechaColombia();
  const desdeChat = origen === "chat";

  const saludoWa = encodeURIComponent(
    `Hola${primerNombre ? ` ${name.trim().split(/\s+/)[0]}` : ""}, te escribo de ${siteConfig.name} por el mensaje que nos dejaste en la página. ¿Tienes un momento para hablar de tu proyecto?`
  );
  const asuntoRespuesta = encodeURIComponent(`${siteConfig.name}: sobre tu proyecto`);

  // Texto que se ve en la bandeja de entrada antes de abrir el correo.
  const vistaPrevia = [
    desdeChat ? "Llegó por el chat con IA." : "Llegó por el formulario.",
    phone ? `Teléfono: ${phone}.` : "",
    email ? `Correo: ${email}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  // --- Botones de acción ---------------------------------------------------
  const acciones: string[] = [];
  if (wa) acciones.push(boton(`https://wa.me/${wa}?text=${saludoWa}`, "Abrir WhatsApp", WHATSAPP));
  if (telLink) acciones.push(boton(`tel:${telLink}`, "Llamar ahora", TINTA_3, BLANCO, "#3d414a"));
  if (email)
    acciones.push(
      boton(`mailto:${correo}?subject=${asuntoRespuesta}`, "Responder por correo", BLANCO, TINTA, "#c9cdd3")
    );
  const celdasAcciones = acciones
    .map(
      (b, i) =>
        `<td class="accion" valign="top" width="${Math.floor(100 / acciones.length)}%" style="padding:0 ${
          i < acciones.length - 1 ? 8 : 0
        }px 0 0;">${b}</td>`
    )
    .join("");

  // --- Datos -----------------------------------------------------------------
  const dato = (etiqueta: string, valor: string, enlace?: string, tam = 20) => `
    <td class="dato" valign="top" width="50%" style="padding:18px 20px;border-top:1px solid ${LINEA};">
      <p style="margin:0;font-family:${FUENTE};font-size:12px;color:${TEXTO_3};">${etiqueta}</p>
      <p style="margin:6px 0 0;font-family:${FUENTE_DISPLAY};font-size:${tam}px;line-height:1.25;color:${TEXTO};word-break:break-word;">
        ${
          valor
            ? enlace
              ? `<a href="${enlace}" style="color:${TEXTO};text-decoration:none;">${valor}</a>`
              : valor
            : `<span style="color:${TEXTO_3};font-size:15px;">No lo dejó</span>`
        }
      </p>
    </td>`;

  // --- Mensaje o conversación -----------------------------------------------
  let cuerpo: string;
  if (desdeChat && conversacion?.length) {
    const burbujas = conversacion
      .map((t, i) => {
        const esVisitante = t.role === "user";
        const esUltimo = i === conversacion.length - 1 && esVisitante;
        const texto = escapeHtml(t.text).replace(/\n/g, "<br />");
        return `<tr><td align="${esVisitante ? "left" : "right"}" style="padding:0 0 10px;">
          <p style="margin:0 0 4px;font-family:${FUENTE};font-size:11px;color:${TEXTO_3};text-align:${esVisitante ? "left" : "right"};">${
            esVisitante ? nombre : "Asistente de " + siteConfig.name
          }</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;max-width:86%;" align="${esVisitante ? "left" : "right"}">
            <tr><td style="padding:12px 15px;border-radius:${esVisitante ? "4px 14px 14px 14px" : "14px 4px 14px 14px"};background-color:${
              esUltimo ? SENAL : esVisitante ? BLANCO : TINTA
            };${esVisitante && !esUltimo ? `border:1px solid ${LINEA};` : ""}font-family:${FUENTE};font-size:14px;line-height:1.55;color:${
              esVisitante && !esUltimo ? TEXTO : BLANCO
            };">${texto}</td></tr>
          </table>
        </td></tr>`;
      })
      .join("");
    cuerpo = `
      <p style="margin:0 0 14px;font-family:${FUENTE};font-size:12px;color:${TEXTO_3};">La conversación completa <span style="color:${SENAL};">(en azul, el mensaje donde dejó sus datos)</span></p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;background-color:${PAPEL_ALTO};border-radius:8px;">
        <tr><td style="padding:18px 16px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">${burbujas}</table>
        </td></tr>
      </table>`;
  } else {
    const texto = message.trim()
      ? escapeHtml(message).replace(/\n/g, "<br />")
      : `<span style="color:${TEXTO_3};">No escribió un mensaje: solo dejó sus datos.</span>`;
    cuerpo = `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">
        <tr>
          <td width="46" valign="top" style="font-family:${FUENTE_DISPLAY};font-size:72px;line-height:0.9;color:${SENAL};padding:0;">&ldquo;</td>
          <td valign="top" style="padding:6px 0 0;font-family:${FUENTE_DISPLAY};font-size:19px;line-height:1.55;color:${TEXTO};">${texto}</td>
        </tr>
      </table>`;
  }

  // --- Siguientes pasos (el proceso real del estudio) ------------------------
  const pasos = [
    ["Contáctalo", desdeChat ? "Ya espera la llamada: el asistente se la ofreció." : "Por el medio que dejó, con el botón de arriba."],
    ["Agenda la reunión", "Sin costo, de 15 a 30 minutos, para entender su caso."],
    ["Envía la propuesta", "Alcance y valor por escrito, hecha para su proyecto."],
  ]
    .map(
      ([titulo, detalle], i) => `
      <td class="paso" valign="top" width="33%" style="padding:0 ${i < 2 ? 14 : 0}px 0 0;">
        <p style="margin:0;font-family:${FUENTE_DISPLAY};font-size:30px;line-height:1;color:${SENAL};">${i + 1}</p>
        <p style="margin:10px 0 0;font-family:${FUENTE};font-size:14px;font-weight:700;color:${TEXTO};">${titulo}</p>
        <p style="margin:4px 0 0;font-family:${FUENTE};font-size:13px;line-height:1.45;color:${TEXTO_2};">${detalle}</p>
      </td>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light only" />
<meta name="supported-color-schemes" content="light only" />
<title>Nuevo contacto: ${nombre}</title>
<link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;600&family=Funnel+Sans:wght@400;700&display=swap" rel="stylesheet" />
<style>
  body { margin:0; padding:0; background-color:${PAPEL}; }
  a { color:${SENAL}; }
  @media (max-width: 620px) {
    .contenedor { width:100% !important; }
    .pad { padding-left:22px !important; padding-right:22px !important; }
    .titular { font-size:38px !important; }
    .accion, .dato, .paso { display:block !important; width:100% !important; padding:0 0 10px 0 !important; }
    .dato { padding:16px 20px !important; }
    .paso { padding-bottom:18px !important; }
    .franja { display:none !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${PAPEL};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAPEL};font-size:1px;line-height:1px;">${escapeHtml(vistaPrevia)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPEL}" style="background-color:${PAPEL};border-collapse:collapse;">
<tr><td align="center" style="padding:28px 12px 40px;">

  <table role="presentation" class="contenedor" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;border-collapse:separate;border-radius:14px;overflow:hidden;background-color:${BLANCO};box-shadow:0 30px 60px -30px #9aa0a8;">

    <!-- Cabecera en tinta -->
    <tr><td bgcolor="${TINTA}" style="background-color:${TINTA};padding:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <tr>
          <td class="pad" style="padding:26px 34px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>
              <td valign="middle" style="padding:0 12px 0 0;">${marca()}</td>
              <td valign="middle" style="font-family:${FUENTE};font-size:13px;font-weight:700;letter-spacing:0.28em;color:${BLANCO};">${siteConfig.name}</td>
            </tr></table>
          </td>
          <td class="pad" align="right" style="padding:26px 34px 0;font-family:${FUENTE};font-size:12px;color:${blancoSobreTinta(0.55)};">${fecha}</td>
        </tr>
        <tr><td colspan="2" class="franja" style="padding:30px 0 6px;">${franjaDePuntos()}</td></tr>
        <tr><td colspan="2" class="pad" style="padding:26px 34px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr>
            <td style="background-color:${desdeChat ? SENAL : TINTA_3};border-radius:999px;padding:6px 13px;font-family:${FUENTE};font-size:12px;font-weight:700;color:${BLANCO};">
              <span style="color:${desdeChat ? BLANCO : SENAL_CLARA};">&#9679;</span>&nbsp; ${desdeChat ? "Llegó por el chat con IA" : "Llegó por el formulario web"}
            </td>
          </tr></table>
        </td></tr>
        <tr><td colspan="2" class="pad" style="padding:18px 34px 8px;">
          <p style="margin:0;font-family:${FUENTE};font-size:16px;color:${blancoSobreTinta(0.62)};">Nuevo contacto</p>
          <h1 class="titular" style="margin:6px 0 0;font-family:${FUENTE_DISPLAY};font-weight:400;font-size:50px;line-height:1.02;letter-spacing:-0.02em;color:${BLANCO};">${nombre}</h1>
        </td></tr>
        <tr><td colspan="2" class="pad" style="padding:22px 34px 34px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>${celdasAcciones}</tr></table>
        </td></tr>
        <tr><td colspan="2" height="4" style="height:4px;line-height:4px;font-size:0;background-color:${SENAL};">&nbsp;</td></tr>
      </table>
    </td></tr>

    <!-- Datos de contacto -->
    <tr><td style="padding:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>
        ${dato("Teléfono / WhatsApp", telefono, telLink ? `tel:${telLink}` : undefined)}
        ${dato("Correo", correo, email ? `mailto:${correo}` : undefined, email.length > 24 ? 16 : 20)}
      </tr></table>
    </td></tr>

    <!-- Mensaje o conversación -->
    <tr><td class="pad" style="padding:30px 34px 8px;border-top:1px solid ${LINEA};">
      <p style="margin:0 0 16px;font-family:${FUENTE};font-size:12px;color:${TEXTO_3};">${desdeChat ? "Qué conversó con el asistente" : "Lo que nos escribió"}</p>
      ${cuerpo}
    </td></tr>

    <!-- Siguientes pasos -->
    <tr><td class="pad" style="padding:30px 34px 34px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border-top:1px solid ${LINEA};">
        <tr><td style="padding:24px 0 18px;font-family:${FUENTE};font-size:12px;color:${TEXTO_3};">Siguientes pasos</td></tr>
        <tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>${pasos}</tr></table></td></tr>
      </table>
    </td></tr>

    <!-- Pie -->
    <tr><td bgcolor="${TINTA_2}" style="background-color:${TINTA_2};padding:26px 34px 6px;" class="pad">
      <p style="margin:0;font-family:${FUENTE};font-size:12px;line-height:1.6;color:${blancoSobreTinta(0.5)};">
        Aviso automático del sitio de ${siteConfig.name}. ${email ? "Si respondes a este correo, la respuesta le llega directamente a " + nombre + "." : "Esta persona no dejó correo: contáctala por teléfono o WhatsApp."}
      </p>
      <p style="margin:14px 0 0;font-family:${FUENTE_DISPLAY};font-size:64px;line-height:0.85;letter-spacing:-0.03em;color:${TINTA_3};">${siteConfig.name}</p>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

  const lineasConversacion = conversacion?.length
    ? "\n\nConversación:\n\n" +
      conversacion
        .map((t) => `${t.role === "user" ? name || "Visitante" : "Asistente"}: ${t.text}`)
        .join("\n\n")
    : "";

  const text = `${siteConfig.name}: nuevo contacto (${desdeChat ? "chat con IA" : "formulario web"})
${fecha}

Nombre: ${name || "Visitante"}
Teléfono: ${phone || "No lo dejó"}
Correo: ${email || "No lo dejó"}
${wa ? `WhatsApp: https://wa.me/${wa}\n` : ""}${
    desdeChat ? lineasConversacion : `\nMensaje:\n${message.trim() || "(sin mensaje)"}`
  }

Siguientes pasos: contactarlo, agendar la reunión sin costo (15 a 30 min) y enviar la propuesta.
`;

  return { html, text };
}
