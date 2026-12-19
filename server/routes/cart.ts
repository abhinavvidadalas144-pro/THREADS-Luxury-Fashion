import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.ts';
import { requireAuth } from '../middleware/auth.ts';

export const cartRouter = Router();
cartRouter.use(requireAuth);

const addSchema = z.object({
  productId: z.string().trim().min(1),
  color: z.string().trim().min(1),
  size: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(10).default(1),
});

const updateSchema = z.object({
  quantity: z.number().int().min(0).max(10),
});

const mergeSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        selectedColor: z.string().trim().min(1),
        selectedSize: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .max(50),
});

export function buildCartPayload(userId: number) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT
      ci.id AS cart_item_id,
      ci.product_id,
      ci.variant_id,
      ci.quantity,
      p.slug,
      p.name,
      p.price_cents,
      pv.color_name,
      pv.size,
      pv.stock,
      (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order ASC, id ASC LIMIT 1) AS image_url
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    JOIN product_variants pv ON pv.id = ci.variant_id
    WHERE ci.user_id = ? AND p.is_active = 1
    ORDER BY ci.id ASC
  `).all(userId) as {
    cart_item_id: number;
    product_id: string;
    variant_id: number;
    quantity: number;
    slug: string;
    name: string;
    price_cents: number;
    color_name: string;
    size: string;
    stock: number;
    image_url: string | null;
  }[];

  const items = rows.map((r) => ({
    id: r.cart_item_id,
    productId: r.product_id,
    variantId: r.variant_id,
    slug: r.slug,
    name: r.name,
    price: Math.round(r.price_cents / 100),
    selectedColor: r.color_name,
    selectedSize: r.size,
    quantity: r.quantity,
    stock: r.stock,
    imageUrl: r.image_url || '',
  }));

  const subtotalCents = rows.reduce((sum, r) => sum + r.price_cents * r.quantity, 0);
  const count = rows.reduce((sum, r) => sum + r.quantity, 0);

  return {
    items,
    count,
    subtotal: Math.round(subtotalCents / 100),
  };
}

cartRouter.get('/', (req, res) => {
  res.json(buildCartPayload(req.user!.id));
});

cartRouter.post('/', (req, res) => {
  const parsed = addSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid cart item.' });
    return;
  }

  const { productId, color, size, quantity } = parsed.data;
  const db = getDb();

  const variant = db.prepare(`
    SELECT pv.id, pv.stock, p.is_active
    FROM product_variants pv
    JOIN products p ON p.id = pv.product_id
    WHERE pv.product_id = ? AND pv.color_name = ? AND pv.size = ?
  `).get(productId, color, size) as { id: number; stock: number; is_active: number } | undefined;

  if (!variant || !variant.is_active) {
    res.status(404).json({ error: 'Selected product variant is unavailable.' });
    return;
  }

  const existing = db.prepare(`
    SELECT id, quantity FROM cart_items WHERE user_id = ? AND variant_id = ?
  `).get(req.user!.id, variant.id) as { id: number; quantity: number } | undefined;

  const nextQty = (existing?.quantity || 0) + quantity;
  if (nextQty > variant.stock) {
    res.status(400).json({ error: `Only ${variant.stock} unit(s) available in stock for ${color} / ${size}.` });
    return;
  }
  if (nextQty > 10) {
    res.status(400).json({ error: 'Maximum quantity of 10 per item reached.' });
    return;
  }

  if (existing) {
    db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
      nextQty,
      existing.id
    );
  } else {
    db.prepare(`
      INSERT INTO cart_items (user_id, product_id, variant_id, quantity)
      VALUES (?, ?, ?, ?)
    `).run(req.user!.id, productId, variant.id, quantity);
  }

  res.status(201).json(buildCartPayload(req.user!.id));
});

cartRouter.patch('/:itemId', (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    res.status(400).json({ error: 'Invalid cart item id.' });
    return;
  }

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Quantity must be between 0 and 10.' });
    return;
  }

  const db = getDb();
  const row = db.prepare(`
    SELECT ci.id, pv.stock
    FROM cart_items ci
    JOIN product_variants pv ON pv.id = ci.variant_id
    WHERE ci.id = ? AND ci.user_id = ?
  `).get(itemId, req.user!.id) as { id: number; stock: number } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }

  if (parsed.data.quantity === 0) {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(itemId, req.user!.id);
  } else {
    if (parsed.data.quantity > row.stock) {
      res.status(400).json({ error: `Only ${row.stock} unit(s) available in stock.` });
      return;
    }
    db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?").run(
      parsed.data.quantity,
      itemId,
      req.user!.id
    );
  }

  res.json(buildCartPayload(req.user!.id));
});

cartRouter.delete('/:itemId', (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    res.status(400).json({ error: 'Invalid cart item id.' });
    return;
  }
  getDb().prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(itemId, req.user!.id);
  res.json(buildCartPayload(req.user!.id));
});

cartRouter.post('/merge', (req, res) => {
  const parsed = mergeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid merge payload.' });
    return;
  }

  const db = getDb();
  for (const item of parsed.data.items) {
    const variant = db.prepare(`
      SELECT pv.id, pv.stock, p.is_active
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      WHERE pv.product_id = ? AND pv.color_name = ? AND pv.size = ?
    `).get(item.productId, item.selectedColor, item.selectedSize) as
      | { id: number; stock: number; is_active: number }
      | undefined;

    if (!variant || !variant.is_active || variant.stock <= 0) continue;

    const existing = db.prepare(`
      SELECT id, quantity FROM cart_items WHERE user_id = ? AND variant_id = ?
    `).get(req.user!.id, variant.id) as { id: number; quantity: number } | undefined;

    const nextQty = Math.min(10, variant.stock, (existing?.quantity || 0) + item.quantity);
    if (nextQty <= 0) continue;

    if (existing) {
      db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
        nextQty,
        existing.id
      );
    } else {
      db.prepare(`
        INSERT INTO cart_items (user_id, product_id, variant_id, quantity)
        VALUES (?, ?, ?, ?)
      `).run(req.user!.id, item.productId, variant.id, nextQty);
    }
  }

  res.json(buildCartPayload(req.user!.id));
});
