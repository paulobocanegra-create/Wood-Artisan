import { Router, type IRouter } from "express";
import { ListProductsQueryParams } from "@workspace/api-zod";
import { storage } from "../storage";

const router: IRouter = Router();

router.get("/products/featured", async (_req, res) => {
  const products = await storage.listFeaturedProducts();
  res.json(products);
});

router.get("/products", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const products = await storage.listProducts(parsed.data.category);
  res.json(products);
});

router.get("/products/:id", async (req, res) => {
  const product = await storage.getProduct(req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

router.get("/categories", async (_req, res) => {
  const categories = await storage.listCategories();
  res.json(categories);
});

router.get("/catalog/summary", async (_req, res) => {
  const summary = await storage.getCatalogSummary();
  res.json(summary);
});

export default router;
