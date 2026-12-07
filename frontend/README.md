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
| `NVIDIA_MODEL` | Opcional. Modelo principal; por defecto `nvidia/nemotron-3-ultra-550b-a55b` |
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

`/api/chat` transmite la respuesta del modelo en streaming. Usa Nemotron Ultra como modelo principal y pasa a Nemotron Lightning si Ultra no empieza a responder en 15 s. El asistente actúa como consultor y, cuando entiende la necesidad, ofrece una llamada y pide los datos de forma explícita. Si el visitante escribe su teléfono o su correo, el equipo recibe la conversación por email.

## Diseño

Ver `docs/sistema-visual.md`. El copy público se rige por `.claude/skills/nexus-marca/SKILL.md`.
