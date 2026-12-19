import bcrypt from 'bcryptjs';
import { config } from '../config.ts';
import { getDb, initSchema } from './database.ts';
import { PRODUCTS } from '../../src/data/products.ts';

const CATEGORIES = [
  { slug: 'outerwear', name: 'Outerwear', description: 'Technical shells, double-faced wool coats, and structured trenches.' },
  { slug: 'tailoring', name: 'Tailoring', description: 'Boxy overshirts and full-canvas evening blazers.' },
  { slug: 'knitwear', name: 'Knitwear', description: 'Extra-fine brushed merino and 4-ply Scottish cashmere.' },
  { slug: 'tops', name: 'Tops', description: 'Heavyweight 520 GSM loopback hoodies and Supima jersey tees.' },
  { slug: 'trousers', name: 'Trousers', description: 'Twin-pleat virgin wool gabardine wide-leg trousers.' },
  { slug: 'skirts', name: 'Skirts', description: 'Architectural knife-pleated tropical wool column skirts.' },
];

export function seedDatabase(): void {
  initSchema();
  const db = getDb();

  // Categories
  const insertCat = db.prepare(`
    INSERT INTO categories (slug, name, description)
    VALUES (?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET name = excluded.name, description = excluded.description
  `);
  for (const c of CATEGORIES) {
    insertCat.run(c.slug, c.name, c.description);
  }

  // Products, Images, and Variants
  const upsertProduct = db.prepare(`
    INSERT INTO products (
      id, slug, name, subtitle, price_cents, category_slug, gender,
      collections_json, is_new_arrival, material, origin, description,
      fit_notes, care_notes, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(id) DO UPDATE SET
      slug = excluded.slug,
      name = excluded.name,
      subtitle = excluded.subtitle,
      price_cents = excluded.price_cents,
      category_slug = excluded.category_slug,
      gender = excluded.gender,
      collections_json = excluded.collections_json,
      is_new_arrival = excluded.is_new_arrival,
      material = excluded.material,
      origin = excluded.origin,
      description = excluded.description,
      fit_notes = excluded.fit_notes,
      care_notes = excluded.care_notes,
      updated_at = datetime('now')
  `);

  const clearImages = db.prepare('DELETE FROM product_images WHERE product_id = ?');
  const insertImage = db.prepare('INSERT INTO product_images (product_id, url, sort_order) VALUES (?, ?, ?)');
  const upsertVariant = db.prepare(`
    INSERT INTO product_variants (product_id, color_name, color_hex, size, sku, stock)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(product_id, color_name, size) DO UPDATE SET
      color_hex = excluded.color_hex
  `);

  for (const p of PRODUCTS) {
    upsertProduct.run(
      p.id,
      p.slug,
      p.name,
      p.subtitle,
      Math.round(p.price * 100),
      p.category,
      p.gender,
      JSON.stringify(p.collections),
      p.isNewArrival ? 1 : 0,
      p.material,
      p.origin,
      p.description,
      p.fitNotes,
      p.careNotes
    );

    clearImages.run(p.id);
    p.images.forEach((url, idx) => insertImage.run(p.id, url, idx));

    for (const color of p.colors) {
      const colorCode = color.name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      for (const size of p.sizes) {
        const sku = `TH-${p.id.toUpperCase()}-${colorCode}-${size}`;
        upsertVariant.run(p.id, color.name, color.hex, size, sku, 10);
      }
    }
  }

  // Demo Customer & Demo Admin
  const existingCustomer = db.prepare('SELECT id FROM users WHERE email = ?').get(config.demoCustomerEmail) as { id: number } | undefined;
  let customerId = existingCustomer?.id;
  if (!customerId) {
    const hash = bcrypt.hashSync(config.demoCustomerPassword, 10);
    const res = db.prepare(`
      INSERT INTO users (email, password_hash, full_name, phone, role, email_verified)
      VALUES (?, ?, ?, ?, 'customer', 1)
    `).run(config.demoCustomerEmail, hash, 'Claire Vandenberg', '+39 02 5550 1840');
    customerId = Number(res.lastInsertRowid);
  }

  const existingAddr = db.prepare('SELECT id FROM addresses WHERE user_id = ?').get(customerId);
  if (!existingAddr) {
    db.prepare(`
      INSERT INTO addresses (user_id, full_name, line1, line2, city, postal_code, country, phone, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(customerId, 'Claire Vandenberg', 'Via Solferino 18', 'Suite 4B', 'Milan', '20121', 'Italy', '+39 02 5550 1840');
  }

  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(config.demoAdminEmail);
  if (!existingAdmin) {
    const adminHash = bcrypt.hashSync(config.demoAdminPassword, 10);
    db.prepare(`
      INSERT INTO users (email, password_hash, full_name, phone, role, email_verified)
      VALUES (?, ?, ?, ?, 'admin', 1)
    `).run(config.demoAdminEmail, adminHash, 'THREADS Atelier Admin', '+39 02 5550 0001');
  }

  console.log('THREADS SQLite database initialized and seeded at:', config.dbPath);
}

// Run when invoked directly via `tsx server/db/seed.ts`
const isDirect = process.argv[1]?.replace(/\\/g, '/').endsWith('server/db/seed.ts');
if (isDirect) {
  seedDatabase();
}
