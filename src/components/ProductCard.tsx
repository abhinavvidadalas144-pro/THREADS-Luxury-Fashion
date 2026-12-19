import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { toggleWishlist, isWishlisted, addToCart } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const defaultSize = product.sizes[1] || product.sizes[0];

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, product.colors[selectedColorIdx].name, defaultSize, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="product-card">
      <div className="product-card-media-wrap">
        <Link
          to={`/product/${product.slug}`}
          className="product-card-img-link"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="product-card-img"
            loading="lazy"
          />
        </Link>

        <div className="product-card-hover-actions">
          <Link to={`/product/${product.slug}`} className="product-view-pill">
            VIEW PRODUCT
          </Link>
          <button
            type="button"
            className={`product-add-pill ${justAdded ? 'is-added' : ''}`}
            onClick={handleAddToBag}
            aria-label={`Add ${product.name} to bag`}
          >
            {justAdded ? (
              <>
                <Check size={12} strokeWidth={1.8} />
                <span>ADDED</span>
              </>
            ) : (
              'ADD TO BAG'
            )}
          </button>
        </div>

        <button
          type="button"
          className={`product-wishlist-btn ${wishlisted ? 'is-wishlisted' : ''}`}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart
            size={16}
            strokeWidth={1.35}
            fill={wishlisted ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="product-card-meta">
        <div className="product-card-top-row">
          <Link to={`/product/${product.slug}`} className="product-card-title">
            {product.name}
          </Link>
          <span className="product-card-price">${product.price.toLocaleString()}</span>
        </div>

        <div className="product-card-swatches" aria-label="Available colours">
          {product.colors.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              title={c.name}
              aria-label={`Select colour ${c.name}`}
              className={`swatch-dot ${idx === selectedColorIdx ? 'is-selected' : ''}`}
              style={{ backgroundColor: c.hex }}
              onClick={() => setSelectedColorIdx(idx)}
            />
          ))}
          <span className="swatch-color-name">{product.colors[selectedColorIdx].name}</span>
        </div>
      </div>
    </article>
  );
};
