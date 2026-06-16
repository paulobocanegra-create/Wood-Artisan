import { runMigrations } from "stripe-replit-sync";
import app from "./app";
import { logger } from "./lib/logger";
import { getStripeSync } from "./stripeClient";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required for the Stripe integration.");
  }

  // 1. Create the stripe schema and tables (idempotent).
  await runMigrations({ databaseUrl });
  logger.info("Stripe schema ready");

  // 2. StripeSync instance (after migrations).
  const stripeSync = await getStripeSync();

  // 3. Managed webhook for keeping data in sync. Non-fatal: a transient
  //    failure here should not prevent the API from serving catalog reads.
  try {
    const webhookBaseUrl = `https://${process.env.REPLIT_DOMAINS?.split(",")[0]}`;
    await stripeSync.findOrCreateManagedWebhook(
      `${webhookBaseUrl}/api/stripe/webhook`,
    );
    logger.info("Stripe managed webhook configured");
  } catch (err) {
    logger.error({ err }, "Failed to configure Stripe managed webhook");
  }

  // 4. Backfill existing Stripe data (non-blocking).
  stripeSync
    .syncBackfill({ object: "all" })
    .then(() => logger.info("Stripe data synced"))
    .catch((err) => logger.error({ err }, "Error syncing Stripe data"));
}

await initStripe();

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
