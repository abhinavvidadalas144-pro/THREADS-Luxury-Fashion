import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, Heart, Minus, Plus } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import './ProductDetailPage.css';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];

  const { addToCart, toggleWishlist, isWishlisted, openBuyNow } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] || product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openSection, setOpenSection] = useState<'details' | 'fit' | 'care' | null>('details');

  useEffect(() => {
    setActiveImage(0);
    setSelectedColor(product.colors[0].name);
    setSelectedSize(product.sizes[1] || product.sizes[0]);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product]);

  const wishlisted = isWishlisted(product.id);
  const relatedProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.gender === product.gender || p.category === product.category)
  ).slice(0, 4);

  return (
    <main className="pdp-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">HOME</Link>
          <span>/</span>
          <Link to={`/collections/${product.gender === 'unisex' ? 'new-arrivals' : product.gender}`}>
            {product.gender.toUpperCase()}
          </Link>
          <span>/</span>
          <span>{product.category.toUpperCase()}</span>
          <span>/</span>
          <span className="crumb-current">{product.name.toUpperCase()}</span>
        </nav>

        {/* Prada-inspired Editorial PDP Grid */}
        <div className="pdp-main-grid">
          {/* Left Thumbnails (when multiple) + Large Primary Frame */}
          <div className={`pdp-gallery ${product.images.length <= 1 ? 'single-image' : ''}`}>
            {product.images.length > 1 && (
              <div className="pdp-thumbs">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    className={`pdp-thumb-btn ${idx === activeImage ? 'is-active' : ''}`}
                    onClick={() => setActiveImage(idx)}
                    aria-label={`View angle ${idx + 1}`}
                  >
                    <img src={img} alt={`${product.name} view ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="pdp-primary-stage">
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                className="pdp-primary-img"
              />
            </div>
          </div>

          {/* Right Specification Column */}
          <div className="pdp-spec-col">
            <div className="pdp-title-row">
              <div>
                <span className="eyebrow pdp-subtitle">{product.subtitle}</span>
                <h1 className="editorial-heading pdp-title">{product.name}</h1>
              </div>
              <button
                type="button"
                className={`pdp-wishlist-icon ${wishlisted ? 'is-wishlisted' : ''}`}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart size={20} strokeWidth={1.35} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <p className="pdp-price">${product.price.toLocaleString()}</p>
            <p className="pdp-description">{product.description}</p>

            {/* Size Selector */}
            <div className="pdp-control-block">
              <div className="pdp-control-label">
                <span>SIZE</span>
                <span className="control-selected-val">{selectedSize}</span>
              </div>
              <div className="pdp-size-row">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`pdp-size-btn ${selectedSize === size ? 'is-selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Colour Selector */}
            <div className="pdp-control-block">
              <div className="pdp-control-label">
                <span>COLOUR</span>
                <span className="control-selected-val">{selectedColor}</span>
              </div>
              <div className="pdp-color-row">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={`Colour ${c.name}`}
                    className={`pdp-color-dot ${selectedColor === c.name ? 'is-selected' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setSelectedColor(c.name)}
                  />
                ))}
              </div>
            </div>

            {/* Material & Quantity Rows */}
            <div className="pdp-spec-table">
              <div className="pdp-spec-row">
                <span>MATERIALS</span>
                <span>{product.material}</span>
              </div>
              <div className="pdp-spec-row">
                <span>PROVENANCE</span>
                <span>{product.origin}</span>
              </div>
              <div className="pdp-spec-row">
                <span>QUANTITY</span>
                <div className="qty-stepper">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={12} strokeWidth={1.5} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  >
                    <Plus size={12} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>

            <div className="pdp-action-stack">
              <button
                type="button"
                className={`btn-primary pdp-add-btn ${addedFeedback ? 'is-added' : ''}`}
                onClick={() => {
                  addToCart(product.id, selectedColor, selectedSize, quantity);
                  setAddedFeedback(true);
                  window.setTimeout(() => setAddedFeedback(false), 1600);
                }}
              >
                {addedFeedback ? 'ADDED TO BAG' : 'ADD TO BAG'}
              </button>
              <button
                type="button"
                className="btn-outline pdp-buynow-btn"
                onClick={openBuyNow}
              >
                BUY NOW
              </button>
              <p className="pdp-concept-note">
                Frontend demonstration prototype: bag items are saved locally in your browser.
              </p>
            </div>

            {/* Collapsible Editorial Details */}
            <div className="pdp-accordions">
              {[
                { id: 'details' as const, label: 'GARMENT DETAILS', text: product.description },
                { id: 'fit' as const, label: 'FIT & PROPORTION', text: product.fitNotes },
                { id: 'care' as const, label: 'CARE & LONGEVITY', text: product.careNotes },
              ].map((sec) => {
                const isOpen = openSection === sec.id;
                return (
                  <div key={sec.id} className="pdp-acc-item">
                    <button
                      type="button"
                      className="pdp-acc-trigger"
                      onClick={() => setOpenSection(isOpen ? null : sec.id)}
                    >
                      <span>{sec.label}</span>
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    {isOpen && <p className="pdp-acc-body">{sec.text}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        <section className="pdp-related-section">
          <div className="subgrid-header">
            <h2 className="subgrid-title">PAIR WITH / RELATED PIECES</h2>
            <Link to="/collections/all" className="text-arrow-link">
              VIEW COMPLETE ARCHIVE
            </Link>
          </div>
          <div className="product-grid-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
