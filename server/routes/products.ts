import { Router } from 'express';
import { getDb } from '../db/database.ts';
import { hydrateProducts } from '../utils/catalog.ts';

export const productsRouter = Router();

productsRouter.get('/categories', (_req, res) => {
  const db = getDb();
  const categories = db.prepare('SELECT id, slug, name, description FROM categories ORDER BY id ASC').all();
  res.json({ categories });
});

productsRouter.get('/products', (req, res) => {
  const db = getDb();
  const collection = typeof req.query.collection === 'string' ? req.query.collection.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const gender = typeof req.query.gender === 'string' ? req.query.gender.trim() : '';
  const size = typeof req.query.size === 'string' ? req.query.size.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

  const rows = db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY id ASC').all() as Parameters<typeof hydrateProducts>[0];
  let products = hydrateProducts(rows);

  if (collection && collection !== 'all') {
    if (collection === 'new-arrivals') {
      products = products.filter((p) => p.isNewArrival);
    } else if (collection === 'men' || collection === 'women') {
      products = products.filter((p) => p.gender === collection || p.gender === 'unisex');
    } else {
      products = products.filter((p) => p.collections.includes(collection));
    }
  }

  if (category && category !== 'all') {
    products = products.filter((p) => p.category === category);
  }

  if (gender && gender !== 'all') {
    products = products.filter((p) => p.gender === gender);
  }

  if (size && size !== 'all') {
    products = products.filter((p) => p.variants.some((v) => v.size === size && v.stock > 0));
  }

  if (q) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.collections.some((c) => c.toLowerCase().includes(q))
    );
  }

  if (sort === 'price-asc') {
    products.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    products.sort((a, b) => b.price - a.price);
  }

  res.json({ products });
});

productsRouter.get('/products/:slug', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE slug = ? AND is_active = 1').get(req.params.slug) as
    | Parameters<typeof hydrateProducts>[0][number]
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const [product] = hydrateProducts([row]);
  res.json({ product });
});
