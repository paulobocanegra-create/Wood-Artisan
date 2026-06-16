# Geppetto

An e-commerce storefront selling handmade Mediterranean woodwork (coffee tables, chairs, wall decor, key hangers, coat racks) with real Stripe checkout and guest (no-auth) ordering.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/geppetto/` — React + Vite storefront (home, shop, product detail, cart, checkout success/cancel). Cart state is client-side via context + localStorage. Product images live in `public/images/`.
- `artifacts/api-server/` — Express API. `routes/catalog.ts` (products/categories/summary), `routes/checkout.ts` (Stripe Checkout), `storage.ts` (reads the synced `stripe.*` tables), `stripeClient.ts`, `webhookHandlers.ts`, `index.ts` (startup: migrations → sync → webhook → backfill).
- `lib/api-spec/openapi.yaml` — source-of-truth API contract; codegen produces hooks (`@workspace/api-client-react`) and Zod schemas (`@workspace/api-zod`).
- `scripts/src/seed-products.ts` — idempotent product/price seeding into Stripe.
- Product catalog source of truth is **Stripe** (products + prices), mirrored into a local Postgres `stripe` schema by `stripe-replit-sync`.

## Architecture decisions

- Catalog is stored in Stripe and read locally from the synced `stripe` schema — no custom product tables. Product metadata (category, wood, dimensions, featured, image path) is stored in Stripe product `metadata`.
- Product images are decoupled from Stripe: only relative paths are stored in metadata; the files are served from the storefront's `public/` folder.
- Real Stripe-hosted Checkout (`mode: payment`) using Stripe `price` IDs. Guest checkout — no auth.
- Stripe redirect (success/cancel) origin is derived from `PUBLIC_APP_URL`/`REPLIT_DOMAINS`, never the request `Host` header.

## Product

Customers browse handmade Mediterranean woodwork by category, view product details, add items to a cart, and check out via Stripe-hosted checkout as a guest. The confirmation page reads order details back from the Stripe checkout session.

## User preferences

- No emojis in the UI.
- Guest checkout only (no authentication).

## Gotchas

- See `.agents/memory/stripe-replit-sync.md` for the three non-obvious `stripe-replit-sync` traps (must externalize it in esbuild or migrations create 0 tables; `syncBackfill` needs `{ object: "all" }`; connector key is `settings.secret`).
- After changing the catalog in Stripe, restart the api-server to re-run backfill (or rely on the managed webhook for incremental updates).
- Run the seed script before first launch: `pnpm --filter @workspace/scripts run seed-products`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
