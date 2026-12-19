import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import './Footer.css';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const { showToast } = useStore();

  const onSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setJoined(true);
    setEmail('');
    showToast('Subscribed to THREADS Atelier Dispatch');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-wordmark">
              THREADS
            </Link>
            <p className="footer-intro">
              Contemporary luxury fashion house dedicated to architectural tailoring, tactile
              natural fibers, and quiet individuality. Wear Your Identity.
            </p>
            <p className="footer-concept-badge">
              CONCEPT E-COMMERCE EXPERIENCE — DEMONSTRATION CATALOG
            </p>
          </div>

          <div className="footer-links-col">
            <h4 className="footer-col-heading">COLLECTIONS</h4>
            <ul>
              <li><Link to="/collections/new-arrivals">New Arrivals</Link></li>
              <li><Link to="/collections/men">Men&apos;s Collection</Link></li>
              <li><Link to="/collections/women">Women&apos;s Collection</Link></li>
              <li><Link to="/collections/the-essentials">The Essentials</Link></li>
              <li><Link to="/collections/after-hours">After Hours</Link></li>
              <li><Link to="/collections/street-culture">Street Culture</Link></li>
              <li><Link to="/collections/the-signature-edit">The Signature Edit</Link></li>
            </ul>
          </div>

          <div className="footer-links-col">
            <h4 className="footer-col-heading">HOUSE &amp; JOURNAL</h4>
            <ul>
              <li><Link to="/about">About THREADS</Link></li>
              <li><Link to="/editorial">Editorial Journal</Link></li>
              <li><Link to="/editorial/the-art-of-layering">The Art of Layering</Link></li>
              <li><Link to="/editorial/building-a-timeless-wardrobe">Timeless Wardrobe</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
            </ul>
          </div>

          <div className="footer-links-col">
            <h4 className="footer-col-heading">CLIENT SERVICES</h4>
            <ul>
              <li><Link to="/contact">Contact Studio</Link></li>
              <li><Link to="/shipping">Shipping &amp; Returns</Link></li>
              <li><Link to="/faq">Frequently Asked Questions</Link></li>
              <li><Link to="/legal/privacy">Privacy Policy</Link></li>
              <li><Link to="/legal/terms">Terms of Service</Link></li>
            </ul>
          </div>

          <div className="footer-newsletter-col">
            <h4 className="footer-col-heading">DISPATCH</h4>
            <p className="footer-newsletter-copy">
              Receive private invitations, seasonal lookbooks, and editorial releases.
            </p>
            {joined ? (
              <p className="footer-joined">SUBSCRIBED TO PRIVATE DISPATCH.</p>
            ) : (
              <form className="footer-form" onSubmit={onSubscribe}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  aria-label="Footer newsletter email"
                />
                <button type="submit">JOIN</button>
              </form>
            )}
            <div className="footer-socials">
              <a href="https://instagram.com" target="_blank" rel="noreferrer">INSTAGRAM</a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer">PINTEREST</a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer">YOUTUBE</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <span>© 2026 THREADS ATELIER. ALL RIGHTS RESERVED.</span>
          <span>MILAN / ANTWERP / TOKYO — CONCEPT STORE</span>
        </div>
      </div>
    </footer>
  );
};
