# student_center_admin

React, TypeScript, Ant Design, and Vite. Requires Node.js 22+.

```sh
npm ci
npm run dev
npm run build
npm run typecheck
```

The API is a separate Git repository, student_center_api, and runs on port 3000 by default. The Vite development proxy forwards `/api` to `http://127.0.0.1:3000`. Configure `API_PROXY_TARGET` in `.env.local` if needed. Set `VITE_API_URL` only when using an absolute API origin, and configure the corresponding backend CORS allowlist.

Application screens are in `src/academic/`; the explicit route table is `src/router/index.tsx`. The API returns the authenticated user's role and permissions. Backend authorization is authoritative. Template demo source is retained for reference and is not exposed in the application routes.

For production, serve `dist/` with an HTTPS web server and proxy `/api` to the backend (or configure a separate API origin at build time). This frontend uses hash routing.


## Project control documents

[PRD](PRD.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md) · [Rules](RULES.md) · [Tasks](TASKS.md) · [Progress](PROGRESS.md). Requirements and implementation status are tracked separately; update the affected documents after each work batch.
