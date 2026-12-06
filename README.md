# ElFrontend

The personal website and developer education platform of Carlos Chao (ElFrontend), focused on modern web development and the Spanish-speaking developer community.

[Visit ElFrontend](https://elfrontend.com) · [YouTube](https://youtube.com/@ElFrontend)

## Technical overview

- Next.js 16 App Router, React 19 and TypeScript.
- Velite for the content build pipeline and Tailwind CSS for styling.
- Turso / libSQL for database-backed features.
- AI SDK provider integrations.
- Resend and Cloudflare Turnstile for the anonymous question workflow.

## Local development

Use Node.js 24 and the pnpm version declared in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. The development script runs the content watcher and Next.js together. Consult [env.example](env.example) for service configuration; features requiring credentials may not work until configured. Do not commit secrets.

## Build

```sh
pnpm build
pnpm start
```

The build generates content before building Next.js.

## Project structure

| Path | Purpose |
| --- | --- |
| [src/app](src/app) | App Router routes and API endpoints |
| [data](data) | Project content and data |
| [migrations](migrations) | Database migrations |
| [public](public) | Static assets |
| [docs](docs) | Project documentation |

## Anonymous questions (`/ama`)

The following operational instructions are retained in Spanish:

Aplica la migración `migrations/1796136000_ama_questions.up.sql` a la base de datos
Turso y configura las variables de `env.example`. Genera la clave de la bandeja
con `openssl rand -hex 32` y guárdala en `AMA_ADMIN_KEY`. La bandeja solicita
esa clave. Los enlaces que llegan por correo abren la pregunta correspondiente
después de iniciar sesión.

En producción, configura la clave pública y el secreto de Turnstile para el
dominio de la web. En desarrollo local puedes omitir ambas claves. Configura
`RESEND_API_KEY` con el dominio de envío `elfrontend.com` verificado y
`NEXT_PUBLIC_APP_URL` con el origen público de la web. Si Resend falla,
la pregunta permanece guardada en la bandeja y el servidor registra el error.
