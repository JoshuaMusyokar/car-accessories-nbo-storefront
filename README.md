# Car Accessories NBO — Storefront

The customer-facing shop for Car Accessories NBO (Nairobi): browse, search, cart, checkout, order tracking and
customer accounts. Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS 4.

It consumes the public and customer endpoints of
[`car-accessories-nbo-backend`](https://github.com/JoshuaMusyokar/car-accessories-nbo-backend) (`/api/v1`).
There is no payment integration: checkout shows the store's payment instructions, and staff mark orders paid in
the admin.

- Design, routes, data flow and the roadmap: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Rules for contributors and Claude Code sessions: [CLAUDE.md](CLAUDE.md)

## Run locally

Start the backend first (it listens on `http://localhost:4000` by default), then:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. Add `http://localhost:3000` to the backend's `STOREFRONT_URL` (it is the default).

## Scripts

| Script                 | What it does                              |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | development server (Turbopack), port 3000 |
| `npm run build`        | production build (standalone output)      |
| `npm start`            | serve the production build                |
| `npm run typecheck`    | `tsc --noEmit`                            |
| `npm run lint`         | ESLint (Next, TypeScript, jsx-a11y)       |
| `npm run format:check` | Prettier check (`npm run format` to fix)  |
| `npm test`             | Vitest unit tests                         |

All five checks (typecheck, lint, format:check, test, build) run in CI on every push and pull request.

## Environment

| Variable               | Where   | Purpose                                                                  |
| ---------------------- | ------- | ------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | build   | canonical URLs, sitemap, Open Graph                                      |
| `NEXT_PUBLIC_API_URL`  | build   | the API as the browser reaches it                                        |
| `API_URL`              | runtime | the API as this server reaches it (defaults to `NEXT_PUBLIC_API_URL`)    |
| `INTERNAL_API_KEY`     | runtime | same as the backend's; exempts page rendering from the per-IP rate limit |
| `REVALIDATE_SECRET`    | runtime | on-demand revalidation (later phase)                                     |

Secrets are server-only and never prefixed `NEXT_PUBLIC_`.

## Docker

```bash
docker build \
  --build-arg NEXT_PUBLIC_SITE_URL=https://caraccessoriesnbo.co.ke \
  --build-arg NEXT_PUBLIC_API_URL=https://api.caraccessoriesnbo.co.ke/api/v1 \
  -t can-storefront .
```

```bash
docker run -p 3000:3000 -e API_URL=http://host.docker.internal:4000/api/v1 -e INTERNAL_API_KEY=... can-storefront
```
