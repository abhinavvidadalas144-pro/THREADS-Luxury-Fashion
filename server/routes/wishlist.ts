import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.ts';
import { requireAuth } from '../middleware/auth.ts';

export const wishlistRouter = Router();
wishlistRouter.use(requireAuth);

const toggleSchema = z.object({
  productId: z.string().trim().min(1),
});

function getWishlistIds(userId: number): string[] {
  const rows = getDb()
    .prepare('SELECT product_id FROM wishlist_items WHERE user_id = ? ORDER BY id DESC')
    .all(userId) as { product_id: string }[];
  return rows.map((r) => r.product_id);
}

wishlistRouter.get('/', (req, res) => {
  res.json({ productIds: getWishlistIds(req.user!.id) });
});

wishlistRouter.post('/toggle', (req, res) => {
  const parsed = toggleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Product ID is required.' });
    return;
  }

  const db = getDb();
  const product = db.prepare('SELECT id FROM products WHERE id = ? AND is_active = 1').get(parsed.data.productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?').get(
    req.user!.id,
    parsed.data.productId
  ) as { id: number } | undefined;

  let saved: boolean;
  if (existing) {
    db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(existing.id);
    saved = false;
  } else {
    db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(
      req.user!.id,
      parsed.data.productId
    );
    saved = true;
  }

  res.json({ saved, productIds: getWishlistIds(req.user!.id) });
});
