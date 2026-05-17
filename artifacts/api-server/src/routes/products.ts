import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  GetProductParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, search } = parsed.data;
  const conditions: SQL[] = [];

  if (category) {
    conditions.push(eq(productsTable.category, category));
  }
  if (search) {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }

  const products = conditions.length > 0
    ? await db.select().from(productsTable).where(and(...conditions))
    : await db.select().from(productsTable);

  res.json(products.map(p => ({
    ...p,
    price: parseFloat(p.price),
  })));
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.featured, true));

  res.json(products.map(p => ({
    ...p,
    price: parseFloat(p.price),
  })));
});

router.get("/products/categories", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable);

  const counts: Record<string, number> = {};
  for (const p of products) {
    counts[p.category] = (counts[p.category] || 0) + 1;
  }

  const categories = Object.entries(counts).map(([name, count]) => ({ name, count }));
  res.json(categories);
});

router.get("/store/stats", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable);

  const categories = new Set(products.map(p => p.category));
  const featured = products.filter(p => p.featured);

  res.json({
    totalProducts: products.length,
    totalCategories: categories.size,
    featuredCount: featured.length,
  });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = GetProductParams.safeParse({ id: raw });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, parsed.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({ ...product, price: parseFloat(product.price) });
});

export default router;
