---
name: stripe-replit-sync integration gotchas
description: Non-obvious traps when using stripe-replit-sync + the Stripe connector in a bundled (esbuild) server.
---

# stripe-replit-sync gotchas

Three traps cost multiple attempts each. None are obvious from reading our own code.

## 1. Must externalize `stripe-replit-sync` in esbuild
`runMigrations` loads its SQL migration files via `path.resolve(__dirname, "./migrations")`.
When esbuild bundles the package into the server output, `__dirname` becomes the
server's `dist/` dir, so the migrations folder is not found.

**Symptom (silent!):** startup logs "Stripe schema ready", the `stripe` schema is
created, but it has **zero tables**. Later calls fail with `relation "stripe.accounts" does not exist`.

**Fix:** add `"stripe-replit-sync"` to the esbuild `external` array in `build.mjs`.
At runtime Node resolves it from `node_modules`, so `__dirname` points at the real
package dir with `./migrations`.

## 2. `syncBackfill()` with no args is a no-op
`syncBackfill(params)` defaults `object` to a function reference (not `"all"`), so the
internal switch matches no case and syncs nothing — no error, just empty tables.

**Fix:** always call `stripeSync.syncBackfill({ object: "all" })`.

## 3. Stripe connector settings key is `secret`, not `secret_key`
The Replit Stripe connector exposes the API key under `settings.secret`. There is no
`secret_key` and no `webhook_secret` field. The managed webhook secret is read from the
`stripe._managed_webhooks` DB table after `findOrCreateManagedWebhook`, so passing an
empty `stripeWebhookSecret` to the sync constructor is fine.

## Other
- `runMigrations({ databaseUrl })` hardcodes schema `"stripe"`; no schema option.
- Webhook route must use `express.raw` and be registered BEFORE `express.json()`.
- For Stripe redirect (success/cancel) URLs, derive the origin from `REPLIT_DOMAINS`
  (or `PUBLIC_APP_URL`), never the request `Host` header — Host is attacker-controlled.
