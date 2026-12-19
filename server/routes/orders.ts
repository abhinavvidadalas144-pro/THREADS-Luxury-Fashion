import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.ts';
import { requireAuth } from '../middleware/auth.ts';

export const ordersRouter = Router();
ordersRouter.use(requireAuth);

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  line1: z.string().trim().min(3).max(160),
  line2: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(2).max(30),
  country: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(40).optional().default(''),
  isDefault: z.boolean().optional().default(false),
});

const checkoutSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(120),
    line1: z.string().trim().min(3).max(160),
    line2: z.string().trim().max(120).optional().default(''),
    city: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(2).max(30),
    country: z.string().trim().min(2).max(80),
    phone: z.string().trim().max(40).optional().default(''),
  }),
  saveAddress: z.boolean().optional().default(false),
  promoCode: z.string().trim().max(40).optional().default(''),
  simulateOutcome: z.enum(['succeed', 'fail']).default('succeed'),
});

// --- Addresses ---
ordersRouter.get('/addresses', (req, res) => {
  const rows = getDb()
    .prepare(
      'SELECT id, full_name, line1, line2, city, postal_code, country, phone, is_default FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC'
    )
    .all(req.user!.id) as {
    id: number;
    full_name: string;
    line1: string;
    line2: string;
    city: string;
    postal_code: string;
    country: string;
    phone: string;
    is_default: number;
  }[];

  res.json({
    addresses: rows.map((a) => ({
      id: a.id,
      fullName: a.full_name,
      line1: a.line1,
      line2: a.line2,
      city: a.city,
      postalCode: a.postal_code,
      country: a.country,
      phone: a.phone,
      isDefault: Boolean(a.is_default),
    })),
  });
});

