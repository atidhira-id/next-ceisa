# CEISA Backend

Express API for authentication, document drafts, company/supplier master data, reference options, HS codes, goods types, and Excel export. PostgreSQL stores application records and sessions; Prisma manages the schema and migrations.

## Requirements

- Node.js 22.23.4 or later and npm
- PostgreSQL

## Configuration

Copy `backend/.env.example` to `backend/.env`:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ceisa?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma and session storage |
| `AUTH_SECRET` | Yes | Secret used to sign backend sessions; use a long, unique random value |
| `PORT` | No | HTTP listen port; defaults to `4000` |
| `FRONTEND_URL` | No | Allowed frontend origin for credentialed CORS requests; defaults to `http://localhost:3000` |
| `NODE_ENV` | No | Set to `production` in production to enable secure session cookies |

The same `AUTH_SECRET` must be configured for any service that verifies the backend's signed session. Keep secrets out of source control.

## Install, migrate, and run

Ensure PostgreSQL is running and `DATABASE_URL` points to it, then:

```bash
npm ci
npm run prisma:generate
npm run prisma:migrate
npx prisma db seed
npm run dev
```

`prisma:migrate` applies committed migrations to the configured database. `prisma db seed` inserts the initial admin and reference data; run it when setting up a new database.

The API listens on `http://localhost:4000`. Check `GET /api/health` for service health.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with automatic reload |
| `npm run build` | Type-check and compile TypeScript into `dist/` |
| `npm run start` | Run the compiled API |
| `npm run prisma:generate` | Generate the Prisma client |
| `npm run prisma:migrate` | Apply pending migrations to the configured database |
| `npx prisma db seed` | Run the configured database seed |

Before starting the production build, generate the Prisma client and apply migrations:

```bash
npm ci
npm run prisma:generate
npm run prisma:migrate
npm run build
npm start
```

## API route groups

- `/api/auth` — login, current session, and logout
- `/api/drafts` — create, update, retrieve, and export drafts
- `/api/companies` and `/api/supplier` — master data
- `/api/options`, `/api/hs-codes`, and `/api/goods-types` — reference data
- `/api/health` — health check

The Excel export template is at `templates/excel-ceisa.xlsx`.
