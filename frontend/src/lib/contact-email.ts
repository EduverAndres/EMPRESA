import { siteConfig } from "./site-config";

export interface ContactSubmission {
  name: string;
  email: string;
  phone: string;
  message: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Correo que recibe el equipo con cada contacto del formulario.
 *
 * Se mantiene sobre fondo claro y con estilos en línea a propósito: los
 * clientes de correo no aplican hojas de estilo externas y muchos ignoran las
 * variantes oscuras, así que un diseño claro es el que se ve igual en todos.
 * Sigue el sistema del sitio: papel frío, cabecera en tinta y el azul cobalto
 * solo en los enlaces y el botón de respuesta.
 */
export function renderContactEmail({ name, email, phone, message }: ContactSubmission) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
  // Solo dígitos y el signo inicial: es lo que aceptan los enlaces tel: y wa.me.
  const waPhone = phone.replace(/[^\d]/g, "");

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding: 11px 0; border-bottom: 1px solid #e2e4e8; color: #5f656f; font-size: 13px; width: 108px; vertical-align: top;">${label}</td>
      <td style="padding: 11px 0; border-bottom: 1px solid #e2e4e8; color: #0e0f12; font-size: 14px; font-weight: 600;">${value}</td>
    </tr>`;

  const html = `
    <div style="font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #e7e9ec; padding: 32px 16px;">
      <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 4px; overflow: hidden; border: 1px solid #d4d7dc;">

        <div style="background: #0e0f12; padding: 22px 28px;">
          <p style="margin: 0; color: #ffffff; font-size: 13px; letter-spacing: 0.24em; font-weight: 600;">
            ${siteConfig.name}
          </p>
          <p style="margin: 6px 0 0; color: #a9aeb7; font-size: 15px;">
            Nuevo mensaje de contacto
          </p>
        </div>

        <div style="padding: 28px;">
          <p style="margin: 0 0 22px; color: #474c55; font-size: 14px; line-height: 1.6;">
            Alguien dejó sus datos en el sitio web. Puedes responder directamente
            a este correo: la respuesta le llega al remitente.
          </p>

          <table style="width: 100%; border-collapse: collapse;">
            ${row("Nombre", safeName)}
            ${row("Correo", `<a href="mailto:${safeEmail}" style="color: #2b3bef; text-decoration: none;">${safeEmail}</a>`)}
            ${row("Teléfono", `<a href="tel:${safePhone}" style="color: #2b3bef; text-decoration: none;">${safePhone}</a>`)}
          </table>

          <p style="margin: 22px 0 8px; color: #5f656f; font-size: 13px;">Mensaje</p>
          <div style="background: #f3f4f6; border: 1px solid #e2e4e8; border-left: 3px solid #2b3bef; border-radius: 4px; padding: 14px 16px; color: #0e0f12; font-size: 14px; line-height: 1.65;">
            ${safeMessage || "<em style='color:#80868f'>(sin mensaje)</em>"}
          </div>

          <div style="margin-top: 26px;">
            <a href="mailto:${safeEmail}" style="display: inline-block; background: #0e0f12; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 22px; border-radius: 4px;">
              Responder por correo
            </a>
            ${
              waPhone
                ? `<a href="https://wa.me/${waPhone}" style="display: inline-block; margin-left: 8px; color: #2b3bef; font-size: 14px; font-weight: 600; text-decoration: none; padding: 11px 18px; border: 1px solid #c4c8ce; border-radius: 4px;">Abrir WhatsApp</a>`
                : ""
            }
          </div>
        </div>

        <div style="background: #f3f4f6; border-top: 1px solid #e2e4e8; padding: 16px 28px;">
          <p style="margin: 0; color: #80868f; font-size: 12px;">
            Enviado desde el formulario de contacto de ${siteConfig.name}.
          </p>
        </div>
      </div>
    </div>
  `;

  const text = `Nuevo mensaje de contacto: ${siteConfig.name}

Nombre: ${name}
Correo: ${email}
Teléfono: ${phone}

Mensaje:
${message || "(sin mensaje)"}
`;

  return { html, text };
}
