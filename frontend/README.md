# NEXUS: sitio web

Sitio del estudio NEXUS: software, datos e inteligencia artificial. Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS v4.

## Arranque

```bash
npm install
cp .env.example .env.local   # y rellena las claves
npm run dev                  # http://localhost:3000
```

Otros comandos: `npm run build`, `npm run start` y `npm run lint`.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `NVIDIA_API_KEY` | Asistente de chat (NVIDIA Nemotron). Se crea en https://build.nvidia.com |
| `NVIDIA_MODEL` | Opcional. Modelo principal; por defecto `nvidia/nemotron-3.5-super-vl-120b-a12b` |
| `NVIDIA_FALLBACK_MODEL` | Opcional. Respaldo si el principal tarda o falla; por defecto `nvidia/nemotron-3.5-lightning-30b-a3b` (`off` lo desactiva) |
| `RESEND_API_KEY` | Correos del formulario y avisos de oportunidades que llegan por el chat |
| `CONTACT_TO_EMAIL` | Destinatario de esos correos |
| `CONTACT_FROM_EMAIL` | Remitente (requiere un dominio verificado en Resend) |

`/api/health` indica qué falta por configurar, sin mostrar nunca los valores.

## Estructura

```
src/
  app/                 rutas: home, /servicios/[slug], /nosotros, API (chat, contacto, health)
  components/          secciones y piezas de interfaz
    ParticleField.tsx  motor 3D de partículas (WebGL, sin librerías)
  lib/
    particles/         figuras del motor 3D
    chat-context.ts    instrucciones del asistente (rol de consultor)
    chat-lead.ts       envía al equipo los datos que el visitante deja en el chat
    services.ts        catálogo de servicios y su figura 3D
docs/
  sistema-visual.md    tokens, retícula, motor 3D y reglas de movimiento
```

## Asistente

`/api/chat` transmite la respuesta del modelo en streaming. Usa Nemotron Super como modelo principal (primera palabra en ~0,8 s); si no ha empezado a escribir en 2,5 s o falla, lanza Nemotron Lightning en paralelo y responde con el primero que escriba. Ultra se descartó para el chat en vivo: en pruebas tardó de 12 a más de 60 s en empezar. El asistente actúa como consultor y, cuando entiende la necesidad, ofrece una llamada y pide los datos de forma explícita. Si el visitante escribe su teléfono o su correo, el equipo recibe la conversación por email.

## Correos

Los correos salen por Resend desde dos sitios: el formulario de contacto (`/api/contact`) y el aviso de oportunidad del chat (`lib/chat-lead.ts`), que se envía cuando un visitante escribe su teléfono o su correo en el asistente.

Para comprobar que funcionan:

1. Abre `/api/health`. Debe indicar `claveValida: true` y no listar problemas de correo. La clave se prueba contra Resend, no solo se mira si existe.
2. Ejecuta la prueba de punta a punta contra el sitio desplegado:

   ```bash
   npm run probar:correo -- https://tu-sitio.vercel.app
   ```

   Envía un formulario y un mensaje de chat con un teléfono. Deben llegar dos correos al destinatario: «Nuevo contacto de Prueba de correo NEXUS» y «Oportunidad desde el chat: Prueba».
3. Si falta el del chat, busca `[chat]` en los logs de Vercel: aparece «Oportunidad enviada al equipo» con el id de Resend, o el motivo del rechazo.

Mientras no se verifique un dominio en Resend, el remitente es `onboarding@resend.dev`. En ese modo, Resend **solo entrega al correo con el que se creó la cuenta**, así que `CONTACT_TO_EMAIL` debe ser ese.

## Diseño

Ver `docs/sistema-visual.md`. El copy público se rige por `.claude/skills/nexus-marca/SKILL.md`.
