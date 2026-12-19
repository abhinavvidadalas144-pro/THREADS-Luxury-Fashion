import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.ts';
import { requireAdmin } from '../middleware/auth.ts';
import { hydrateProducts } from '../utils/catalog.ts';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().min(2).max(140),
  price: z.number().positive().max(50000),
  category: z.string().trim().min(2).max(60),
  gender: z.enum(['men', 'women', 'unisex']),
  collections: z.array(z.string().trim()).default(['new-arrivals']),
  isNewArrival: z.boolean().default(true),
  material: z.string().trim().max(240).default(''),
  origin: z.string().trim().max(160).default(''),
  description: z.string().trim().max(1200).default(''),
  fitNotes: z.string().trim().max(400).default(''),
  careNotes: z.string().trim().max(400).default(''),
  imageUrl: z.string().trim().min(1).max(300).default('/assets/products/prod-01.jpg'),
  colorName: z.string().trim().min(1).max(60).default('Obsidian'),
  colorHex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default('#151617'),
  sizes: z.array(z.string().trim().min(1)).min(1).default(['S', 'M', 'L']),
  stockPerSize: z.number().int().min(0).max(500).default(10),
});

const productUpdateSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  subtitle: z.string().trim().min(2).max(140).optional(),
  price: z.number().positive().max(50000).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  gender: z.enum(['men', 'women', 'unisex']).optional(),
  isNewArrival: z.boolean().optional(),
  isActive: z.boolean().optional(),
  description: z.string().trim().max(1200).optional(),
});

const categorySchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().default(''),
});

const orderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
});

adminRouter.get('/stats', (_req, res) => {
  const db = getDb();
  const productCount = (db.prepare('SELECT COUNT(*) AS c FROM products WHERE is_active = 1').get() as { c: number }).c;
  const customerCount = (db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'").get() as { c: number }).c;
  const orderStats = db
    .prepare("SELECT COUNT(*) AS count, COALESCE(SUM(total_cents), 0) AS revenue_cents FROM orders WHERE status != 'cancelled'")
    .get() as { count: number; revenue_cents: number };
  const lowStockCount = (db.prepare('SELECT COUNT(*) AS c FROM product_variants WHERE stock <= 3').get() as { c: number }).c;

  res.json({
    stats: {
      activeProducts: productCount,
      customers: customerCount,
      totalOrders: orderStats.count,
      totalRevenue: Math.round(orderStats.revenue_cents / 100),
      lowStockVariants: lowStockCount,
    },
  });
});

adminRouter.get('/products', (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM products ORDER BY created_at DESC, id ASC').all() as Parameters<typeof hydrateProducts>[0];
  res.json({ products: hydrateProducts(rows) });
});

adminRouter.post('/products', (req, res) => {
  const parsed = productCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product payload.' });
    return;
  }

  const d = parsed.data;
  const db = getDb();

  const catExists = db.prepare('SELECT slug FROM categories WHERE slug = ?').get(d.category);
  if (!catExists) {
    res.status(400).json({ error: 'Category does not exist.' });
    return;
  }

  const slugBase = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const suffix = crypto.randomBytes(2).toString('hex');
  const id = `prod-${suffix}`;
  const slug = `${slugBase}-${suffix}`;

  db.exec('BEGIN IMMEDIATE;');
  try {
    db.prepare(`
      INSERT INTO products (
        id, slug, name, subtitle, price_cents, category_slug, gender,
        collections_json, is_new_arrival, material, origin, description,
        fit_notes, care_notes, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      slug,
      d.name,
      d.subtitle,
      Math.round(d.price * 100),
      d.category,
      d.gender,
      JSON.stringify(d.collections),
      d.isNewArrival ? 1 : 0,
      d.material,
      d.origin,
      d.description,
      d.fitNotes,
      d.careNotes
    );

    db.prepare('INSERT INTO product_images (product_id, url, sort_order) VALUES (?, ?, 0)').run(
      id,
      d.imageUrl
    );

    const insVar = db.prepare(`
      INSERT INTO product_variants (product_id, color_name, color_hex, size, sku, stock)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const sz of d.sizes) {
      insVar.run(id, d.colorName, d.colorHex, sz, `TH-${id.toUpperCase()}-${sz}`, d.stockPerSize);
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(400).json({ error: (err as Error).message || 'Could not create product.' });
    return;
  }

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Parameters<typeof hydrateProducts>[0][number];
  res.status(201).json({ product: hydrateProducts([created])[0] });
});

adminRouter.patch('/products/:id', (req, res) => {
  const parsed = productUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product update.' });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as
    | Parameters<typeof hydrateProducts>[0][number]
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE products SET
      name = ?,
      subtitle = ?,
      price_cents = ?,
      category_slug = ?,
      gender = ?,
      is_new_arrival = ?,
      is_active = ?,
      description = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.name ?? existing.name,
    d.subtitle ?? existing.subtitle,
    d.price !== undefined ? Math.round(d.price * 100) : existing.price_cents,
    d.category ?? existing.category_slug,
    d.gender ?? existing.gender,
    d.isNewArrival !== undefined ? (d.isNewArrival ? 1 : 0) : existing.is_new_arrival,
    d.isActive !== undefined ? (d.isActive ? 1 : 0) : existing.is_active,
    d.description ?? existing.description,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as Parameters<typeof hydrateProducts>[0][number];
  res.json({ product: hydrateProducts([updated])[0] });
});

adminRouter.delete('/products/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ ok: true });
});

