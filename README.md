# Builders Hub

Marketplace de talento para AI Builders, Vibe Coders y AI Creators en Latinoamérica.

## Documentación

- **[prd.md](prd.md)** — Especificación de producto (visión, MVP, arquitectura, roadmap de alto nivel)
- **[ROADMAP.md](ROADMAP.md)** — Guía de desarrollo con funcionalidades, estados y orden de implementación

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Notion API** — base de datos de perfiles y proyectos
- **Supabase** — autenticación y almacenamiento de fotos
- **Vercel** — hosting y cron jobs

## Getting Started

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

## Deploy

Producción: [builders.mayckolco.com](https://builders.mayckolco.com) (Vercel).

### Variables de entorno (Vercel)

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key |
| `NOTION_TOKEN` | Token de integración Notion |
| `NOTION_BUILDERS_DB_ID` | ID de la base Builders |
| `NOTION_PROJECTS_DB_ID` | ID de la base Projects |
| `NEXT_PUBLIC_APP_URL` | `https://builders.mayckolco.com` en producción |
| `ADMIN_EMAILS` | Emails admin separados por coma |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Envío de emails |
| `REVALIDATION_SECRET` / `CRON_SECRET` | Webhooks y cron |

### Supabase (auth)

En **Authentication → URL Configuration**:

- **Site URL:** `https://builders.mayckolco.com`
- **Redirect URLs:**
  - `https://builders.mayckolco.com/auth/confirm`
  - `http://localhost:3000/auth/confirm`

El magic link redirige a `/auth/confirm`, que valida la sesión y lleva al dashboard.

### Scripts útiles

```bash
pnpm run sync-notion          # Sincronizar taxonomía con Notion
pnpm run check-launch-readiness  # Verificar métricas de lanzamiento
pnpm run send-seed-invites    # Enviar invitaciones seed
```
