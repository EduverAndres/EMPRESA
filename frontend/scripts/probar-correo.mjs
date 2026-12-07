#!/usr/bin/env node
/**
 * Prueba de punta a punta del envío de correos.
 *
 *   npm run probar:correo -- https://tu-sitio.vercel.app
 *   npm run probar:correo                      (usa http://localhost:3000)
 *
 * Hace lo mismo que haría un visitante, contra el sitio desplegado:
 *  1. Consulta /api/health: clave de Resend presente y válida, remitente,
 *     destinatario y estado del dominio.
 *  2. Envía el formulario de contacto (/api/contact) y exige un `ok`.
 *  3. Escribe en el chat (/api/chat) un mensaje con un teléfono, que dispara
 *     el aviso de oportunidad al equipo.
 *
 * Después hay que mirar la bandeja de entrada del destinatario: deben llegar
 * dos correos. El paso 3 no puede confirmarse desde aquí porque el aviso se
 * envía en segundo plano; su resultado queda en los logs de Vercel como
 * "[chat] Oportunidad enviada al equipo" o "[chat] Resend rechazó...".
 *
 * Ojo: el formulario admite 5 envíos cada 5 minutos por IP.
 */

const base = (process.argv[2] || "http://localhost:3000").replace(/\/+$/, "");
const marca = new Date().toISOString().replace("T", " ").slice(0, 19);

const ok = (t) => console.log(`  ✔ ${t}`);
const mal = (t) => console.log(`  ✖ ${t}`);
let fallos = 0;

console.log(`\nProbando el envío de correos en ${base}\n`);

// 1. Diagnóstico
console.log("1. Configuración (/api/health)");
let destinatario = "el destinatario configurado";
try {
  const res = await fetch(`${base}/api/health`);
  const h = await res.json();
  const c = h.correo ?? {};
  destinatario = c.destinatario ?? destinatario;
  c.configurado ? ok("RESEND_API_KEY está definida") : (mal("Falta RESEND_API_KEY"), fallos++);
  if (c.configurado) {
    if (c.claveValida === true) ok(`La clave es válida (alcance: ${c.alcanceDeLaClave})`);
    else if (c.claveValida === false) (mal("Resend rechaza la clave"), fallos++);
    else mal(`No se pudo comprobar la clave${c.aviso ? `: ${c.aviso}` : ""}`);
  }
  console.log(`    Remitente:    ${c.remitente}`);
  console.log(`    Destinatario: ${c.destinatario}`);
  if (Array.isArray(c.dominios)) {
    console.log(
      `    Dominios en Resend: ${c.dominios.length ? c.dominios.map((d) => `${d.nombre} (${d.estado})`).join(", ") : "ninguno"}`
    );
  }
  for (const p of h.problemas ?? []) console.log(`    ⚠ ${p}`);
} catch (err) {
  mal(`No se pudo consultar /api/health: ${err.message}`);
  fallos++;
}

// 2. Formulario
console.log("\n2. Formulario de contacto (/api/contact)");
try {
  const res = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Prueba de correo NEXUS",
      email: "prueba@example.com",
      phone: "3000000000",
      message: `Correo de prueba enviado por scripts/probar-correo.mjs el ${marca}. Si lo ves, el formulario funciona.`,
    }),
  });
  const j = await res.json().catch(() => ({}));
  if (res.ok && j.ok) ok(`Aceptado (HTTP ${res.status})`);
  else (mal(`Falló (HTTP ${res.status}): ${j.error ?? "sin detalle"}`), fallos++);
} catch (err) {
  mal(`No se pudo enviar: ${err.message}`);
  fallos++;
}

// 3. Chat
console.log("\n3. Aviso de oportunidad desde el chat (/api/chat)");
try {
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        {
          role: "user",
          text: `Hola, me llamo Prueba. Esto es una prueba del sistema (${marca}). Mi WhatsApp es 300 000 0000.`,
        },
      ],
    }),
  });
  const texto = await res.text();
  if (res.ok) ok(`El chat respondió (HTTP ${res.status}) y el aviso se envía en segundo plano`);
  else (mal(`El chat falló (HTTP ${res.status}): ${texto.slice(0, 160)}`), fallos++);
} catch (err) {
  mal(`No se pudo usar el chat: ${err.message}`);
  fallos++;
}

console.log(`
Ahora revisa la bandeja de ${destinatario} (y la carpeta de spam).
Deben llegar dos correos con la marca ${marca}:
  • "Nuevo contacto de Prueba de correo NEXUS"
  • "Oportunidad desde el chat: Prueba"
Si falta el segundo, busca "[chat]" en los logs de Vercel (Deployments → Logs).
`);

process.exit(fallos ? 1 : 0);
