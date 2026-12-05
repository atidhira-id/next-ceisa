# CEISA Document Preparation

A web application for preparing import and export customs-document drafts and exporting them to an Excel workbook based on a CEISA-style template. It does not submit documents to CEISA.

This repository contains two Node.js applications:

- [Frontend](./frontend/README.md) — Next.js user interface.
- [Backend](./backend/README.md) — Express API, PostgreSQL database access, and Excel export.

## Requirements

- Node.js 22.23.4 or later and npm
- PostgreSQL

## Run locally

Copy `backend/.env.example` to `backend/.env`, then configure:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ceisa?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
```

Copy `frontend/.env.example` to `frontend/.env.local`, then configure:

```dotenv
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

Then, in separate terminals:

```bash
cd backend
npm ci
npm run prisma:generate
npm run prisma:migrate
npx prisma db seed
npm run dev
```

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). See the frontend and backend READMEs for environment-variable details, scripts, and deployment notes.

## Docker Compose

Create a root `.env` containing `DATABASE_URL` and `AUTH_SECRET`, then run:

```bash
docker compose up --build
```

The database must be running and reachable at the address in `DATABASE_URL`; Compose starts the frontend and backend, but does not create a PostgreSQL service. The frontend is exposed on port `3000` and the backend on port `4000`.

## Scope and limitations

- The app supports draft preparation and Excel export, not CEISA submission or approval.
- PostgreSQL migrations and reference-data seeds are maintained in `backend/prisma/`.
- The Excel template is `backend/templates/excel-ceisa.xlsx`.