ordersRouter.post('/addresses', (req, res) => {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid address.' });
    return;
  }
  const db = getDb();
  const d = parsed.data;
  if (d.isDefault) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  }
  const result = db.prepare(`
    INSERT INTO addresses (user_id, full_name, line1, line2, city, postal_code, country, phone, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user!.id, d.fullName, d.line1, d.line2, d.city, d.postalCode, d.country, d.phone, d.isDefault ? 1 : 0);

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

ordersRouter.delete('/addresses/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid address id.' });
    return;
  }
  getDb().prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, req.user!.id);
  res.json({ ok: true });
});

// --- Checkout & Orders ---
ordersRouter.post('/checkout', (req, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid checkout details.' });
    return;
  }

  const db = getDb();
  const { shippingAddress, saveAddress, promoCode, simulateOutcome } = parsed.data;

  const cartRows = db.prepare(`
    SELECT
      ci.id AS cart_item_id,
      ci.product_id,
      ci.variant_id,
      ci.quantity,
      p.name,
      p.slug,
      p.price_cents,
      p.is_active,
      pv.color_name,
      pv.size,
      pv.stock,
      (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order ASC, id ASC LIMIT 1) AS image_url
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    JOIN product_variants pv ON pv.id = ci.variant_id
    WHERE ci.user_id = ?
  `).all(req.user!.id) as {
    cart_item_id: number;
    product_id: string;
    variant_id: number;
    quantity: number;
    name: string;
    slug: string;
    price_cents: number;
    is_active: number;
    color_name: string;
    size: string;
    stock: number;
    image_url: string | null;
  }[];

  if (cartRows.length === 0) {
    res.status(400).json({ error: 'Your shopping bag is empty.' });
    return;
  }

  // Server-side stock & active validation
  for (const row of cartRows) {
    if (!row.is_active) {
      res.status(400).json({ error: `${row.name} is no longer available.` });
      return;
    }
    if (row.quantity > row.stock) {
      res.status(400).json({
        error: `Insufficient stock for ${row.name} (${row.color_name} / ${row.size}). Available: ${row.stock}.`,
      });
      return;
    }
  }

  // Authoritative server-side price calculation
  const subtotalCents = cartRows.reduce((sum, r) => sum + r.price_cents * r.quantity, 0);
  const normalizedPromo = promoCode.toUpperCase();
  const discountCents = normalizedPromo === 'ATELIER10' ? Math.round(subtotalCents * 0.1) : 0;
  const discountedSubtotal = subtotalCents - discountCents;
  const shippingCents = discountedSubtotal >= 40000 ? 0 : 2500; // Free >= $400 else $25
  const totalCents = discountedSubtotal + shippingCents;

  // Simulated payment failure path
  if (simulateOutcome === 'fail') {
    res.status(402).json({
      error: 'Simulated payment declined (demonstration mode). Your bag and stock were not altered.',
      simulation: { mode: 'simulated', outcome: 'failed' },
    });
    return;
  }

  const orderNumber = `TH-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const paymentRef = `SIM-PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  db.exec('BEGIN IMMEDIATE;');
  try {
    if (saveAddress) {
      db.prepare(`
        INSERT INTO addresses (user_id, full_name, line1, line2, city, postal_code, country, phone, is_default)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
      `).run(
        req.user!.id,
        shippingAddress.fullName,
        shippingAddress.line1,
        shippingAddress.line2,
        shippingAddress.city,
        shippingAddress.postalCode,
        shippingAddress.country,
        shippingAddress.phone
      );
    }

    const orderRes = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, status, subtotal_cents, discount_cents, shipping_cents, total_cents,
        promo_code, shipping_name, shipping_line1, shipping_line2, shipping_city,
        shipping_postal_code, shipping_country, shipping_phone
      ) VALUES (?, ?, 'confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderNumber,
      req.user!.id,
      subtotalCents,
      discountCents,
      shippingCents,
      totalCents,
      normalizedPromo === 'ATELIER10' ? 'ATELIER10' : '',
      shippingAddress.fullName,
      shippingAddress.line1,
      shippingAddress.line2,
      shippingAddress.city,
      shippingAddress.postalCode,
      shippingAddress.country,
      shippingAddress.phone
    );

    const orderId = Number(orderRes.lastInsertRowid);

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, variant_id, product_name, product_slug, image_url,
        color_name, size, unit_price_cents, quantity, line_total_cents
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const decrementStock = db.prepare(`
      UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?
    `);

    for (const row of cartRows) {
      const dec = decrementStock.run(row.quantity, row.variant_id, row.quantity);
      if (dec.changes === 0) {
        throw new Error(`Stock race condition on ${row.name}`);
      }
      insertOrderItem.run(
        orderId,
        row.product_id,
        row.variant_id,
        row.name,
        row.slug,
        row.image_url || '',
        row.color_name,
        row.size,
        row.price_cents,
        row.quantity,
        row.price_cents * row.quantity
      );
    }

    db.prepare(`
      INSERT INTO payment_records (order_id, mode, outcome, reference, amount_cents)
      VALUES (?, 'simulated', 'succeeded', ?, ?)
    `).run(orderId, paymentRef, totalCents);

    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user!.id);

    db.exec('COMMIT;');

    res.status(201).json({
      order: {
        id: orderId,
        orderNumber,
        status: 'confirmed',
        subtotal: Math.round(subtotalCents / 100),
        discount: Math.round(discountCents / 100),
        shipping: Math.round(shippingCents / 100),
        total: Math.round(totalCents / 100),
        paymentReference: paymentRef,
        paymentMode: 'simulated',
      },
    });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(400).json({ error: (err as Error).message || 'Checkout failed.' });
  }
});

ordersRouter.get('/orders', (req, res) => {
  const db = getDb();
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(req.user!.id) as Record<string, unknown>[];

  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC');
  const getPayment = db.prepare('SELECT mode, outcome, reference, created_at FROM payment_records WHERE order_id = ? ORDER BY id DESC LIMIT 1');

  const hydrated = orders.map((o) => {
    const items = (getItems.all(o.id as number) as Record<string, unknown>[]).map((it) => ({
      id: it.id,
      productId: it.product_id,
      productName: it.product_name,
      productSlug: it.product_slug,
      imageUrl: it.image_url,
      colorName: it.color_name,
      size: it.size,
      unitPrice: Math.round((it.unit_price_cents as number) / 100),
      quantity: it.quantity,
      lineTotal: Math.round((it.line_total_cents as number) / 100),
    }));
    const payment = getPayment.get(o.id as number) as Record<string, unknown> | undefined;
    return {
      id: o.id,
      orderNumber: o.order_number,
      status: o.status,
      subtotal: Math.round((o.subtotal_cents as number) / 100),
      discount: Math.round((o.discount_cents as number) / 100),
      shipping: Math.round((o.shipping_cents as number) / 100),
      total: Math.round((o.total_cents as number) / 100),
      promoCode: o.promo_code,
      shippingAddress: {
        fullName: o.shipping_name,
        line1: o.shipping_line1,
        line2: o.shipping_line2,
        city: o.shipping_city,
        postalCode: o.shipping_postal_code,
        country: o.shipping_country,
        phone: o.shipping_phone,
      },
      createdAt: o.created_at,
      payment: payment || { mode: 'simulated', outcome: 'succeeded', reference: '' },
      items,
    };
  });

  res.json({ orders: hydrated });
});

ordersRouter.get('/orders/:orderNumber', (req, res) => {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber) as
    | Record<string, unknown>
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  if (order.user_id !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }

  const items = (db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id as number) as Record<string, unknown>[]).map(
    (it) => ({
      id: it.id,
      productId: it.product_id,
      productName: it.product_name,
      productSlug: it.product_slug,
      imageUrl: it.image_url,
      colorName: it.color_name,
      size: it.size,
      unitPrice: Math.round((it.unit_price_cents as number) / 100),
      quantity: it.quantity,
      lineTotal: Math.round((it.line_total_cents as number) / 100),
    })
  );
  const payment = db.prepare('SELECT mode, outcome, reference, created_at FROM payment_records WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(order.id as number);

  res.json({
    order: {
      id: order.id,
      orderNumber: order.order_number,
      status: order.status,
      subtotal: Math.round((order.subtotal_cents as number) / 100),
      discount: Math.round((order.discount_cents as number) / 100),
      shipping: Math.round((order.shipping_cents as number) / 100),
      total: Math.round((order.total_cents as number) / 100),
      promoCode: order.promo_code,
      shippingAddress: {
        fullName: order.shipping_name,
        line1: order.shipping_line1,
        line2: order.shipping_line2,
        city: order.shipping_city,
        postalCode: order.shipping_postal_code,
        country: order.shipping_country,
        phone: order.shipping_phone,
      },
      createdAt: order.created_at,
      payment,
      items,
    },
  });
});
