import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import './Drawers.css';

export const ShoppingBagDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    closeCart,
    openBuyNow,
    cartCount,
    cartSubtotal,
    lastAddedKey,
    getProductById,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const shippingFee = cartSubtotal >= 400 || cartSubtotal === 0 ? 0 : 25;

  return (
    <div className="drawer-backdrop" onClick={closeCart} role="presentation">
      <aside
        className="side-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
      >
        <div className="drawer-header">
          <div>
            <span className="eyebrow">THREADS CLIENT BAG</span>
            <h2 className="drawer-title">SHOPPING BAG ({cartCount})</h2>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={closeCart}
            aria-label="Close shopping bag"
          >
            <X size={20} strokeWidth={1.35} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="empty-bag-state">
              <div className="empty-bag-icon" aria-hidden="true">
                <ShoppingBag size={28} strokeWidth={1.1} />
              </div>
              <p className="empty-bag-title">Your shopping bag is currently empty.</p>
              <p className="empty-bag-copy">
                Explore our Autumn / Winter silhouettes across Men, Women, and The Signature Edit.
              </p>
              <Link to="/collections/new-arrivals" className="btn-primary" onClick={closeCart}>
                CONTINUE SHOPPING
              </Link>
            </div>
          ) : (
            <ul className="bag-items-list">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                const itemKey = `${item.productId}-${item.selectedColor}-${item.selectedSize}`;
                const isJustAdded = lastAddedKey === itemKey;
                return (
                  <li
                    key={itemKey}
                    className={`bag-item-row ${isJustAdded ? 'is-just-added' : ''}`}
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      className="bag-item-img-wrap"
                      onClick={closeCart}
                    >
                      <img src={product.images[0]} alt={product.name} />
                    </Link>
                    <div className="bag-item-info">
                      <div className="bag-item-top">
                        <Link
                          to={`/product/${product.slug}`}
                          className="bag-item-name"
                          onClick={closeCart}
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          className="bag-remove-btn"
                          aria-label={`Remove ${product.name}`}
                          onClick={() =>
                            removeFromCart(item.productId, item.selectedColor, item.selectedSize)
                          }
                        >
                          <Trash2 size={14} strokeWidth={1.35} />
                        </button>
                      </div>
                      <p className="bag-item-variant">
                        {item.selectedColor} · Size {item.selectedSize}
                      </p>
                      <div className="bag-item-bottom">
                        <div className="qty-stepper" aria-label={`Quantity for ${product.name}`}>
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.selectedColor,
                                item.selectedSize,
                                -1
                              )
                            }
                          >
                            <Minus size={12} strokeWidth={1.5} />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={item.quantity >= 10}
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.selectedColor,
                                item.selectedSize,
                                1
                              )
                            }
                          >
                            <Plus size={12} strokeWidth={1.5} />
                          </button>
                        </div>
                        <span className="bag-item-price">
                          ${(product.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span>SUBTOTAL</span>
              <span>${cartSubtotal.toLocaleString()}</span>
            </div>
            <div className="subtotal-row muted">
              <span>COMPLIMENTARY EXPRESS SHIPPING</span>
              <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee}`}</span>
            </div>
            <div className="subtotal-row total">
              <span>TOTAL</span>
              <span>${(cartSubtotal + shippingFee).toLocaleString()}</span>
            </div>

            <div className="drawer-actions-stack">
              <button
                type="button"
                className="btn-primary full-width"
                onClick={() => {
                  closeCart();
                  openBuyNow();
                }}
              >
                <span>BUY NOW</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="btn-outline full-width"
                onClick={closeCart}
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export const BuyNowModal: React.FC = () => {
  const { isBuyNowOpen, closeBuyNow } = useStore();

  useEffect(() => {
    if (!isBuyNowOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBuyNow();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBuyNowOpen, closeBuyNow]);

  if (!isBuyNowOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={closeBuyNow}
      role="presentation"
    >
      <div
        className="buynow-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="buynow-modal-title"
      >
        <button
          type="button"
          className="buynow-modal-close"
          onClick={closeBuyNow}
          aria-label="Close prototype notification"
        >
          <X size={18} strokeWidth={1.35} />
        </button>

        <span className="eyebrow buynow-eyebrow">THREADS — PROTOTYPE NOTICE</span>
        <div className="buynow-rule" aria-hidden="true" />

        <h2 id="buynow-modal-title" className="buynow-heading">
          You&rsquo;re exploring the THREADS shopping experience.
        </h2>

        <p className="buynow-copy">
          This website is currently a demonstration prototype. Real purchases and payments are
          not available at this stage.
        </p>

        <p className="buynow-signoff">Thank you for exploring THREADS.</p>

        <button
          type="button"
          className="btn-primary buynow-cta"
          onClick={closeBuyNow}
        >
          CLOSE
        </button>
      </div>
    </div>
  );
};

export const SearchOverlay: React.FC = () => {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q) ||
        p.collections.some((c) => c.toLowerCase().includes(q))
    );
  }, [query]);

  if (!isSearchOpen) return null;

  const quickTags = ['Outerwear', 'Trousers', 'Knitwear', 'Hoodie', 'After Hours', 'Trench'];

  return (
    <div className="drawer-backdrop" onClick={closeSearch} role="presentation">
      <div
        className="search-overlay-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search catalog"
      >
        <div className="container">
          <div className="search-bar-row">
            <Search size={19} strokeWidth={1.35} />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH BY PIECE, MATERIAL, OR CATEGORY..."
              aria-label="Search products"
              className="search-overlay-input"
            />
            <button type="button" onClick={closeSearch} aria-label="Close search">
              <X size={20} strokeWidth={1.35} />
            </button>
          </div>

          <div className="search-quick-tags">
            <span className="eyebrow">SUGGESTED:</span>
            {quickTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="quick-tag-chip"
                onClick={() => setQuery(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="search-results-grid">
            {matches.length === 0 ? (
              <p className="search-empty">
                No pieces matched &ldquo;{query}&rdquo;. Try outerwear, wool, or essentials.
              </p>
            ) : (
              matches.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="search-result-card"
                  onClick={() => {
                    closeSearch();
                    navigate(`/product/${item.slug}`);
                  }}
                >
                  <div className="search-result-thumb">
                    <img src={item.images[0]} alt={item.name} />
                  </div>
                  <div className="search-result-meta">
                    <span className="eyebrow">{item.category}</span>
                    <p>{item.name}</p>
                    <span>${item.price.toLocaleString()}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AccountDrawer: React.FC = () => {
  const { isAccountOpen, closeAccount, wishlist, cartCount, showToast } = useStore();
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!isAccountOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAccount();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAccountOpen, closeAccount]);

  if (!isAccountOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={closeAccount} role="presentation">
      <aside
        className="side-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Client Account"
      >
        <div className="drawer-header">
          <div>
            <span className="eyebrow">THREADS MEMBERSHIP</span>
            <h2 className="drawer-title">CLIENT PORTAL</h2>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={closeAccount}
            aria-label="Close account portal"
          >
            <X size={20} strokeWidth={1.35} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="concept-notice-banner">
            DEMONSTRATION PORTAL: Local session preview only—no live user authentication backend.
          </div>

          {signedIn ? (
            <div className="account-profile-card">
              <span className="eyebrow">ACTIVE SESSION</span>
              <h3>{email || 'client@threads-atelier.com'}</h3>
              <div className="account-stats">
                <Link to="/wishlist" onClick={closeAccount}>
                  <strong>{wishlist.length}</strong>
                  <span>SAVED WISHLIST</span>
                </Link>
                <div>
                  <strong>{cartCount}</strong>
                  <span>ITEMS IN BAG</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-outline full-width"
                onClick={() => {
                  setSignedIn(false);
                  showToast('Signed out of concept session');
                }}
              >
                SIGN OUT
              </button>
            </div>
          ) : (
            <form
              className="checkout-form"
              onSubmit={(e) => {
                e.preventDefault();
                setSignedIn(true);
                showToast('Signed into THREADS Concept Portal');
              }}
            >
              <label className="form-field">
                <span>CLIENT EMAIL</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@example.com"
                />
              </label>
              <label className="form-field">
                <span>PASSCODE</span>
                <input type="password" required defaultValue="••••••••" />
              </label>
              <button type="submit" className="btn-primary full-width">
                ENTER CLIENT PORTAL
              </button>
            </form>
          )}

          <div className="account-service-links">
            <Link to="/shipping" onClick={closeAccount}>Shipping &amp; Returns Policy</Link>
            <Link to="/faq" onClick={closeAccount}>Frequently Asked Questions</Link>
            <Link to="/contact" onClick={closeAccount}>Contact Atelier Advisors</Link>
          </div>
        </div>
      </aside>
    </div>
  );
};
