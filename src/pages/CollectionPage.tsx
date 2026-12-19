import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Minus, Plus, SlidersHorizontal, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { CollectionSlug } from '../types';
import './CollectionPage.css';

const COLLECTION_META: Record<
  string,
  { title: string; eyebrow: string; description: string }
> = {
  'new-arrivals': {
    eyebrow: 'SEASONAL RELEASE — AW26',
    title: 'NEW ARRIVALS',
    description:
      'Discover the latest expression of contemporary style across sculptural outerwear, Supima jersey, and fine knitwear.',
  },
  men: {
    eyebrow: 'MENSWEAR ARCHIVE',
    title: 'MEN',
    description:
      'Architectural menswear defined by boxy proportions, Japanese raw selvedge, and relaxed pleated virgin wool.',
  },
  women: {
    eyebrow: 'WOMENSWEAR ARCHIVE',
    title: 'WOMEN',
    description:
      'Refined silhouettes in double-faced cashmere wool, fluid mulberry silk, and precision-pressed pleats.',
  },
  'the-essentials': {
    eyebrow: 'COLLECTION 01',
    title: 'THE ESSENTIALS',
    description:
      'Foundational everyday forms rendered in heavyweight organic cotton and unbleached merino.',
  },
  'after-hours': {
    eyebrow: 'COLLECTION 02',
    title: 'AFTER HOURS',
    description:
      'Nocturnal tailoring in obsidian silk-wool and midnight cashmere with razor-clean drape.',
  },
  'street-culture': {
    eyebrow: 'COLLECTION 03',
    title: 'STREET CULTURE',
    description:
      'Utilitarian street codes elevated through technical 3-layer shells and 520 GSM French terry.',
  },
  'the-signature-edit': {
    eyebrow: 'COLLECTION 04',
    title: 'THE SIGNATURE EDIT',
    description:
      'Numbered house icons crafted with partner ateliers in Biella, Como, and Antwerp.',
  },
  all: {
    eyebrow: 'COMPLETE ARCHIVE',
    title: 'ALL COLLECTIONS',
    description:
      'Every piece from the THREADS Autumn / Winter 2026 presentation.',
  },
};

export const CollectionPage: React.FC = () => {
  const { slug = 'all' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    category: true,
    gender: true,
    size: false,
    sort: true,
  });

  const toggleAcc = (key: string) =>
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));

  const meta = COLLECTION_META[slug] || COLLECTION_META.all;

  const filteredProducts = useMemo(() => {
    const base = PRODUCTS.filter((p) => {
      if (slug === 'all') return true;
      if (slug === 'new-arrivals') return p.isNewArrival;
      if (slug === 'men') return p.gender === 'men' || p.gender === 'unisex';
      if (slug === 'women') return p.gender === 'women' || p.gender === 'unisex';
      return p.collections.includes(slug as CollectionSlug);
    });

    const filtered = base.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedGender !== 'all' && p.gender !== selectedGender) return false;
      if (selectedSize !== 'all' && !p.sizes.includes(selectedSize)) return false;
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [slug, selectedCategory, selectedGender, selectedSize, sortBy]);

  const clearAll = () => {
    setSelectedCategory('all');
    setSelectedGender('all');
    setSelectedSize('all');
    setSortBy('featured');
    setSearchParams({});
  };

  const categories = ['all', 'outerwear', 'tailoring', 'knitwear', 'tops', 'trousers', 'skirts'];
  const genders = ['all', 'men', 'women', 'unisex'];
  const sizes = ['all', 'XS', 'S', 'M', 'L', 'XL', '46', '48', '50'];

  return (
    <main className="collection-page">
      <div className="container">
        {/* Editorial Collection Banner Header */}
        <header className="collection-hero-header">
          <div>
            <span className="eyebrow section-eyebrow">{meta.eyebrow}</span>
            <h1 className="editorial-heading collection-page-title">
              {meta.title}
              <sup className="collection-count-sup">{filteredProducts.length}</sup>
            </h1>
          </div>
          <p className="collection-page-desc">{meta.description}</p>
        </header>

        {/* Mobile Filter Toggle */}
        <div className="collection-mobile-bar">
          <button
            type="button"
            className="mobile-filter-btn"
            onClick={() => setMobileFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal size={15} strokeWidth={1.4} />
            <span>FILTERS &amp; SORT</span>
          </button>
          <span className="collection-mobile-count">{filteredProducts.length} PIECES</span>
        </div>

        {/* Left Accordion Filters + 3-Col Gallery Grid (inspired by Reference 2) */}
        <div className="collection-workspace">
          <aside className={`filter-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}>
            <div className="filter-mobile-close-row">
              <span className="eyebrow">REFINE SELECTION</span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X size={18} strokeWidth={1.4} />
              </button>
            </div>

            {/* Category Accordion */}
            <div className="filter-accordion">
              <button
                type="button"
                className="filter-acc-trigger"
                onClick={() => toggleAcc('category')}
              >
                <span>CATEGORY</span>
                {openAccordions.category ? <Minus size={13} /> : <Plus size={13} />}
              </button>
              {openAccordions.category && (
                <div className="filter-options-list">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-opt-btn ${selectedCategory === cat ? 'is-active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat === 'all' ? 'All Categories' : cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Gender Accordion */}
            <div className="filter-accordion">
              <button
                type="button"
                className="filter-acc-trigger"
                onClick={() => toggleAcc('gender')}
              >
                <span>SILHOUETTE</span>
                {openAccordions.gender ? <Minus size={13} /> : <Plus size={13} />}
              </button>
              {openAccordions.gender && (
                <div className="filter-options-list">
                  {genders.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`filter-opt-btn ${selectedGender === g ? 'is-active' : ''}`}
                      onClick={() => setSelectedGender(g)}
                    >
                      {g === 'all' ? 'All Silhouettes' : g}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Size Accordion */}
            <div className="filter-accordion">
              <button
                type="button"
                className="filter-acc-trigger"
                onClick={() => toggleAcc('size')}
              >
                <span>SIZE</span>
                {openAccordions.size ? <Minus size={13} /> : <Plus size={13} />}
              </button>
              {openAccordions.size && (
                <div className="filter-size-grid">
                  {sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`filter-size-chip ${selectedSize === sz ? 'is-active' : ''}`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz === 'all' ? 'ALL' : sz}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sort Accordion */}
            <div className="filter-accordion">
              <button
                type="button"
                className="filter-acc-trigger"
                onClick={() => toggleAcc('sort')}
              >
                <span>SORT</span>
                {openAccordions.sort ? <Minus size={13} /> : <Plus size={13} />}
              </button>
              {openAccordions.sort && (
                <div className="filter-options-list">
                  {[
                    { id: 'featured', label: 'Featured Curated' },
                    { id: 'price-asc', label: 'Price: Low to High' },
                    { id: 'price-desc', label: 'Price: High to Low' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`filter-opt-btn ${sortBy === s.id ? 'is-active' : ''}`}
                      onClick={() => setSortBy(s.id as typeof sortBy)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className="clear-filters-btn" onClick={clearAll}>
              CLEAR ALL
            </button>
          </aside>

          <div className="collection-grid-area">
            {filteredProducts.length === 0 ? (
              <div className="collection-empty">
                <p>No pieces match the selected filters.</p>
                <button type="button" className="btn-outline" onClick={clearAll}>
                  RESET FILTERS
                </button>
              </div>
            ) : (
              <div className="collection-product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
