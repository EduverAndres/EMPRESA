import { Resend } from "resend";
import { siteConfig } from "./site-config";

/**
 * Envío de correos compartido por el formulario y por el chat.
 *
 * Existe por un fallo real en producción: `CONTACT_FROM_EMAIL` tenía una
 * dirección de Gmail y Resend rechazaba todos los envíos ("The gmail.com
 * domain is not verified"). Resend solo envía desde dominios verificados en
 * la cuenta, y un proveedor público como Gmail nunca se puede verificar.
 *
 * Para que un remitente mal configurado no vuelva a dejar el sitio sin
 * correos:
 *  1. Si el remitente es de un proveedor público, se ignora y se usa el de
 *     pruebas de Resend.
 *  2. Si Resend rechaza el remitente por dominio sin verificar, se reintenta
 *     una vez con el de pruebas.
 * En los dos casos queda un aviso en los logs.
 */

export const REMITENTE_PRUEBAS = `${siteConfig.name} <onboarding@resend.dev>`;

/** Proveedores de correo público: sus dominios no se pueden verificar en Resend. */
const PROVEEDORES_PUBLICOS =
  /@(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|zoho)\.[a-z.]+>?$/i;

export function esProveedorPublico(direccion: string) {
  return PROVEEDORES_PUBLICOS.test(direccion.trim());
}

/** Remitente configurado, descartando los que Resend nunca aceptaría. */
export function remitente() {
  const configurado = process.env.CONTACT_FROM_EMAIL?.trim() ?? "";
  if (!configurado) return REMITENTE_PRUEBAS;
  if (esProveedorPublico(configurado)) {
    console.warn(
      `[correo] CONTACT_FROM_EMAIL ("${configurado}") es de un proveedor público y Resend no permite enviar desde él. Se usa ${REMITENTE_PRUEBAS}. Verifica un dominio propio en https://resend.com/domains.`
    );
    return REMITENTE_PRUEBAS;
  }
  return configurado;
}

export function destinatario() {
  return process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.email;
}

interface Envio {
  asunto: string;
  html: string;
  text: string;
  responderA?: string;
  /** Prefijo de los logs: `[contact]`, `[chat]`... */
  origen: string;
}

type Resultado = { ok: true; id?: string } | { ok: false; motivo: string };

export async function enviarCorreo({ asunto, html, text, responderA, origen }: Envio): Promise<Resultado> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error(`${origen} Falta RESEND_API_KEY en las variables de entorno. Revisa /api/health.`);
    return { ok: false, motivo: "sin_clave" };
  }

  const resend = new Resend(apiKey);
  const to = destinatario();

  const intentar = (from: string) =>
    resend.emails.send({
      from,
      to,
      subject: asunto,
      html,
      text,
      ...(responderA ? { replyTo: responderA } : {}),
    });

  let from = remitente();
  try {
    let { data, error } = await intentar(from);

    // Dominio del remitente sin verificar: se reintenta con el de pruebas.
    if (error && from !== REMITENTE_PRUEBAS && /not verified|verify a domain/i.test(error.message ?? "")) {
      console.warn(
        `${origen} Resend rechazó el remitente "${from}" (${error.message}). Se reintenta con ${REMITENTE_PRUEBAS}.`
      );
      from = REMITENTE_PRUEBAS;
      ({ data, error } = await intentar(from));
    }

    if (error) {
      // El mensaje de Resend suele decir exactamente qué falló.
      console.error(`${origen} Resend rechazó el envío:`, {
        name: error.name,
        message: error.message,
        from,
        to,
      });
      if (/testing emails|own email address/i.test(error.message ?? "")) {
        console.error(
          `${origen} Con el remitente de pruebas, Resend solo entrega al correo dueño de la cuenta. Ajusta CONTACT_TO_EMAIL a ese correo o verifica un dominio en https://resend.com/domains.`
        );
      }
      return { ok: false, motivo: error.message ?? "rechazado" };
    }

    console.info(`${origen} Correo enviado`, data?.id);
    return { ok: true, id: data?.id };
  } catch (err) {
    console.error(`${origen} Error inesperado enviando el correo:`, err);
    return { ok: false, motivo: "excepcion" };
  }
}
