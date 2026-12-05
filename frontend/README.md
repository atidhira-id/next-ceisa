# CEISA Frontend

Next.js frontend for preparing import/export document drafts and maintaining related master data. It communicates with the Express backend for authentication, document drafts, reference data, and Excel exports.

## Requirements

- Node.js 22.23.4 or later and npm
- The backend running and reachable by the browser

## Configuration

Copy `frontend/.env.example` to `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

`NEXT_PUBLIC_API_URL` is required. The frontend appends its `/api/...` endpoints to this base URL, so use the backend origin without a trailing `/api`.

For a different backend host or port, set the corresponding origin. Because this value is exposed to browser code, it is included in the frontend bundle; rebuild/restart the app after changing it. The API must allow requests from the frontend origin and credentials.

`API_BACKEND_URL` is an optional Next.js rewrite destination for `/api/documents/*`; it defaults to `http://localhost:4000`. The current frontend API services use `NEXT_PUBLIC_API_URL` directly.

## Install and run

Start the backend first (see [backend setup](../backend/README.md)), then run:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Build the frontend for production |
| `npm run start` | Serve the production build |

For production, build with `NEXT_PUBLIC_API_URL` set to the public/reachable backend origin, then run `npm run start`. The backend must be configured to accept the frontend origin.
