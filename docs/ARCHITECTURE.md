# Car Accessories NBO — Storefront Architecture

The online shop for Car Accessories NBO, a Nairobi seller of premium car accessories (seat covers, floor mats,
steering wheel covers, organisers, chargers, sunshades, exterior accessories, fragrances, vehicle-specific parts).
Customers browse, filter by their vehicle, add to cart and place orders; the shop confirms and delivers, and the
customer pays as the store's payment instructions say (there is no online payment).

| Repo                             | Role                                                          |
| -------------------------------- | ------------------------------------------------------------- |
| `car-accessories-nbo-storefront` | this app: public shop, cart, checkout, customer account       |
| `car-accessories-nbo-backend`    | REST API `/api/v1` (the contract: its `docs/ARCHITECTURE.md`) |
| `car-accessories-nbo-admin`      | staff dashboard                                               |

---

## 1. Goals, in order

1. **Fast on a phone on mobile data.** Most traffic is Android phones in Kenya. Pages render on the server, images
   are sized for the screen, and the JavaScript is small.
2. **Find the right accessory quickly**: search, categories, brands, and "fits my car" (make/model/year).
3. **Trust**: real business details, clear prices in KSh, stock shown honestly, delivery fees and times up front,
   reviews from verified buyers.
4. **Order without friction**: guest checkout, phone-number sign-in, M-Pesa-style payment instructions, order
   tracking by order number and phone.

## 2. Technology stack

| Concern       | Choice                                                                                              | Why                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Framework     | Next.js 15.5 (App Router, React 19, Server Components), TypeScript strict                           | Same as the other client storefronts; SSR/ISR for speed and SEO                              |
| Styling       | Tailwind CSS 4 with design tokens as CSS variables                                                  | Tokens make a re-brand a one-file change                                                     |
| UI primitives | Native `<dialog>` for sheets (focus trap, Esc, inert page); Radix only if a need appears            | Accessible behaviour from the platform, no bundle cost                                       |
| Client data   | React context per concern (session, cart, wishlist) over `lib/api/*`; no query library              | Every cart/wishlist change returns the new state, so there is nothing to cache or invalidate |
| URL state     | `lib/catalogue.ts`: parse, build and describe the catalogue URL (unit tested)                       | Shareable, back-button-safe; read on the server, so no client URL library                    |
| Forms         | react-hook-form + Zod (rules mirror the backend)                                                    |                                                                                              |
| Icons         | lucide-react                                                                                        |                                                                                              |
| Carousel      | CSS scroll snap + a small client scroller (no library); Embla only if the gallery needs it          | Swipe works before JS loads; zero bundle cost                                                |
| Toasts        | sonner                                                                                              |                                                                                              |
| Images        | `<img srcset>` over the API's 400/800/1600 px WebP variants (`ApiImage`); `next/image` for the logo | The API already resizes; no second resize on our server                                      |
| Fonts         | `next/font`: Barlow Semi Condensed 600/700 (display), Inter (body), self-hosted, `display: swap`    |                                                                                              |
| Tests         | Vitest (utils, formatting, client logic), Playwright (key flows at 375 px and 1280 px)              |                                                                                              |
| Lint          | ESLint (next, jsx-a11y) + Prettier (tailwind plugin)                                                |                                                                                              |
| Deploy        | Docker (`output: 'standalone'`) on the shared server behind Caddy, or Vercel                        | Works either way thanks to the auth relay (section 6)                                        |

Next.js 16 is current; this app stays on 15.5 to share tooling and patterns with the sibling storefronts. Upgrade
later as one deliberate step.

## 3. Design system

### Direction

**Modern performance.** Near-black "ink" framing (header, footer, hero) with clean white browsing areas, and one
strong accent, **NBO orange**, reserved for actions (Add to cart, Checkout, primary links). Product photos carry the
colour; the UI stays calm around them.

**Logo.** The shop's logo (a car above "Car Accessories NBO" and the tagline "Revamp your ride with premium
accessories.", black on white) was supplied as a 1080 px JPG, kept in `docs/brand/logo-original.jpg` (not served).
It was traced into vectors so it stays sharp at every size and can be drawn in white on the dark frame:

