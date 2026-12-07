import { NextResponse } from "next/server";
import { renderContactEmail } from "@/lib/contact-email";
import { enviarCorreo } from "@/lib/correo";
import { rateLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site-config";

// Resend necesita el runtime de Node.js (no Edge).
export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LEN = { name: 120, email: 200, phone: 40, message: 4000 };

/** Recorta y normaliza un campo del formulario. */
function field(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  const limit = rateLimit(request, { key: "contact", max: 5, windowMs: 300_000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Ya recibimos varios mensajes tuyos. Espera unos minutos antes de enviar otro." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const name = field(body.name, MAX_LEN.name);
  const email = field(body.email, MAX_LEN.email);
  const phone = field(body.phone, MAX_LEN.phone);
  const message = field(body.message, MAX_LEN.message);
  // Trampa para bots: una persona nunca ve este campo oculto.
  const honeypot = field(body.nx_verif, 100);

  // Se responde "ok" a propósito: si el bot recibiera un error, reintentaría.
  // Se deja rastro en los logs para que un descarte nunca pase inadvertido.
  if (honeypot) {
    console.warn(`[contact] Descartado por la trampa antispam (de "${name}" <${email}>).`);
    return NextResponse.json({ ok: true });
  }

  if (!name || !email || !phone) {
    return NextResponse.json(
      { error: "Nombre, correo y teléfono son obligatorios." },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "El correo no es válido." }, { status: 400 });
  }

  const { html, text } = renderContactEmail({ name, email, phone, message, origen: "formulario" });

  // El remitente, los reintentos y los logs viven en `lib/correo.ts`.
  const envio = await enviarCorreo({
    asunto: `Nuevo contacto de ${name}`,
    html,
    text,
    // Responder al correo recibido escribe directamente al visitante.
    responderA: email,
    origen: "[contact]",
  });

  if (!envio.ok) {
    return NextResponse.json(
      {
        error: `No pudimos enviar el mensaje. Escríbenos por WhatsApp al ${siteConfig.whatsapp.display} y te atendemos enseguida.`,
      },
      { status: envio.motivo === "sin_clave" ? 503 : 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
