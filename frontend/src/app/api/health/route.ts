import { NextResponse } from "next/server";
import { Resend } from "resend";
import { rateLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site-config";
import { REMITENTE_PRUEBAS, esProveedorPublico } from "@/lib/correo";

export const runtime = "nodejs";
// Siempre en vivo: si se cacheara, seguiría informando del estado que había en
// el momento del build en vez del de la configuración actual.
export const dynamic = "force-dynamic";

/**
 * Diagnóstico de configuración.
 *
 * Cuando el chat o el formulario fallan en producción, casi siempre es porque
 * falta una variable de entorno en Vercel o quedó cargada en el Environment
 * equivocado. Abrir `/api/health` responde eso al instante, sin tener que
 * bucear en los logs de runtime.
 *
 * Solo devuelve booleanos y estados: nunca el valor de una clave.
 *
 * La clave de Resend no solo se mira: se prueba contra la API de Resend
 * (listar dominios, que no envía nada ni consume cuota de correos). Así se
 * distingue una clave que falta de una inválida, y se ve si el dominio del
 * remitente está verificado.
 */

/** Dominio de una dirección tipo `Nombre <correo@dominio.com>`. */
function dominioDe(direccion: string) {
  return direccion.match(/@([^>\s]+)/)?.[1]?.toLowerCase() ?? "";
}

async function probarResend(clave: string, remitente: string) {
  try {
    const { data, error } = await Promise.race([
      new Resend(clave).domains.list(),
      new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), 6000)),
    ]);
    if (error) {
      // Una clave de «solo envío» es válida pero no puede listar dominios.
      if (error.name === "restricted_api_key") {
        return { claveValida: true, alcance: "solo envío", dominios: null };
      }
      if (error.name === "invalid_api_key" || error.name === "missing_api_key") {
        return { claveValida: false, alcance: null, dominios: null };
      }
      return { claveValida: null, alcance: null, dominios: null, aviso: error.message };
    }
    const dominios = (data?.data ?? []).map((d) => ({ nombre: d.name, estado: d.status }));
    const delRemitente = dominios.find((d) => d.nombre.toLowerCase() === dominioDe(remitente));
    return { claveValida: true, alcance: "completo", dominios, delRemitente };
  } catch (err) {
    return {
      claveValida: null,
      alcance: null,
      dominios: null,
      aviso: `No se pudo consultar Resend: ${err instanceof Error ? err.message : err}`,
    };
  }
}

export async function GET(request: Request) {
  // Cada consulta llama a Resend: se limita para que no se pueda abusar.
  const limit = rateLimit(request, { key: "health", max: 10, windowMs: 60_000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Demasiadas consultas. Espera un momento." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const nvidia = process.env.NVIDIA_API_KEY?.trim() ?? "";
  const resend = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.CONTACT_FROM_EMAIL?.trim() ?? "";
  const to = process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.email;

  // Un remitente de Gmail, Hotmail, etc. se descarta en `lib/correo.ts`: Resend
  // nunca permite enviar desde esos dominios.
  const remitentePublico = !!from && esProveedorPublico(from);
  const usandoRemitenteDePruebas =
    !from || remitentePublico || from.includes("onboarding@resend.dev");

  const problemas: string[] = [];

  if (remitentePublico) {
    problemas.push(
      `CONTACT_FROM_EMAIL es "${from}", de un proveedor público. Resend no permite enviar desde ahí, así que se ignora y se usa ${REMITENTE_PRUEBAS}. Quita esa variable o usa una dirección de un dominio propio verificado en https://resend.com/domains.`
    );
  }

  if (!nvidia) {
    problemas.push(
      "Falta NVIDIA_API_KEY: el asistente de IA responderá con un error. Créala en https://build.nvidia.com y cárgala en Vercel."
    );
  }

  const remitente = usandoRemitenteDePruebas ? REMITENTE_PRUEBAS : from;
  const prueba = resend ? await probarResend(resend, remitente) : null;

  if (!resend) {
    problemas.push(
      "Falta RESEND_API_KEY: el formulario de contacto no podrá enviar correos. Créala en https://resend.com/api-keys y cárgala en Vercel."
    );
  } else if (prueba?.claveValida === false) {
    problemas.push(
      "La RESEND_API_KEY no es válida (Resend la rechazó). Genera una nueva en https://resend.com/api-keys y reemplázala en Vercel."
    );
  } else if (
    !usandoRemitenteDePruebas &&
    prueba?.alcance === "completo" &&
    prueba.delRemitente?.estado !== "verified"
  ) {
    problemas.push(
      `El dominio del remitente (${dominioDe(remitente)}) ${
        prueba.delRemitente ? `está en estado "${prueba.delRemitente.estado}"` : "no está agregado en Resend"
      }: hasta que figure como verificado, los correos fallarán. Revísalo en https://resend.com/domains.`
    );
  } else if (usandoRemitenteDePruebas) {
    problemas.push(
      `Se está usando el remitente de pruebas de Resend (onboarding@resend.dev), que solo entrega correos a la dirección con la que se creó la cuenta de Resend. Si esa no es "${to}", el envío fallará. Verifica un dominio en https://resend.com/domains y define CONTACT_FROM_EMAIL.`
    );
  }

  return NextResponse.json(
    {
      ok: problemas.length === 0,
      entorno: process.env.VERCEL_ENV || process.env.NODE_ENV || "desconocido",
      asistenteIA: {
        configurado: nvidia.length > 0,
        modelo: process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b",
        respaldo: process.env.NVIDIA_FALLBACK_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b",
      },
      correo: {
        configurado: resend.length > 0,
        claveValida: prueba?.claveValida ?? false,
        alcanceDeLaClave: prueba?.alcance ?? null,
        dominios: prueba?.dominios ?? null,
        ...(prueba && "aviso" in prueba && prueba.aviso ? { aviso: prueba.aviso } : {}),
        remitente: usandoRemitenteDePruebas ? `${REMITENTE_PRUEBAS} (de pruebas)` : from,
        destinatario: to,
        usandoRemitenteDePruebas,
      },
      problemas,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