| File                                                   | Use                                                                        |
| ------------------------------------------------------ | -------------------------------------------------------------------------- |
| `public/brand/logo-white.svg`                          | Car and name in white: header and footer (and the admin's sidebar)         |
| `public/brand/logo-full-white.svg`                     | With the tagline (admin sign-in); too small to read in a header            |
| `public/brand/logo.png`                                | Black on white, 600 px square: Google's shop details when none is uploaded |
| `app/icon.svg`, `app/apple-icon.png`, `public/icons/*` | The car in white on the frame colour: tab and home-screen icons            |
| `app/opengraph-image.png`                              | Default link preview (WhatsApp, Facebook): the logo on the frame           |

A logo uploaded in Store settings still replaces the built-in one in the header and for Google; the admin's hint
asks for a light logo on a transparent background, since the header is dark. The trace is faithful but not perfect
(the tagline's thin letters come from about 19 px of the JPG): if the shop has the original vector file (SVG, AI,
PDF or EPS), replace these files from it. The logo is black and white, so the colours below are unchanged.

### Tokens (`styles/tokens.css`)

| Token                                | Value                             | Use                                                          |
| ------------------------------------ | --------------------------------- | ------------------------------------------------------------ |
| `--bg`                               | `#F6F6F4`                         | page background                                              |
| `--surface` / `--surface-2`          | `#FFFFFF` / `#EFEFEC`             | cards / image wells, subtle sections                         |
| `--ink` / `--ink-2` / `--ink-3`      | `#111214` / `#4A4D52` / `#64686F` | text: primary / secondary / muted (≥ 4.8:1 on every surface) |
| `--line`                             | `#E2E2DE`                         | borders                                                      |
| `--frame` / `--frame-2`              | `#0E0F11` / `#1A1C20`             | header, footer, hero panels                                  |
| `--accent` / `--accent-hover`        | `#F26B1D` / `#D95A10`             | primary actions                                              |
| `--on-accent`                        | `#111214`                         | text on orange (contrast 6.2:1). **Never white on orange.**  |
| `--accent-soft`                      | `#FFF1E8`                         | tinted badges, selected filters                              |
| `--sale` / `--success` / `--warning` | `#C92A1E` / `#13803D` / `#A15C00` | sale badge only / in stock / low stock                       |
| `--whatsapp`                         | `#25D366`                         | WhatsApp help button                                         |
| `--radius` / `--radius-sm`           | `12px` / `8px`                    | cards, inputs / buttons                                      |

Rules: body text is never orange on white (contrast); red is for sale badges only; status is never shown by
colour alone (icon or text too).

### Type, spacing, motion

- Display: Barlow Semi Condensed 700, Title case headings, uppercase only for short kickers. Body: Inter 400/500/600.
- Scale (mobile → desktop with `clamp`): h1 28→40, h2 22→30, h3 18→20, body 15→16, small 13, micro 12. Prices
  and quantities use `tabular-nums`.
- 4 px grid; container max 1280 px, gutters 16 / 24 / 32 px. Section padding 40 px mobile, 72 px desktop.
- Motion 150–200 ms ease-out, only for feedback (drawer, add-to-cart bump, card hover). `prefers-reduced-motion`
  turns it off. No autoplaying carousels.

### Key components

- **Product card** (the most-used component): 1:1 image on `--surface-2`, sale `-25%` badge and `badge` ribbon
  ("Hot Deal"), brand (micro), name (2 lines), rating stars + count, price (sale price bold + struck original),
  stock hint ("Only 3 left" / "Out of stock"), wishlist heart (top right), **Add to cart** button (one tap, quantity
  1; disabled when out of stock). Whole card links to the product; buttons stop propagation.
- **Buttons**: primary (orange, ink text), secondary (outline), ghost, WhatsApp; 44 px min height, 48 px for
  primary actions on mobile; loading and disabled states.
- **Inputs**: 48 px, label above, 2 px orange focus ring, error text below linked with `aria-describedby`.
  Phone inputs accept 07…/01…/+254… (the API normalises).
- **Price**: `KSh 4,999` (no decimals unless non-zero), sale shows both prices and the percentage.

## 4. Layout

- **Header** (sticky, ink): logo, search (full width under the logo on mobile, centred on desktop), account, wishlist,
  cart with count. Desktop adds the category menu (mega-menu from the category tree) and "Shop by car".
- **Mobile bottom bar** (< 768 px, fixed, safe-area aware): Home, Categories, Search, Cart (count), Account. Hidden on
  checkout and while the product page's sticky "Add to cart" bar is showing.
- **My car**: picking make/model/year anywhere saves it (localStorage, try/catch) and shows a chip ("Toyota
  Fielder 2016 ✕") that opens its accessories. The catalogue offers "Only show items that fit my …" one tap away
  rather than filtering by default: a default filter would need a client redirect on every catalogue visit (a
  second load on slow data) and would make shared links show different products to different people.
- **Footer** (ink): contacts, hours and socials from settings; category links; delivery, returns, privacy and terms
  pages; © year.
- **Help**: a WhatsApp button (number from settings) on product, cart, checkout and order pages, pre-filled with
  the product or order number.

## 5. Pages and routes

| Route                                                                              | Rendering                                          | API                                                                                       |
| ---------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `/`                                                                                | ISR 300 s                                          | `GET /home`, `GET /settings/public`                                                       |
| `/shop`                                                                            | dynamic, cached fetch 60 s                         | `GET /products` (q, category, brand, make/model/year, price, onSale, inStock, sort, page) |
| `/c/[slug]`                                                                        | dynamic, cached fetches 300 s                      | `GET /categories/:slug`, `GET /products?category=`                                        |
| `/categories`                                                                      | ISR 300 s                                          | `GET /categories`                                                                         |
| `/brands`, `/brands/[slug]`                                                        | index ISR 300 s; brand page dynamic                | `GET /brands`, `GET /products?brand=`                                                     |
| `/cars`, `/cars/[make]`, `/cars/[make]/[model]?year=`                              | index ISR 3600 s; make/model dynamic (SEO landing) | `GET /vehicles/...`, `GET /products?make=&model=`                                         |
| `/p/[slug]`                                                                        | ISR 300 s, featured pre-rendered                   | `GET /products/:slug`, `/related`, `/products/:slug/reviews`                              |
| `/cart`                                                                            | client                                             | `/cart` (guest token or customer)                                                         |
| `/checkout`                                                                        | client                                             | `GET /checkout/options`, `POST /checkout/quote`, `POST /checkout`                         |
| `/order-received/[number]`                                                         | client                                             | the placed order (customer) or tracking (guest)                                           |
| `/track-order?number=`                                                             | client                                             | `GET /orders/track?number=&phone=` (email link for guests)                                |
| `/login`, `/register`, `/forgot-password`                                          | client                                             | `/auth/*` through the relay                                                               |
| `/reset-password?token=`, `/verify-email?token=`                                   | client                                             | `/auth/reset-password`, `/auth/verify-email` (email links)                                |
| `/account`                                                                         | client, signed in                                  | `/auth/me`, `/notifications`                                                              |
| `/account/orders`, `/account/orders/[number]`                                      | client                                             | `/orders`, cancel (email link for customers)                                              |
| `/account/addresses`, `/account/wishlist`, `/account/reviews`, `/account/settings` | client                                             | `/account/addresses`, `/wishlist`, `/reviews/mine`, `/auth/me`                            |
| `/delivery`, `/contact`                                                            | ISR 600 s                                          | `GET /delivery/zones`, `GET /settings/public`                                             |
| `/returns`, `/privacy`, `/terms`                                                   | static                                             | content supplied by the client before go-live                                             |
| `/sitemap.xml`, `/robots.txt`                                                      | ISR                                                | products, categories, brands                                                              |

The email links the backend sends (`/verify-email`, `/reset-password`, `/account/orders/:number`,
`/track-order?number=`) are fixed by the backend's `LINK_PATHS`; these routes must keep those paths.

### Catalogue behaviour

- The URL is the state (`lib/catalogue.ts`, parsed leniently on the server so a stale or hand-edited URL never errors): `q, category, brand, make, model, year, minPrice, maxPrice, onSale, inStock, sort,
page`. Filters on desktop in a left column; on mobile a "Filters (3)" button opens a bottom sheet with a
  "Show N products" button. Active filters show as removable chips.
- 24 per page (fills 2/3/4-column grids), numbered pagination (SEO, returning to a position), scroll to the top of
  the results on change. While refetching, keep the old results dimmed (no layout jump).
- Search suggestions after 2 characters (debounced 250 ms): products (thumb, name, price) and categories,
  keyboard navigable; Enter goes to `/shop?q=`.
- Empty results: say which filters to loosen, offer "Show all products", and a WhatsApp "Ask us to find it" link.

### Product page

Gallery (swipe on mobile, thumbnails, full-screen zoom; `srcset` from the three widths), name, brand, rating,
price block, stock ("In stock", "Only 3 left", "Out of stock"), quantity stepper and **Add to cart** + **Buy now**,
wishlist, "Fits your Toyota Fielder 2016?" check against the saved car (fitments / universal), delivery estimate
from the zones ("Delivery in Nairobi CBD from KSh 200, same day"), short description, then specifications,
description, compatible vehicles, reviews (summary, distribution, list, "Write a review" for signed-in customers),
related products. Mobile: sticky bottom bar with price + Add to cart once the main button scrolls away. One
`POST /products/:slug/view` per visit.

### Cart and checkout

- Cart drawer (sheet) after "Add to cart" on desktop, a toast with "View cart" on mobile; full `/cart` page with
  quantity steppers, line problems from the API (`OUT_OF_STOCK`, `INSUFFICIENT_STOCK`, `UNAVAILABLE`), coupon field,
  free-delivery progress ("Add KSh 1,200 more for free delivery"), subtotal and "Checkout".
- Checkout, one page, in steps that collapse once done: **Contact** (guest: name, phone, email; signed in: prefilled)
  → **Delivery** (saved addresses or a new address; zone matched from county/town, or pickup with the store
  address) → **Review** (lines, coupon, fee, total from `POST /checkout/quote`, payment instructions) →
  **Place order**.
- Placing the order sends an `Idempotency-Key` generated once per checkout attempt and kept until success, plus
  `expectedTotal` from the last quote. A network failure retries with the same key, so a double tap or a dropped
  connection never creates two orders. A 409 (stock or price changed) re-quotes and explains what changed.
- After success: the cart token is cleared, the order page shows the number, payment instructions, a WhatsApp
  "Send my order number" button, and (guests) "Track with your phone number".

## 6. Data and authentication

### API client

- `lib/api/server.ts` for Server Components: `API_URL` (internal address on the server, e.g.
  `http://127.0.0.1:4300/api/v1`), `next: { revalidate, tags }`, sends `x-internal-key` so page rendering is not
  rate limited per IP. Never imported by client code (`server-only`).
- `lib/api/client.ts` for the browser: `NEXT_PUBLIC_API_URL`, adds `Authorization` (in-memory access token) and
  `x-cart-token`, refreshes once on 401 (single-flight) and retries.
- Both unwrap `{ success, data, meta }` and throw a typed `ApiError { status, code, message, details }`. Form errors
  map `details[].path` onto fields.

### Sign-in (first-party cookie through a relay)

The refresh token lives in an httpOnly cookie. If the storefront and API are on different sites (e.g. a
`vercel.app` storefront), a cookie set by the API would be a third-party cookie, which Safari and soon Chrome block.
So the browser never talks to `/auth/*` on the API directly:

```
browser ─► /api/auth/login|refresh|logout|register (Next route handler, same origin)
              └─► API /api/v1/auth/... with x-internal-key + x-client-ip
                    ◄─ Set-Cookie can_rt (rewritten: Path=/api/auth, no Domain, Secure, HttpOnly, SameSite=Lax)
```

- The access token returned in the body is kept in memory (`lib/auth/session.ts`). On page load the app calls
  `/api/auth/refresh` once, but only when the relay's `can_session=1` hint cookie is present (script-readable,
  holds nothing secret, same lifetime as the refresh cookie), so visitors who never signed in make no call.
- Concurrent 401s share one refresh (the cookie rotates once); a timer refreshes a minute before expiry; a failed
  refresh signs the tab out and clears both cookies. Sign-in and sign-out reach other tabs via BroadcastChannel.
- Cookies are `Secure` when `NEXT_PUBLIC_SITE_URL` is https. `?next=` after sign-in accepts only a path on this
  site (`lib/auth/next-path.ts`, unit tested).
- **Deployment:** the relay takes the shopper's IP from the last `X-Forwarded-For` entry, which is the one the
  reverse proxy in front of the storefront saw. Keep exactly one proxy that appends to that header (Caddy, Nginx
  with `$proxy_add_x_forwarded_for`, or the host's edge); exposed directly, a client could choose its own
  rate-limit bucket (nothing else depends on the IP).
- The relay forwards only the auth endpoints, only `POST`, only JSON, and strips every other header.
- **Backend change (done in Phase 5):** behind the relay every sign-in comes from the storefront server's IP, which
  would merge all shoppers into one rate-limit bucket. The backend will accept a client IP header from a request
  carrying a valid `x-internal-key` (constant-time compare) and use it for rate limiting and audit, ignoring the
  header otherwise.
- This works the same when everything shares one domain (`caraccessoriesnbo.co.ke` + `api.`), so the hosting choice
  doesn't change the code.

### Guest cart

The first add-to-cart returns `cartToken`; it is kept in localStorage (`can_cart_token`, try/catch) and sent as
`x-cart-token`. On sign-in the next cart call sends both the token and the Bearer token, the backend merges the
carts, returns `cartToken: null`, and the client deletes it.

### Caching

- Catalogue pages: ISR (`revalidate` 300 s; settings 600 s) on top of the API's own `Cache-Control`.
- On-demand revalidation is not built: nothing in the backend would call it, and admin edits show within the ISR
  windows above. It can be added later as `POST /api/revalidate` (secret + tag) together with a backend hook.
- Cart and wishlist live in React context; every change updates them from the API's response instead of
  refetching.

## 7. SEO

- `generateMetadata` everywhere. Titles: `{Page} | Car Accessories NBO`; product: `{Name} – Price in Kenya |
Car Accessories NBO`; car pages: `{Make} {Model} Accessories in Kenya`.
- JSON-LD: Organization + Store (address, phone, hours from settings) in the root layout; Product with `offers`
  (KES, availability from `stockStatus`) and `aggregateRating` when reviewed; BreadcrumbList on deep pages.
- Canonicals: filtered `/shop` URLs canonicalise to `/shop`, except clean category, brand and car pages. Search
  results (`q`) are `noindex`.
- Sitemap from the products, categories and brands endpoints.

## 8. Budgets (must pass before go-live)

- Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100.
- LCP < 2.5 s on 4G (hero image `priority`, ≤ 150 KB), CLS < 0.05, INP < 200 ms.
- First-load JS for Home < 130 KB gzipped; no client-side fetching for the initial content of catalogue pages.
- Every image has explicit `sizes` (API images via `ApiImage` with the backend's srcset); below-the-fold images lazy, the hero eager with high fetch priority.

## 9. Security

- Security headers: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
  `X-Frame-Options`/`frame-ancestors 'none'` (`next.config.ts`, production builds only).
- CSP: every resource type is limited to this site, and images and fetches also to the API origin; no third-party
  hosts, `object-src 'none'`, `base-uri`/`form-action 'self'`. **Scripts allow `'unsafe-inline'` instead of
  nonces** (changed from the original plan): a nonce is per request, so every page would render on each visit and
  lose ISR, which matters more for shoppers on slow mobile data. The remaining XSS defences are that all API text is
  rendered as text, the only raw HTML is escaped JSON-LD, and no third-party script is loaded.
- No tokens in localStorage; no `dangerouslySetInnerHTML` except JSON-LD built from API data with `<` escaped.
- Product and review text from the API is rendered as text, never as HTML.
- The relay forwards a fixed allowlist of auth endpoints; `x-internal-key` never reaches the browser.

## 10. Folder structure

```
car-accessories-nbo-storefront/
├── app/
│   ├── layout.tsx, page.tsx, not-found.tsx, error.tsx, loading.tsx
│   ├── shop/, c/[slug]/, brands/, cars/, p/[slug]/
│   ├── cart/, checkout/, order-received/[number]/, track-order/
│   ├── (auth)/login, register, forgot-password, reset-password, verify-email
│   ├── account/ (orders, addresses, wishlist, reviews, settings)
│   ├── delivery/, contact/, returns/, privacy/, terms/
│   ├── api/auth/[...path]/route.ts   # same-origin auth relay
│   └── sitemap.ts, robots.ts, manifest.ts
├── components/
│   ├── layout/    header, search-bar, bottom-nav, footer, mobile-menu, whatsapp-button
│   ├── product/   product-card, price, rating, stock-hint, gallery, add-to-cart, fitment-check, reviews
│   ├── catalogue/ filters, filter-sheet, chips, sort, pagination, empty-state
│   ├── cart/      cart-drawer, cart-line, coupon-form, free-delivery-bar
│   ├── checkout/  contact-step, delivery-step, review-step
│   ├── account/   …
│   └── ui/        button, input, badge, sheet, skeleton, container, section-heading
├── lib/
│   ├── api/       server.ts, client.ts, errors.ts, types.ts, endpoints per feature
│   ├── auth/      session context, relay helpers
│   ├── cart/      cart token store, cart queries
│   ├── format.ts  KSh, dates (Africa/Nairobi), phone
│   ├── vehicle.ts saved car
│   └── seo.ts     metadata + JSON-LD builders
├── styles/        tokens.css, globals.css
├── public/brand/  logo, icons (placeholders until the client supplies them)
└── tests/         unit (vitest) and e2e (playwright)
```

## 11. Environment

```
NEXT_PUBLIC_SITE_URL=https://caraccessoriesnbo.co.ke
NEXT_PUBLIC_API_URL=https://api.caraccessoriesnbo.co.ke/api/v1   # browser calls (public endpoints, cart, account)
API_URL=http://127.0.0.1:4300/api/v1                           # server-side rendering and the auth relay
INTERNAL_API_KEY=                                              # same as the backend's; server only
NEXT_PUBLIC_NOINDEX=                                           # 1 on staging: keep out of search engines
```

## 12. Roadmap and status

### Phase 1 — Scaffold and app shell ✅

- [x] Next.js 15.5 + TypeScript strict + Tailwind 4 tokens + fonts; ESLint, Prettier, Vitest; CI
- [x] API layer: server/browser clients, envelope unwrapping, `ApiError`, base DTO types
- [x] UI primitives: Button, Badge, Container, SectionHeading, Skeleton, Price
- [x] Shell: header (search field, cart/account/wishlist icons), mobile bottom bar, footer from settings, skip link,
      404, error and loading pages; security headers (CSP follows in Phase 10); Dockerfile (standalone)
- [x] `/categories` index (the bottom bar's Categories tab) and an interim home (hero + categories) until Phase 2

Notes: muted text and sale red were darkened from the first draft so every token pair passes AA (checked
numerically). Settings and the category tree fall back to defaults when the API is unreachable, so the shell
renders during an outage and CI builds without an API.

### Phase 2 — Home ✅

- [x] `GET /home`: hero banner(s), highlights bar, featured categories, product rails (featured, best sellers, new
      arrivals, on sale), featured brands, "Shop by car" finder
- [x] Product card (image, sale and ribbon badges, brand, name, rating, price, stock hint; whole card one link)
- [x] Hero: art-directed `<picture>` (portrait image on phones), several banners swipe, never autoplay; store name
      and tagline when there are no banners. Admin links are followed only if they are a site path or http(s)
- [x] Empty rails and sections are hidden; if `/home` fails, an error panel with retry links replaces the content

### Phase 3 — Catalogue and search ✅

- [x] `/shop` with URL-state filters, chips, sort, pagination, empty/loading/error states; filter sheet on mobile with
      a live "Show N products" count; filter changes keep the old results dimmed until the new ones arrive
- [x] Category, brand and car landing pages (`/c/…`, `/brands`, `/brands/…`, `/cars`, `/cars/…/…`); one shared
      `CatalogueView`; unknown slugs return a real 404 (the lookup runs in a layout, before anything streams)
- [x] Search suggestions (ARIA combobox: arrows, Enter, Esc; plain GET form without JavaScript); saved "My car"
      (home finder and filters save it; header chip; one-tap filter in the catalogue)

### Phase 4 — Product page ✅

- [x] `/p/[slug]` (featured products pre-rendered, the rest cached 300 s; unknown or hidden products are a real
      404): swipe gallery with thumbnails, arrow keys and a full-screen viewer; price, sale end, stock ("Only 3
      left"); quantity stepper capped by low stock; **Add to cart** against the guest cart (token kept, header and
      bottom-tab badges); "Ask on WhatsApp" (or "Ask when it's back" when sold out)
- [x] Fitment check against the saved car, using the same rule as the catalogue filter (`lib/product.ts`, unit
      tested); a picker saves the car when none is saved; "Fits these cars" list linking to the car pages
- [x] Delivery from the zones (quickest area, all areas in a table, free-delivery threshold, pickup); specifications,
      description, reviews (summary, distribution, sort, "Show more", shop replies), related products
- [x] Sticky "Add" bar on phones once the main button scrolls away (replaces the bottom tabs); one view beacon per
      visit; Product JSON-LD (escaped) and Open Graph image
- Moved: wishlist to Phase 5 (it needs an account), "Buy now" to Phase 7 (it goes to checkout), "Write a review"
  to Phase 5 (signed-in customers only), the cart drawer/toast to Phase 6 (until then an inline "Added … View
  cart" message confirms the add)

### Phase 5 — Accounts ✅

- [x] Backend: trusted client-IP forwarding for the relay (`x-client-ip`, honoured only with the internal key)
- [x] Auth relay route (`/api/auth/[...path]`: five POST routes, Origin check, cookie rewrite), in-memory session
      with silent refresh on load, single-flight refresh, a refresh a minute before expiry, one retry on 401, and
      sign-in/sign-out shared across tabs (BroadcastChannel, no tokens sent)
- [x] Login (email or phone, back to `?next=`), register, forgot/reset password, verify email; account shell
      (`/account` overview: details, email confirmation with resend, sign out here / everywhere)
- [x] Wishlist button on the product page and `/account/wishlist`; "Write a review" on the product page
- [x] The cart follows the session: on sign-in the guest cart is merged and its token dropped; on sign-out the
      badge empties

### Phase 6 — Cart ✅

- [x] `/cart`: lines with stepper and remove, the API's line problems (`UNAVAILABLE`, `OUT_OF_STOCK`,
      `INSUFFICIENT_STOCK` with "Change to N"), coupon apply/remove with the API's reason, free-delivery progress,
      totals as the API computed them, Checkout (blocked with the reason while the cart cannot check out);
      loading, empty and error states
- [x] Cart drawer (native `<dialog>`) after "Add to cart" on tablets and desktops; a short notice with "View cart"
      on phones; the product page confirms inline on phones
- [x] "Add to cart" and the wishlist heart on every product card (separate tab stops above the card link); the
      wishlist page keeps "Add to cart" and its own Remove
- [x] Merge on sign-in and the badges landed in Phases 4–5
- No TanStack Query: every cart and wishlist change answers with the whole new state, which replaces what is shown,
  so a query cache would add a dependency without removing any code

### Phase 7 — Checkout ✅

- [x] `/checkout`, one page in three steps that collapse once done (Your details → Delivery → Review). Signed-in
      customers start at Delivery with their details filled in, pick a saved address (default first) or type a new
      one ("Save this address for next time"). Guests can sign in from the first step; when guest checkout is off,
      the page asks them to sign in or register and keeps the cart
- [x] Delivery or pickup (when enabled, with the store's pickup address). A typed address needs a delivery area
      picked from `GET /checkout/options` (grouped by county, with fee and days); see the decision below
- [x] Review: lines, problems from the quote with where to fix each (cart, delivery, sign in), totals with the
      delivery fee from `POST /checkout/quote`, the store's payment instructions as text, order notes, and a
      "Place order · KSh …" button that stays in reach on phones
- [x] Idempotent place order: one `Idempotency-Key` per attempt (kept in sessionStorage until an order is placed),
      `expectedTotal` from the quote. A dropped connection retries once with the same key; a 409 (stock, price,
      coupon or total changed) re-quotes, explains what changed and starts a new attempt; 400 field errors take the
      shopper back to the step with the field
- [x] `/order-received/[number]`: the order just placed shows at once from memory; later a signed-in customer's
      order is fetched with their session, and a guest (or an order not in the account) confirms with the phone
      number on the order (`GET /orders/track`). Order number, statuses, payment instructions, lines, totals,
      delivery or pickup, contact, and "Send my order number on WhatsApp"
- [x] "Buy now" on the product page (adds the chosen quantity, then straight to checkout)
- Decisions:
  - **Delivery area is picked, not guessed.** `POST /checkout/quote` takes a saved address or a zone id, not a typed
    address, and matching county/town to a zone in the browser would copy backend logic. Picking the area from the
    API's list shows the fee and days up front, and the order is placed with that same zone, so the quoted fee is
    the charged fee. Saved addresses use their own zone; one without a zone asks for an area.
  - **No contact details are stored in the browser.** Reloading the checkout starts the form again; the placed
    order is held in memory only, which is why guests confirm their phone number to see it after a reload.
  - The attempt key is a random value in sessionStorage (not a secret, not personal data), so a reload in the middle
    of an attempt still cannot create a second order.
  - Links to the order in the account and to order tracking arrive with those pages in Phase 8.

### Phase 8 — After the order ✅

- [x] Account menu with every section (My account, Orders, Addresses, Wishlist, Reviews, Notifications with the
      unread count, Settings); on phones it scrolls sideways and keeps the current section in view
- [x] `/account`: recent orders (latest three) and an "Edit" link to settings
- [x] `/account/orders`: lean rows (thumbnail, first item, badges, total), a status filter, "Show more orders"
- [x] `/account/orders/[number]` (the path order emails and notifications link to): details, delivery (courier,
      tracking reference and rider when the shop adds them), progress timeline, "Ask about this order" on WhatsApp,
      and "Cancel order" (when the API allows it) with an optional reason in a confirm dialog. An order not in the
      account offers tracking instead
- [x] `/track-order?number=` (the path guest emails link to): order number and phone number, then the same details
      and timeline
- [x] `/account/addresses`: add, edit, delete (confirm), make default; the delivery area is optional (the API
      matches it from county and town) and each card shows the area, fee and days
- [x] `/account/reviews`: status (waiting, published, not published), the shop's reply, edit (back to moderation)
      and delete; the star picker is shared with the product page
- [x] `/account/notifications`: unread first-class, open (marks read and follows the link, only within the shop),
      mark all as read, delete one, clear read, "Show older"
- [x] `/account/settings`: name, phone and email (a new email needs the current password and is confirmed by
      email); change password (other devices are signed out, this one stays signed in)
- [x] The order-received page links to the order in the account (signed in) or to tracking (guests)
- Notes: a 204 (delete) response is now handled by the API client; links in notifications are data from the API,
  so only paths inside the shop are followed.

### Phase 9 — Content and SEO ✅

- [x] `/delivery`: every zone (fee, days, towns, note, zone free-delivery threshold), the store-wide free threshold,
      pickup with address and hours, how it works and the payment instructions, all from the API
- [x] `/contact`: WhatsApp, call, email and visit cards, opening hours and quick help, all from settings (no contact
      form: the backend has no endpoint for one; WhatsApp is the primary channel)
- [x] `/returns`, `/privacy`, `/terms`: complete drafts describing what this shop and site actually do (no online
      payment, staff confirm payment, self-cancel while unpaid, the real cookies and browser storage). The return
      window and "last updated" date live in `lib/policies.ts`. **The shop must review the wording before launch.**
- [x] JSON-LD: AutoPartsStore in the root layout (contacts, address, socials, and opening hours parsed from the
      free-text settings; rows that cannot be read for certain are left out); BreadcrumbList from every breadcrumb
      trail; Product as before. All through `<JsonLd>`, which escapes `<`
- [x] `sitemap.xml` (hourly): static pages, categories with products, brands, makes, models and every active
      product (paged at the API's 100 maximum); `robots.txt` keeps account, cart, checkout, tracking, sign-in and
      `/api/` out
- [x] Staging: `NEXT_PUBLIC_NOINDEX=1` blocks everything in robots.txt and adds noindex to every page
- [x] Default share image (`opengraph-image`, from the store name and tagline); products without a photo fall back
      to it. Manifest with PNG icons (192, 512, maskable) and an Apple touch icon; home page canonical

### Phase 10 — Quality and launch ✅

- [x] Lighthouse (mobile) on home, catalogue, category and product pages: Performance 90–98, Accessibility 100,
      Best Practices 100, SEO 100. Accessibility and SEO also checked on cart, checkout, sign-in, tracking, delivery,
      contact, policies, categories, brands and car pages (100; noindex pages score lower on SEO by design).
- [x] Measured with real throttling (DevTools): LCP 1.7–1.8 s on slow 4G and 0.7–0.9 s on 4G, CLS ≤ 0.001; Home
      first-load JS 118 kB. Lighthouse's simulated estimate is 2.3–3.1 s on slow 4G. Demo products have no photos, so
      re-check with real product images before launch.
- [x] Fixes from the pass: a hidden "Products" heading keeps h1 → h2 → card h3 in catalogue grids and the wishlist;
      contact card titles are h2; brand, category and product pages always have a meta description; metadata is
      sent in the `<head>` for every visitor (`htmlLimitedBots`), not streamed into the body (Next 15 otherwise
      streams it even for Googlebot); heading fonts are no longer preloaded, so the body font and first images win
      the bandwidth on slow connections.
- [x] Playwright (`npm run test:e2e`, phone 375 px and desktop 1280 px): browse → cart → guest checkout with
      delivery → track (wrong phone refused); register → order → sign out and in by phone → order history →
      cancel. Products and delivery areas come from the API, not demo names. Refuses non-local
      targets unless `E2E_ALLOW_REMOTE=1` (they place orders).
- [x] CSP (see Security) and `X-Frame-Options`, production only
- [x] Deploy: `docker-compose.yml` (127.0.0.1:3300, joins the backend network, build pre-renders from the API),
      `scripts/deploy.sh` (checks the API, rebuilds, waits, prints rollback), `deploy/Caddyfile.carstore`,
      `.github/workflows/deploy.yml` (manual, CI first), `DEPLOY.md` with the go-live checklist
