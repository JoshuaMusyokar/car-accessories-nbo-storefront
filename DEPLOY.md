# Deploying the storefront

The storefront runs in Docker on the same DigitalOcean server as the API, behind Caddy. Deploy the backend first
(its `DEPLOY.md`); the storefront needs it running to build and to serve pages.

| Piece      | Where                                                  | Public address                             |
| ---------- | ------------------------------------------------------ | ------------------------------------------ |
| Storefront | `web` container, published on `127.0.0.1:3300`         | `https://caraccessoriesnbo.co.ke` (\*)     |
| API        | backend `api` container (`127.0.0.1:4300`, `api:4000`) | `https://api.caraccessoriesnbo.co.ke` (\*) |

(\*) Confirm the final domain with the client; replace it in `.env`, `deploy/Caddyfile.carstore` and the backend's
`STOREFRONT_URL` if different.

```text
phone ─► https://caraccessoriesnbo.co.ke ─► Caddy (TLS) ─► 127.0.0.1:3300 web ─► http://api:4000 (backend network)
phone ─► https://api.caraccessoriesnbo.co.ke (cart, sign-in, checkout from the browser)
```

- **Page rendering** goes straight to the API container over the backend's Docker network, with
  `INTERNAL_API_KEY`, so it is fast and not counted against the per-visitor rate limit.
- **The browser** calls the public API address for the cart, checkout and account pages. Sign-in and token refresh
  go through this site's own `/api/auth/*` relay, so the session cookie stays first-party.
- **The image build** reaches the API on `127.0.0.1:4300` (host network) and pre-renders the home and category
  pages with real data. No secret is put into the image.

## On Vercel (until the domain is ready)

Next.js runs on Vercel as it is; sign-in goes through the site's own relay, so it works on a `*.vercel.app` address.

1. The API answers over HTTPS first: pages are pre-rendered from it during the build.
2. New Vercel project from this repository. Environment variables (Production):
   - `NEXT_PUBLIC_SITE_URL=https://<this project>.vercel.app` (or the domain once added)
   - `NEXT_PUBLIC_API_URL=https://<api host>/api/v1`; leave `API_URL` unset (it defaults to the same)
   - `INTERNAL_API_KEY=<same value as the backend>`, marked Sensitive. Every page Vercel renders comes from a few
     shared addresses; without the key they count against the API's per-address limit.
   - `NEXT_PUBLIC_NOINDEX=1` while it is a trial site, so search engines stay away.
3. In the backend `.env`: `STOREFRONT_URL=https://<this project>.vercel.app` (production address, not a preview
   URL), then redeploy the backend.

## 1. Before you start

- The backend is deployed and `curl -s http://127.0.0.1:4300/health` answers `"status":"ok"`.
- DNS: A records for `caraccessoriesnbo.co.ke` and `www.caraccessoriesnbo.co.ke` → the server's IP.
- In the backend `.env`: `STOREFRONT_URL=https://caraccessoriesnbo.co.ke` (exact origin; used for CORS and email
  links), then redeploy the backend.
- Memory: `next build` needs about 1.5 GB. On a 2 GB droplet add swap once:
  `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`,
  and add `/swapfile none swap sw 0 0` to `/etc/fstab`.

## 2. First-time setup

```bash
cd /srv/car-accessories-nbo
git clone https://github.com/JoshuaMusyokar/car-accessories-nbo-storefront.git storefront
cd storefront
git checkout main

cp .env.example .env
chmod 600 .env
nano .env                      # see "Production .env" below

./scripts/deploy.sh main       # builds, starts, waits until the site answers

sudo tee -a /etc/caddy/Caddyfile < deploy/Caddyfile.carstore
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
curl -sI https://caraccessoriesnbo.co.ke | head -1
```

### Production `.env`

```ini
NEXT_PUBLIC_SITE_URL=https://caraccessoriesnbo.co.ke
NEXT_PUBLIC_API_URL=https://api.caraccessoriesnbo.co.ke/api/v1
# Exactly the backend's INTERNAL_API_KEY.
INTERNAL_API_KEY=<same value as the backend>
# Leave empty in production; 1 on a staging site keeps it out of search engines.
NEXT_PUBLIC_NOINDEX=

# docker compose
WEB_PORT=3300
# The backend's published API port (for the build) and its compose network (for running).
API_PORT=4300
BACKEND_NETWORK=backend_default
```

