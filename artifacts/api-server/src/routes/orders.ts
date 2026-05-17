import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, cartItemsTable, ordersTable } from "@workspace/db";
import { CreateOrderBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionId, email, name, address } = parsed.data;

  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.sessionId, sessionId));

  if (items.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const formattedItems = items.map(item => ({
    ...item,
    price: parseFloat(item.price),
  }));

  const total = formattedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const [order] = await db.insert(ordersTable).values({
    sessionId,
    email,
    name,
    address,
    items: formattedItems,
    total: total.toString(),
    status: "confirmed",
  }).returning();

  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  res.status(201).json({
    ...order,
    total: parseFloat(order.total),
    createdAt: order.createdAt.toISOString(),
    items: formattedItems,
  });
});

export default router;