adminRouter.get('/categories', (_req, res) => {
  const categories = getDb().prepare('SELECT * FROM categories ORDER BY id ASC').all();
  res.json({ categories });
});

adminRouter.post('/categories', (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category.' });
    return;
  }
  const db = getDb();
  try {
    const resIns = db.prepare('INSERT INTO categories (slug, name, description) VALUES (?, ?, ?)').run(
      parsed.data.slug,
      parsed.data.name,
      parsed.data.description
    );
    res.status(201).json({ id: Number(resIns.lastInsertRowid), ...parsed.data });
  } catch {
    res.status(409).json({ error: 'Category slug already exists.' });
  }
});

adminRouter.get('/customers', (_req, res) => {
  const rows = getDb()
    .prepare(`
      SELECT
        u.id, u.email, u.full_name, u.phone, u.role, u.email_verified, u.created_at,
        COUNT(o.id) AS order_count,
        COALESCE(SUM(o.total_cents), 0) AS total_spent_cents
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.id DESC
    `)
    .all() as {
    id: number;
    email: string;
    full_name: string;
    phone: string;
    role: string;
    email_verified: number;
    created_at: string;
    order_count: number;
    total_spent_cents: number;
  }[];

  res.json({
    customers: rows.map((r) => ({
      id: r.id,
      email: r.email,
      fullName: r.full_name,
      phone: r.phone,
      role: r.role,
      emailVerified: Boolean(r.email_verified),
      createdAt: r.created_at,
      orderCount: r.order_count,
      totalSpent: Math.round(r.total_spent_cents / 100),
    })),
  });
});

adminRouter.get('/orders', (_req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT o.*, u.email AS customer_email, u.full_name AS customer_name
    FROM orders o
    JOIN users u ON u.id = o.user_id
    ORDER BY o.id DESC
  `).all() as Record<string, unknown>[];

  const getItems = db.prepare('SELECT product_name, color_name, size, quantity, line_total_cents FROM order_items WHERE order_id = ?');

  res.json({
    orders: rows.map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      customerEmail: o.customer_email,
      customerName: o.customer_name,
      status: o.status,
      total: Math.round((o.total_cents as number) / 100),
      createdAt: o.created_at,
      items: getItems.all(o.id as number),
    })),
  });
});

adminRouter.patch('/orders/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const parsed = orderStatusSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Invalid order status update.' });
    return;
  }

  const result = getDb()
    .prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(parsed.data.status, id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  res.json({ ok: true, status: parsed.data.status });
});
