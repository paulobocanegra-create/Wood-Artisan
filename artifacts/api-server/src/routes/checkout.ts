import { Router, type IRouter } from "express";
import { CreateCheckoutBody } from "@workspace/api-zod";
import { getUncachableStripeClient } from "../stripeClient";

const router: IRouter = Router();

/**
 * Resolves the trusted app origin for Stripe redirect URLs. Prefers explicit
 * configuration / the Replit-provided domain over the request Host header,
 * which is attacker-controlled on direct API calls.
 */
function getBaseUrl(req: { get: (name: string) => string | undefined }): string {
  const configured = process.env.PUBLIC_APP_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const replitDomain = process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
  if (replitDomain) {
    return `https://${replitDomain}`;
  }

  const host = req.get("host") ?? "localhost";
  const proto =
    host.includes("localhost") || host.startsWith("127.") ? "http" : "https";
  return `${proto}://${host}`;
}

router.post("/checkout", async (req, res) => {
  const parsed = CreateCheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid checkout request" });
    return;
  }

  const { items } = parsed.data;
  const baseUrl = getBaseUrl(req);
  const stripe = await getUncachableStripeClient();

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: items.map((item) => ({
        price: item.priceId,
        quantity: item.quantity,
      })),
      shipping_address_collection: {
        allowed_countries: [
          "US",
          "CA",
          "GB",
          "IE",
          "FR",
          "ES",
          "IT",
          "PT",
          "GR",
          "DE",
          "NL",
          "BE",
          "AU",
        ],
      },
      phone_number_collection: { enabled: true },
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/cancel`,
    });

    if (!session.url) {
      res.status(400).json({ error: "Could not create checkout session" });
      return;
    }

    res.json({ url: session.url });
  } catch (err) {
    req.log.error({ err }, "Failed to create checkout session");
    res.status(400).json({ error: "Could not create checkout session" });
  }
});

router.get("/checkout/session/:sessionId", async (req, res) => {
  const stripe = await getUncachableStripeClient();

  try {
    const session = await stripe.checkout.sessions.retrieve(
      req.params.sessionId,
      { expand: ["line_items"] },
    );

    const lines = (session.line_items?.data ?? []).map((li) => ({
      name: li.description ?? "Item",
      quantity: li.quantity ?? 1,
      amountTotal: li.amount_total ?? 0,
    }));

    res.json({
      status: session.status ?? "unknown",
      paymentStatus: session.payment_status ?? "unknown",
      customerEmail:
        session.customer_details?.email ?? session.customer_email ?? null,
      amountTotal: session.amount_total ?? null,
      currency: session.currency ?? "usd",
      lines,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to retrieve checkout session");
    res.status(404).json({ error: "Order not found" });
  }
});

export default router;
