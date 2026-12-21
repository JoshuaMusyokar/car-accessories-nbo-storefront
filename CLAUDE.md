# Car Accessories NBO — Storefront (rules for Claude Code sessions)

Customer-facing shop for Car Accessories NBO (Nairobi, Kenya): browse, search, cart, checkout, order tracking and
customer accounts. Consumes the public and customer endpoints of `car-accessories-nbo-backend` (`/api/v1`).
Most visitors are on phones, often on slow or flaky mobile data.

**The design is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): stack, design system, pages, data and auth flow,
and the phased roadmap with progress checkboxes. Read it before starting work, and tick items off as they land.**
The backend's contract (DTOs, errors, rules) is its own `docs/ARCHITECTURE.md`; when this app and the backend
disagree, the backend wins and the difference is raised, not papered over.

## Rules

- Work phase by phase as in the roadmap. No admin features here (that is `car-accessories-nbo-admin`).
- **Mobile first**: design at 375 px, then 768 and 1280. Tap targets at least 44 px. No hover-only interactions.
- Server Components by default; `"use client"` only for interactive leaves, and say why in a comment when it is
  not obvious.
- All API calls go through `lib/api/*`. Components never call `fetch` directly. DTO types live in `lib/api/types.ts`
  and mirror the backend mappers exactly; never invent a field.
- **No business logic in the client**: prices, discounts, stock states, totals, delivery fees and coupon results come
  from the API. The client formats them; it never recomputes them.
- **No payment integration** of any kind (no M-Pesa prompt, no card form). Checkout shows the store's
  `paymentInstructions` text; staff mark orders paid in the admin.
- No hardcoded business details (phone, WhatsApp, address, hours, socials, delivery fees): always from
  `GET /settings/public`, `GET /checkout/options` or `GET /delivery/zones`.
- Access tokens live in memory only. Refresh happens through the same-origin relay (`app/api/auth/[...path]`);
  nothing sensitive goes into localStorage (only the guest cart token and the saved "My car").
- Every data-driven view has loading (skeleton matching the layout), empty, error (with retry) and success states.
- Accessibility: WCAG 2.2 AA, visible focus, labels on every input, errors announced, one `h1` per page.
- Keep dependencies to those in the architecture doc; add one only in the phase that needs it and say why.
- Before calling a step done: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` and
  `npm run build` pass, and the page is checked at 375 px and 1280 px.
