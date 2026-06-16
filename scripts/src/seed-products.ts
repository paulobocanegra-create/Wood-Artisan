import { getUncachableStripeClient } from "./stripeClient";

interface SeedProduct {
  key: string;
  name: string;
  description: string;
  category: string;
  wood: string;
  dimensions: string;
  featured: boolean;
  image: string;
  unitAmount: number;
  currency: string;
}

const PRODUCTS: SeedProduct[] = [
  {
    key: "cyclades-coffee-table",
    name: "Cyclades Coffee Table",
    description:
      "A low, live-edge coffee table hand-shaped from a single slab of olive wood. Each piece keeps the natural curve of the tree, finished with hardwearing oil that deepens the grain over the years.",
    category: "Coffee Tables",
    wood: "Olive",
    dimensions: "110 x 60 x 38 cm",
    featured: true,
    image: "/images/products/cyclades-coffee-table.png",
    unitAmount: 48000,
    currency: "usd",
  },
  {
    key: "amalfi-coffee-table",
    name: "Amalfi Low Table",
    description:
      "Sleek and grounded, the Amalfi is built from solid walnut with hand-cut joinery and no visible hardware. A quiet centrepiece that ages beautifully.",
    category: "Coffee Tables",
    wood: "Walnut",
    dimensions: "120 x 65 x 36 cm",
    featured: false,
    image: "/images/products/amalfi-coffee-table.png",
    unitAmount: 62000,
    currency: "usd",
  },
  {
    key: "santorini-chair",
    name: "Santorini Chair",
    description:
      "A solid oak dining chair carved for comfort and built to last generations. The contoured seat and gently angled back are shaped entirely by hand.",
    category: "Chairs",
    wood: "Oak",
    dimensions: "45 x 52 x 88 cm",
    featured: true,
    image: "/images/products/santorini-chair.png",
    unitAmount: 24000,
    currency: "usd",
  },
  {
    key: "taverna-chair",
    name: "Taverna Chair",
    description:
      "Inspired by village taverna seating, this olive wood chair pairs a rush-woven seat with a sturdy carved frame. Rustic, honest, and endlessly comfortable.",
    category: "Chairs",
    wood: "Olive",
    dimensions: "46 x 50 x 86 cm",
    featured: false,
    image: "/images/products/taverna-chair.png",
    unitAmount: 26500,
    currency: "usd",
  },
  {
    key: "aegean-wall-relief",
    name: "Aegean Wall Relief",
    description:
      "A hand-carved wall panel in olive wood, its rippling surface echoing the waves of the Aegean. Mounts flush to the wall and catches light differently through the day.",
    category: "Wall Decor",
    wood: "Olive",
    dimensions: "80 x 40 x 4 cm",
    featured: true,
    image: "/images/products/aegean-wall-relief.png",
    unitAmount: 18500,
    currency: "usd",
  },
  {
    key: "coastline-wall-panel",
    name: "Coastline Wall Panel",
    description:
      "Built from reclaimed driftwood, each Coastline panel is a one-of-a-kind composition of weathered tones and textures gathered along the shore.",
    category: "Wall Decor",
    wood: "Reclaimed Wood",
    dimensions: "100 x 45 x 5 cm",
    featured: false,
    image: "/images/products/coastline-wall-panel.png",
    unitAmount: 22000,
    currency: "usd",
  },
  {
    key: "harbor-key-rack",
    name: "Harbor Key Rack",
    description:
      "A compact walnut key rack with solid brass hooks. Smooth to the touch and made to greet you at the door for decades.",
    category: "Key Hangers",
    wood: "Walnut",
    dimensions: "30 x 8 x 3 cm",
    featured: false,
    image: "/images/products/harbor-key-rack.png",
    unitAmount: 5800,
    currency: "usd",
  },
  {
    key: "grove-key-hanger",
    name: "Grove Key Hanger",
    description:
      "An organic, live-edge key hanger carved from olive wood with hand-shaped hooks. No two are exactly alike.",
    category: "Key Hangers",
    wood: "Olive",
    dimensions: "28 x 10 x 3 cm",
    featured: false,
    image: "/images/products/grove-key-hanger.png",
    unitAmount: 6400,
    currency: "usd",
  },
  {
    key: "portara-coat-rack",
    name: "Portara Coat Rack",
    description:
      "A freestanding oak coat rack with a turned column and branching pegs. Sturdy, sculptural, and a welcome in any entryway.",
    category: "Coat Racks",
    wood: "Oak",
    dimensions: "45 x 45 x 175 cm",
    featured: true,
    image: "/images/products/portara-coat-rack.png",
    unitAmount: 31000,
    currency: "usd",
  },
  {
    key: "mistral-wall-rack",
    name: "Mistral Wall Rack",
    description:
      "A wall-mounted walnut coat rack with a row of smooth wooden pegs. Minimal lines, rich grain, effortless to live with.",
    category: "Coat Racks",
    wood: "Walnut",
    dimensions: "70 x 12 x 5 cm",
    featured: false,
    image: "/images/products/mistral-wall-rack.png",
    unitAmount: 14500,
    currency: "usd",
  },
];

async function seed() {
  const stripe = await getUncachableStripeClient();

  // Look up existing products by our seed key so re-runs are idempotent.
  const existing = await stripe.products.search({
    query: `metadata['seedKey']:'1'`,
    limit: 1,
  }).catch(() => null);
  void existing;

  for (const p of PRODUCTS) {
    // Find an existing product with this seedKey.
    const search = await stripe.products.search({
      query: `metadata['seedKey']:'${p.key}'`,
      limit: 1,
    });

    const metadata: Record<string, string> = {
      seedKey: p.key,
      category: p.category,
      wood: p.wood,
      dimensions: p.dimensions,
      featured: p.featured ? "true" : "false",
      image: p.image,
    };

    let productId: string;

    if (search.data.length > 0) {
      const product = search.data[0];
      productId = product.id;
      await stripe.products.update(productId, {
        name: p.name,
        description: p.description,
        active: true,
        metadata,
      });
      console.log(`Updated product: ${p.name} (${productId})`);
    } else {
      const product = await stripe.products.create({
        name: p.name,
        description: p.description,
        metadata,
      });
      productId = product.id;
      console.log(`Created product: ${p.name} (${productId})`);
    }

    // Ensure there is an active price with the desired amount.
    const prices = await stripe.prices.list({
      product: productId,
      active: true,
      limit: 100,
    });

    const matching = prices.data.find(
      (pr) =>
        pr.unit_amount === p.unitAmount &&
        pr.currency === p.currency &&
        pr.type === "one_time",
    );

    let priceId: string;
    if (matching) {
      priceId = matching.id;
      console.log(`  Price exists: ${priceId}`);
    } else {
      // Deactivate stale prices, then create the new one.
      for (const pr of prices.data) {
        await stripe.prices.update(pr.id, { active: false });
      }
      const price = await stripe.prices.create({
        product: productId,
        unit_amount: p.unitAmount,
        currency: p.currency,
      });
      priceId = price.id;
      console.log(`  Created price: ${priceId}`);
    }

    await stripe.products.update(productId, { default_price: priceId });
  }

  console.log(`\nSeeded ${PRODUCTS.length} products.`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
