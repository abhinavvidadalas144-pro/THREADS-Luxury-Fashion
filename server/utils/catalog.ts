import { getDb } from '../db/database.ts';

export interface ProductVariantDto {
  id: number;
  colorName: string;
  colorHex: string;
  size: string;
  sku: string;
  stock: number;
}

export interface ProductDto {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  category: string;
  gender: 'men' | 'women' | 'unisex';
  collections: string[];
  isNewArrival: boolean;
  colors: { name: string; hex: string }[];
  sizes: string[];
  variants: ProductVariantDto[];
  material: string;
  origin: string;
  description: string;
  fitNotes: string;
  careNotes: string;
  images: string[];
  isActive: boolean;
}

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price_cents: number;
  category_slug: string;
  gender: 'men' | 'women' | 'unisex';
  collections_json: string;
  is_new_arrival: number;
  material: string;
  origin: string;
  description: string;
  fit_notes: string;
  care_notes: string;
  is_active: number;
}

export function hydrateProducts(rows: ProductRow[]): ProductDto[] {
  if (rows.length === 0) return [];
  const db = getDb();

  const getImages = db.prepare('SELECT url FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC');
  const getVariants = db.prepare(`
    SELECT id, color_name, color_hex, size, sku, stock
    FROM product_variants
    WHERE product_id = ?
    ORDER BY id ASC
  `);

  return rows.map((row) => {
    const images = (getImages.all(row.id) as { url: string }[]).map((r) => r.url);
    const variantRows = getVariants.all(row.id) as {
      id: number;
      color_name: string;
      color_hex: string;
      size: string;
      sku: string;
      stock: number;
    }[];

    const colorsMap = new Map<string, string>();
    const sizesSet = new Set<string>();
    const variants: ProductVariantDto[] = variantRows.map((v) => {
      if (!colorsMap.has(v.color_name)) colorsMap.set(v.color_name, v.color_hex);
      sizesSet.add(v.size);
      return {
        id: v.id,
        colorName: v.color_name,
        colorHex: v.color_hex,
        size: v.size,
        sku: v.sku,
        stock: v.stock,
      };
    });

    let collections: string[] = [];
    try {
      collections = JSON.parse(row.collections_json);
    } catch {
      collections = [];
    }

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      subtitle: row.subtitle,
      price: Math.round(row.price_cents / 100),
      category: row.category_slug,
      gender: row.gender,
      collections,
      isNewArrival: Boolean(row.is_new_arrival),
      colors: Array.from(colorsMap.entries()).map(([name, hex]) => ({ name, hex })),
      sizes: Array.from(sizesSet),
      variants,
      material: row.material,
      origin: row.origin,
      description: row.description,
      fitNotes: row.fit_notes,
      careNotes: row.care_notes,
      images,
      isActive: Boolean(row.is_active),
    };
  });
}
