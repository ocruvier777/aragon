# Aragón — Monorepo

Monorepo (pnpm workspaces + Turborepo) que unifica los productos de Aragón en
una arquitectura **híbrida**: lo público en el dominio raíz y el panel interno
en un subdominio.

```
aragon/
  apps/
    public/   → @aragon/public   landing (/) + rastreo público (/rastreo, /rastreo/[guia])
    panel/    → @aragon/panel    cotizador (/cotizador/*) + admin de envíos (/admin/*) + /login
  packages/
    config/   → @aragon/config   preset de Tailwind (tokens de marca + fuentes)
    ui/       → @aragon/ui        primitivas compartidas (Button, Card, Input, Table, Logo, …)
    lib/      → @aragon/lib       Supabase (ssr), Draco, tipos y utilidades
```

> **Badge** no es compartido: está acoplado a tipos de dominio distintos
> (`EstatusEnvio` vs `EstatusCotizacion`), por eso vive en cada app.

## Desarrollo

```bash
pnpm install          # instala todo el workspace
pnpm dev              # levanta ambos apps (turbo)
pnpm dev:public       # solo el público   → http://localhost:3000
pnpm dev:panel        # solo el panel      → http://localhost:3000
pnpm build            # build de todo
pnpm build:public     # build de un app
pnpm lint
```

> `pnpm` se usa vía Corepack. Si no lo tienes activado:
> `corepack prepare pnpm@9 --activate` (o el wrapper en `~/.local/bin/pnpm`).

## Variables de entorno

Cada app lee su propio `.env.local` (no versionado). Ver los `.env.local.example`:

- **public**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY` (solo server, para `/api/tracking`),
  `DRACO_EMAIL`, `DRACO_PASSWORD`, `DRACO_CLIENT_ID`, `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- **panel**: las mismas de Supabase/Draco. La auth usa `@supabase/ssr` (cookies),
  con middleware que protege `/`, `/cotizador/*`, `/admin/*` y las APIs.

## Deploy (Vercel)

Dos proyectos de Vercel apuntando **al mismo repo**:

| Proyecto | Root Directory | Dominio |
|----------|----------------|---------|
| public   | `apps/public`  | `aragontransportes.com` (raíz) |
| panel    | `apps/panel`   | `panel.aragontransportes.com`  |

- Cada `vercel.json` ya fija el `buildCommand`/`installCommand` con el filtro de
  Turbo correspondiente. En el dashboard, habilita **"Include files outside the
  root directory"** para que tenga acceso a `packages/*`.
- Define las variables de entorno por proyecto.
```
