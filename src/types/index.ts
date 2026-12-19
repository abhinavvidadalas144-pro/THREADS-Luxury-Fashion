export type GenderCategory = 'men' | 'women' | 'unisex';

export type ProductCategory =
  | 'outerwear'
  | 'knitwear'
  | 'tops'
  | 'trousers'
  | 'skirts'
  | 'tailoring';

export type CollectionSlug =
  | 'new-arrivals'
  | 'men'
  | 'women'
  | 'the-essentials'
  | 'after-hours'
  | 'street-culture'
  | 'the-signature-edit'
  | 'all';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductVariant {
  id: number;
  colorName: string;
  colorHex: string;
  size: string;
  sku: string;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  category: ProductCategory | string;
  gender: GenderCategory;
  collections: (CollectionSlug | string)[];
  isNewArrival: boolean;
  colors: ProductColor[];
  sizes: string[];
  variants?: ProductVariant[];
  material: string;
  origin: string;
  description: string;
  fitNotes: string;
  careNotes: string;
  images: string[];
}

export interface HeroCampaign {
  id: string;
  indexLabel: string;
  eyebrow: string;
  headlineLines: string[];
  description: string;
  ctaLabel: string;
  ctaHref: string;
  theme: 'forest' | 'ivory' | 'charcoal' | 'earthy';
  bgColor: string;
  bgGradient: string;
  textColor: string;
  displayTextColor: string;
  accentColor: string;
  modelImage: string;
  modelAlt: string;
  floatingProductImage: string;
  floatingProductTitle: string;
  floatingProductPrice: string;
  floatingProductHref: string;
  metaLeft: string;
  metaCenter: string;
  metaRight: string;
}

export interface EditorialArticle {
  slug: string;
  number: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  author: string;
  coverImage: string;
  coverAlt: string;
  body: string[];
  pullQuote: string;
  featuredProductIds: string[];
}

export interface CartItem {
  id?: number;
  productId: string;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  stock?: number;
}

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'admin';
  emailVerified: boolean;
  createdAt: string;
}

export interface Address {
  id: number;
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode: string;
  shippingAddress: {
    fullName: string;
    line1: string;
    line2: string;
    city: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  createdAt: string;
  payment?: {
    mode: string;
    outcome: string;
    reference: string;
  };
  items: {
    id: number;
    productId: string;
    productName: string;
    productSlug: string;
    imageUrl: string;
    colorName: string;
    size: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
}
