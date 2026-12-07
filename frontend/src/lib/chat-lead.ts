import { Resend } from "resend";
import { renderContactEmail } from "./contact-email";
import { siteConfig } from "./site-config";

/**
 * Oportunidades que llegan por el chat.
 *
 * El asistente ofrece una llamada cuando entiende la necesidad del visitante.
 * Si el visitante responde con su teléfono o su correo, ese dato tiene que
 * llegarle al equipo: prometer una llamada que nadie recibe es peor que no
 * ofrecerla. Este módulo detecta el dato en el último mensaje del visitante y
 * envía la conversación completa por correo, con el mismo formato que el
 * formulario de contacto.
 *
 * Solo se mira el último mensaje: el widget reenvía todo el historial en cada
 * turno, y mirar todo dispararía un correo por cada pregunta posterior.
 */

export interface TurnoChat {
  role: "user" | "model";
  text: string;
}

// Teléfono: 7 a 15 dígitos, con espacios, guiones, puntos o paréntesis entre
// medias y un "+" opcional delante. Cubre "3001234567", "+57 300 123 4567" y
// "(605) 123-4567" sin confundir años o cantidades sueltas cortas.
const TELEFONO_RE = /(?:\+?\d[\d\s().-]{5,18}\d)/;
const CORREO_RE = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/i;

export function extraerContacto(texto: string) {
  const correo = texto.match(CORREO_RE)?.[0] ?? "";
  const candidato = texto.match(TELEFONO_RE)?.[0] ?? "";
  const digitos = candidato.replace(/\D/g, "");
  const telefono = digitos.length >= 7 && digitos.length <= 15 ? candidato.trim() : "";
  if (!correo && !telefono) return null;
  return { correo, telefono };
}

/** Busca un nombre que el visitante haya dado ("me llamo Ana", "soy Ana"). */
function extraerNombre(turnos: TurnoChat[]) {
  for (const t of [...turnos].reverse()) {
    if (t.role !== "user") continue;
    const m = t.text.match(
      /\b(?:me llamo|mi nombre es|soy)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)?)/
    );
    if (m) return m[1];
  }
  return "";
}

export async function enviarOportunidad(turnos: TurnoChat[]) {
  const ultimo = [...turnos].reverse().find((t) => t.role === "user");
  if (!ultimo) return;
  const contacto = extraerContacto(ultimo.text);
  if (!contacto) return;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[chat] Un visitante dejó sus datos pero falta RESEND_API_KEY: no se pudo avisar al equipo.");
    return;
  }

  const nombre = extraerNombre(turnos) || "Visitante del chat";
  const transcripcion = turnos
    .map((t) => `${t.role === "user" ? "Visitante" : "Asistente"}: ${t.text}`)
    .join("\n\n");

  const { html, text } = renderContactEmail({
    name: nombre,
    email: contacto.correo || "(no lo dio)",
    phone: contacto.telefono || "(no lo dio)",
    message: `Llegó por el asistente del sitio. Conversación completa:\n\n${transcripcion}`,
  });

  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || `${siteConfig.name} <onboarding@resend.dev>`;
  const to = process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.email;

  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from,
      to,
      ...(contacto.correo ? { replyTo: contacto.correo } : {}),
      subject: `Oportunidad desde el chat: ${nombre}`,
      html,
      text,
    });
    if (error) {
      console.error("[chat] Resend rechazó el aviso de oportunidad:", {
        name: error.name,
        message: error.message,
        from,
        to,
      });
    } else {
      // Deja rastro en los logs de Vercel: así se puede confirmar que el aviso
      // salió, y buscarlo por id en el panel de Resend.
      console.info("[chat] Oportunidad enviada al equipo", data?.id);
    }
  } catch (err) {
    console.error("[chat] No se pudo enviar el aviso de oportunidad:", err);
  }
}
