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
| `npm run test:e2e`     | Playwright customer flows (see below)     |

All five checks (typecheck, lint, format:check, test, build) run in CI on every push and pull request.

## Environment

| Variable               | Where   | Purpose                                                                  |
| ---------------------- | ------- | ------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | build   | canonical URLs, sitemap, Open Graph                                      |
| `NEXT_PUBLIC_API_URL`  | build   | the API as the browser reaches it                                        |
| `API_URL`              | runtime | the API as this server reaches it (defaults to `NEXT_PUBLIC_API_URL`)    |
| `INTERNAL_API_KEY`     | runtime | same as the backend's; exempts page rendering from the per-IP rate limit |
| `NEXT_PUBLIC_NOINDEX`  | build   | `1` on staging: robots.txt and every page ask search engines to stay out |

Secrets are server-only and never prefixed `NEXT_PUBLIC_`.

## End-to-end flows

`tests/e2e` drives the real app at 375 px and 1280 px: browse → cart → guest checkout with delivery → track the
order (wrong phone refused); register → order → sign out and in → order history → cancel. They need the backend
running with demo data (`npm run db:seed -- --demo` there) and a production build here:

```bash
npm run build
npm run test:e2e
```

They place real orders and create accounts (emails `e2e.*@example.com`), so they refuse to run against anything but
localhost unless `E2E_ALLOW_REMOTE=1` is set for a disposable staging copy. Never point them at production. To use a
browser already installed elsewhere, set `PLAYWRIGHT_CHROMIUM_PATH`. Order tracking is limited by the API to 20 lookups per
15 minutes per IP and a full run uses 4, so back-to-back runs can hit "Too many requests"; wait 15 minutes.

## Deploying

See [DEPLOY.md](DEPLOY.md): Docker on the shared server next to the API, behind Caddy, with `scripts/deploy.sh` and
an optional GitHub Actions deploy.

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
