This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Tools

### Database Turso

- [Turso](https://turso.io)
- [Migrations](https://turso.tech/blog/database-migrations-with-geni)
## Preguntas anónimas (`/ama`)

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
