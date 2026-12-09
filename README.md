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

Next.js sigue en Vercel. Su servidor usa un Worker autenticado para guardar y
consultar preguntas en Cloudflare D1. Los enlaces del correo abren la pregunta
después de iniciar sesión en la bandeja.

### Configuración inicial de CI/CD

En el entorno `Production` de GitHub Actions, define estas variables:

| Variable | Valor |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | ID de la cuenta de Cloudflare |
| `AMA_WORKER_URL` | `https://elfrontend-ama.<tu-subdominio>.workers.dev` |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | IDs del proyecto existente en Vercel |

Añade estos secretos al mismo entorno:

| Secreto | Valor |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Token limitado a esa cuenta con permisos de edición de D1 y Workers Scripts |
| `AMA_WORKER_TOKEN` | Clave de servicio generada con `openssl rand -hex 32` |
| `VERCEL_TOKEN` | Token con acceso al proyecto de producción |

Activa el subdominio `workers.dev` de la cuenta antes del primer despliegue.
En Vercel, configura `AMA_ADMIN_KEY` (otra clave generada con
`openssl rand -hex 32`), el par de Turnstile, `RESEND_API_KEY` y
`NEXT_PUBLIC_APP_URL` para Production. El pipeline proporciona por separado
`AMA_WORKER_URL` y `AMA_WORKER_TOKEN`.

En cada push a `main`, GitHub Actions verifica la compilación y el Worker con
D1 local, crea o reutiliza la base `elfrontend-ama`, aplica las migraciones
pendientes de `cloudflare/ama/migrations/`, publica y verifica el Worker, y
despliega la web en Vercel. `vercel.json` desactiva el despliegue automático
de `main` para que ese orden se respete. Configura el entorno de GitHub
antes de integrar el cambio a `main`.

Para probar el Worker y sus migraciones en local:

```sh
bash cloudflare/ama/test-local.sh
```