`NEXT_PUBLIC_*` values are built into the pages and the browser code: after changing one, redeploy (rebuild).
`API_URL` is set by `docker-compose.yml`; don't put it in `.env`.

## 3. Updating and rollback

```bash
cd /srv/car-accessories-nbo/storefront && ./scripts/deploy.sh main
```

The script checks the API is up, fetches the ref, rebuilds, restarts and waits for the site, then prints the
command to roll back: `./scripts/deploy.sh <previous commit or tag>`. If the site doesn't come up it prints the last
80 log lines and leaves the rollback command.

Content (products, prices, banners, settings) does not need a deploy: pages refresh from the API within 5 minutes
(settings within 10, the sitemap within an hour).

### Deploying from GitHub (optional)

`.github/workflows/deploy.yml` runs CI, then SSHes into the server and runs `scripts/deploy.sh` for the branch or
tag you pick (Actions → Deploy → Run workflow). Set up as for the backend (same key can be reused):

1. A deploy key for a user that can run Docker and owns `/srv/car-accessories-nbo/storefront`.
2. Repository **variables** `DEPLOY_HOST`, `DEPLOY_USER`, optionally `DEPLOY_PATH`
   (default `/srv/car-accessories-nbo/storefront`).
3. Environment **production** with secrets `DEPLOY_SSH_KEY` and `DEPLOY_KNOWN_HOSTS`
   (`ssh-keyscan -t ed25519 <server>`). Add required reviewers to gate deploys.

## 4. Checks after each deploy

- `https://caraccessoriesnbo.co.ke` loads with products; `/robots.txt` lists the sitemap; `/sitemap.xml` lists
  products.
- On a phone: search, add to cart, check out as a guest (pickup), track the order with its number and phone; then
  cancel it in the admin.
- Sign in, reload (still signed in), open My orders.
- Response headers include `Content-Security-Policy` and `Strict-Transport-Security`; the browser console shows no
  CSP errors (images come from the API address only).
- Share a product link in WhatsApp: the preview shows the product photo.

The automated flows (`npm run test:e2e`) place orders and create accounts: run them on your machine or against a
staging copy with its own database, never against production.

## 5. Troubleshooting

- **502 from Caddy:** `docker compose ps`; `WEB_PORT` must match the Caddy block.
- **Container restarts, or "network backend_default not found":** the backend isn't running, or its folder isn't
  named `backend`. Set `BACKEND_NETWORK` to the network shown by `docker network ls`.
- **"Products didn't load" on every page:** the container can't reach `http://api:4000`
  (`docker compose exec web node -e "fetch('http://api:4000/health').then(r=>console.log(r.status))"`).
- **Product images missing / CSP errors in the console:** `NEXT_PUBLIC_API_URL` must be the API's public address;
  rebuild after changing it.
- **Sign-in doesn't stick:** the backend's `STOREFRONT_URL` must be exactly `https://caraccessoriesnbo.co.ke`, and
  `INTERNAL_API_KEY` must match on both sides.
- **Too many requests during a sale:** rendering is exempt via `INTERNAL_API_KEY`; browser calls are per visitor IP
  (see the backend's `RATE_LIMITS`).
- Logs: `docker compose logs -f web`.

## 6. Before go-live

- [ ] Store settings complete in the admin: contacts, WhatsApp, address, map link, hours, socials, payment
      instructions, delivery zones and fees, pickup.
- [ ] The returns, privacy and terms pages reviewed by the shop (`app/returns`, `app/privacy`, `app/terms`; the
      return window and date are in `lib/policies.ts`).
- [ ] Demo products removed (backend: `npm run db:seed:prod -- --remove-demo`) and real products have photos.
- [ ] The logo is built in (see the architecture doc, "Logo"). Upload one in Store settings only to replace it, as
      a white or light logo on a transparent background; ask the shop for its vector original if it has one.
- [ ] `NEXT_PUBLIC_NOINDEX` empty; the site submitted in Google Search Console with `/sitemap.xml`.
- [ ] `.env` is `chmod 600`; `INTERNAL_API_KEY` is the generated value shared only with the backend.
