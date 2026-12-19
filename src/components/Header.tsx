import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import './Header.css';

interface HeaderProps {
  heroTheme?: 'forest' | 'ivory' | 'charcoal' | 'earthy';
}

const DROPDOWNS: Record<string, { label: string; to: string; note: string }[]> = {
  MEN: [
    { label: 'All Menswear', to: '/collections/men', note: 'Complete AW26 menswear edit' },
    { label: 'Outerwear & Coats', to: '/collections/men?category=outerwear', note: 'Technical shells & wool tailoring' },
    { label: 'Tailoring & Shirts', to: '/collections/men?category=tailoring', note: 'Boxy overshirts & evening jackets' },
    { label: 'Trousers', to: '/collections/men?category=trousers', note: 'Wide-leg pleated wool' },
  ],
  WOMEN: [
    { label: 'All Womenswear', to: '/collections/women', note: 'Complete AW26 womenswear edit' },
    { label: 'Outerwear & Trenches', to: '/collections/women?category=outerwear', note: 'Double-faced wool & silk' },
    { label: 'Knitwear', to: '/collections/women?category=knitwear', note: '4-ply cashmere & brushed merino' },
    { label: 'Skirts & Silhouettes', to: '/collections/women?category=skirts', note: 'Architectural knife pleats' },
  ],
  COLLECTIONS: [
    { label: 'The Essentials', to: '/collections/the-essentials', note: 'Foundational everyday forms' },
    { label: 'After Hours', to: '/collections/after-hours', note: 'Dusk-to-midnight tailoring' },
    { label: 'Street Culture', to: '/collections/street-culture', note: 'Elevated utilitarian codes' },
    { label: 'The Signature Edit', to: '/collections/the-signature-edit', note: 'House icons & limited runs' },
  ],
};

export const Header: React.FC<HeaderProps> = ({ heroTheme }) => {
  const { cartCount, cartPulseKey, wishlist, openCart, openSearch, openAccount } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const isLightOnHero =
    isHome && !scrolled && !activeMenu && (heroTheme === 'forest' || heroTheme === 'charcoal');

  return (
    <header
      className={`site-header ${scrolled || !isHome || activeMenu ? 'is-solid' : 'is-transparent'} ${
        isLightOnHero ? 'is-inverse' : ''
      }`}
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="header-inner">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          className="header-mobile-trigger"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} strokeWidth={1.35} /> : <Menu size={20} strokeWidth={1.35} />}
        </button>

        {/* Left Navigation */}
        <nav className="header-nav-left" aria-label="Primary navigation">
          <Link to="/" className="nav-link">
            HOME
          </Link>
          <Link to="/collections/new-arrivals" className="nav-link">
            NEW ARRIVALS
          </Link>

          {(['MEN', 'WOMEN', 'COLLECTIONS'] as const).map((key) => (
            <div
              key={key}
              className="nav-dropdown-wrap"
              onMouseEnter={() => setActiveMenu(key)}
            >
              <Link
                to={`/collections/${key.toLowerCase()}`}
                className={`nav-link ${activeMenu === key ? 'is-active' : ''}`}
                onClick={() => setActiveMenu(null)}
              >
                {key}
              </Link>
            </div>
          ))}

          <Link to="/about" className="nav-link">
            ABOUT
          </Link>
        </nav>

        {/* Center Wordmark */}
        <Link to="/" className="header-wordmark" aria-label="THREADS Home">
          <span className="wordmark-text">THREADS</span>
        </Link>

        {/* Right Utility Actions */}
        <div className="header-actions">
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Search products"
            onClick={openSearch}
          >
            <Search size={17} strokeWidth={1.35} />
            <span className="action-label">SEARCH</span>
          </button>

          <button
            type="button"
            className="header-icon-btn header-hide-mobile"
            aria-label="Account"
            onClick={openAccount}
          >
            <User size={17} strokeWidth={1.35} />
            <span className="action-label">ACCOUNT</span>
          </button>

          <Link
            to="/wishlist"
            className="header-icon-btn"
            aria-label={`Wishlist (${wishlist.length} items)`}
          >
            <Heart size={17} strokeWidth={1.35} />
            <span className="action-count">({wishlist.length})</span>
          </Link>

          <button
            type="button"
            className="header-icon-btn"
            aria-label={`Shopping Bag (${cartCount} items)`}
            onClick={openCart}
          >
            <ShoppingBag size={17} strokeWidth={1.35} />
            <span className="action-label">BAG</span>
            <span key={cartPulseKey} className={`action-count ${cartPulseKey > 0 ? 'is-pulsing' : ''}`}>
              ({cartCount})
            </span>
          </button>
        </div>
      </div>

      {/* Editorial Mega Dropdown */}
      {activeMenu && DROPDOWNS[activeMenu] && (
        <div className="header-dropdown">
          <div className="header-dropdown-inner">
            <div className="dropdown-column-label">
              <span className="eyebrow">CURATED EDIT — {activeMenu}</span>
              <p className="dropdown-summary">
                Contemporary tailoring, structured outerwear, and tactile natural fabrics.
              </p>
            </div>
            <ul className="dropdown-links">
              {DROPDOWNS[activeMenu].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="dropdown-link-item"
                    onClick={() => setActiveMenu(null)}
                  >
                    <span className="dropdown-link-title">{item.label}</span>
                    <span className="dropdown-link-note">{item.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-nav-drawer">
          <div className="mobile-nav-list">
            <Link to="/" className="mobile-nav-link">
              HOME
            </Link>
            <Link to="/collections/new-arrivals" className="mobile-nav-link">
              NEW ARRIVALS
            </Link>
            <Link to="/collections/men" className="mobile-nav-link">
              <span>MEN</span>
              <ChevronDown size={15} strokeWidth={1.35} />
            </Link>
            <Link to="/collections/women" className="mobile-nav-link">
              <span>WOMEN</span>
              <ChevronDown size={15} strokeWidth={1.35} />
            </Link>
            <Link to="/collections/all" className="mobile-nav-link">
              COLLECTIONS
            </Link>
            <Link to="/about" className="mobile-nav-link">
              ABOUT
            </Link>
          </div>
          <div className="mobile-nav-footer">
            <button type="button" className="mobile-utility-btn" onClick={() => { setMobileOpen(false); openAccount(); }}>
              ACCOUNT &amp; CLIENT SERVICES
            </button>
            <Link to="/wishlist" className="mobile-utility-btn">
              WISHLIST ({wishlist.length})
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
