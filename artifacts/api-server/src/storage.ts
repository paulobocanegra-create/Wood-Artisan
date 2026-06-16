import { sql } from "drizzle-orm";
import { db } from "@workspace/db";

export interface Product {
  id: string;
  name: string;
  description: string | null;
  images: string[];
  category: string | null;
  wood: string | null;
  dimensions: string | null;
  featured: boolean;
  priceId: string;
  unitAmount: number;
  currency: string;
}

export interface Category {
  name: string;
  count: number;
}

export interface CatalogSummary {
  totalProducts: number;
  totalCategories: number;
  minPrice: number | null;
  maxPrice: number | null;
  currency: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function toProduct(row: any): Product {
  const metadata = (row.metadata ?? {}) as Record<string, string>;

  // Product images are stored as relative paths in metadata (image, image2,
  // image3) so they can be served from the frontend's public folder without
  // depending on externally hosted Stripe image URLs.
  const metaImages = [metadata.image, metadata.image2, metadata.image3].filter(
    (x): x is string => typeof x === "string" && x.length > 0,
  );
  const rawImages = row.images;
  const stripeImages: string[] = Array.isArray(rawImages)
    ? rawImages.filter((x: unknown): x is string => typeof x === "string")
    : [];
  const images = metaImages.length > 0 ? metaImages : stripeImages;

  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    description: row.description ?? null,
    images,
    category: metadata.category ?? null,
    wood: metadata.wood ?? null,
    dimensions: metadata.dimensions ?? null,
    featured: metadata.featured === "true",
    priceId: String(row.price_id),
    unitAmount: Number(row.unit_amount ?? 0),
    currency: String(row.currency ?? "usd"),
  };
}

/**
 * Selects one active price per active product (preferring the product's
 * default_price), returning the joined product + price row.
 */
const productWithPriceQuery = (where: ReturnType<typeof sql>) => sql`
  SELECT id, name, description, images, metadata, price_id, unit_amount, currency
  FROM (
    SELECT
      p.id,
      p.name,
      p.description,
      p.images,
      p.metadata,
      pr.id AS price_id,
      pr.unit_amount,
      pr.currency,
      ROW_NUMBER() OVER (
        PARTITION BY p.id
        ORDER BY (pr.id = p.default_price) DESC NULLS LAST, pr.unit_amount ASC
      ) AS rn
    FROM stripe.products p
    JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
    WHERE p.active = true ${where}
  ) ranked
  WHERE rn = 1
  ORDER BY name ASC
`;

export class Storage {
  async listProducts(category?: string): Promise<Product[]> {
    const where = category
      ? sql`AND p.metadata->>'category' = ${category}`
      : sql``;
    const result = await db.execute(productWithPriceQuery(where));
    return result.rows.map(toProduct);
  }

  async listFeaturedProducts(): Promise<Product[]> {
    const result = await db.execute(
      productWithPriceQuery(sql`AND p.metadata->>'featured' = 'true'`),
    );
    return result.rows.map(toProduct);
  }

  async getProduct(id: string): Promise<Product | null> {
    const result = await db.execute(
      productWithPriceQuery(sql`AND p.id = ${id}`),
    );
    const row = result.rows[0];
    return row ? toProduct(row) : null;
  }

  async listCategories(): Promise<Category[]> {
    const result = await db.execute(sql`
      SELECT
        p.metadata->>'category' AS name,
        COUNT(*)::int AS count
      FROM stripe.products p
      WHERE p.active = true AND p.metadata->>'category' IS NOT NULL
      GROUP BY p.metadata->>'category'
      ORDER BY name ASC
    `);
    return result.rows.map((row: any) => ({
      name: String(row.name),
      count: Number(row.count),
    }));
  }

  async getCatalogSummary(): Promise<CatalogSummary> {
    const result = await db.execute(sql`
      SELECT
        COUNT(DISTINCT p.id)::int AS total_products,
        COUNT(DISTINCT p.metadata->>'category')::int AS total_categories,
        MIN(pr.unit_amount) AS min_price,
        MAX(pr.unit_amount) AS max_price,
        (array_agg(pr.currency))[1] AS currency
      FROM stripe.products p
      JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
      WHERE p.active = true
    `);
    const row: any = result.rows[0] ?? {};
    return {
      totalProducts: Number(row.total_products ?? 0),
      totalCategories: Number(row.total_categories ?? 0),
      minPrice: row.min_price == null ? null : Number(row.min_price),
      maxPrice: row.max_price == null ? null : Number(row.max_price),
      currency: String(row.currency ?? "usd"),
    };
  }
}

export const storage = new Storage();
