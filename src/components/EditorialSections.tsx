import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';
import './EditorialSections.css';

export const NewArrivalsSection: React.FC = () => {
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 8);

  return (
    <section className="editorial-section container" id="new-arrivals">
      <div className="section-header-row reveal">
        <div>
          <span className="eyebrow section-eyebrow">SEASONAL DROP — AW26</span>
          <h2 className="editorial-heading section-title">JUST ARRIVED.</h2>
        </div>
        <div className="section-header-aside">
          <p className="section-subtitle">
            Discover the latest expression of contemporary style. Precision-cut outerwear,
            organic heavyweight jersey, and fluid wool tailoring.
          </p>
          <Link to="/collections/new-arrivals" className="text-arrow-link">
            <span>EXPLORE COLLECTION</span>
            <ArrowRight size={14} strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <div className="product-grid-4">
        {newArrivals.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export const GenderCollectionsSection: React.FC = () => {
  return (
    <section className="gender-collections-wrap" id="shop-by-category">
      <div className="container section-header-row reveal">
        <div>
          <span className="eyebrow section-eyebrow">SHOP BY CATEGORY</span>
          <h2 className="editorial-heading section-title">MEN &amp; WOMEN.</h2>
        </div>
        <div className="section-header-aside">
          <p className="section-subtitle">
            Architectural tailoring and tactile essentials proportioned for every wardrobe.
          </p>
        </div>
      </div>

      <div className="gender-diptych container reveal">
        <Link to="/collections/men" className="diptych-panel">
          <img
            src="/assets/editorial/men-campaign.jpg"
            alt="THREADS Menswear Collection — layered slate tailoring"
            className="diptych-img"
            loading="lazy"
          />
          <div className="diptych-scrim" />
          <div className="diptych-content">
            <span className="eyebrow">MENSWEAR</span>
            <h3 className="editorial-heading diptych-title">MEN</h3>
            <p className="diptych-desc">
              Architectural outerwear, heavy Japanese selvedge, and relaxed pleated wool.
            </p>
            <span className="diptych-cta">
              EXPLORE COLLECTION <ArrowRight size={14} strokeWidth={1.5} />
            </span>
          </div>
        </Link>

        <Link to="/collections/women" className="diptych-panel">
          <img
            src="/assets/editorial/women-campaign.jpg"
            alt="THREADS Womenswear Collection — sculpted warm ivory tailoring"
            className="diptych-img"
            loading="lazy"
          />
          <div className="diptych-scrim" />
          <div className="diptych-content">
            <span className="eyebrow">WOMENSWEAR</span>
            <h3 className="editorial-heading diptych-title">WOMEN</h3>
            <p className="diptych-desc">
              Double-faced wool coats, 4-ply cashmere knits, and sculpted column silhouettes.
            </p>
            <span className="diptych-cta">
              EXPLORE COLLECTION <ArrowRight size={14} strokeWidth={1.5} />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
};

export const FullWidthCampaignSection: React.FC = () => {
  return (
    <section className="fullwidth-campaign reveal" aria-label="Full width editorial campaign">
      <div className="fullwidth-media-wrap">
        <img
          src="/assets/editorial/fullwidth-campaign.jpg"
          alt="THREADS Autumn Winter Architectural Campaign"
          className="fullwidth-campaign-img"
          loading="lazy"
        />
        <div className="fullwidth-overlay" />
      </div>
      <div className="fullwidth-content container">
        <span className="eyebrow">WINTER MONOLITH — CAMPAIGN 2026</span>
        <h2 className="editorial-heading fullwidth-title">
          MADE TO STAND APART.
        </h2>
        <p className="fullwidth-desc">
          Tailored against brutalist stone and quiet winter light—a study in weight,
          drape, and unhurried presence.
        </p>
        <Link to="/collections/the-signature-edit" className="btn-inverse">
          <span>EXPLORE CAMPAIGN</span>
          <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </div>
    </section>
  );
};

export const FeaturedCollectionsSection: React.FC = () => {
  return (
    <section className="editorial-section container reveal">
      <div className="section-header-row">
        <div>
          <span className="eyebrow section-eyebrow">CURATED UNIVERSES</span>
          <h2 className="editorial-heading section-title">FEATURED COLLECTIONS.</h2>
        </div>
        <div className="section-header-aside">
          <p className="section-subtitle">
            Four distinct wardrobes conceived around light, hour, and architectural form.
          </p>
        </div>
      </div>

      {/* Asymmetrical Editorial Grid */}
      <div className="collections-asymmetric-grid">
        <Link
          to="/collections/the-essentials"
          className="collection-tile tile-essentials"
        >
          <div className="tile-media">
            <img
              src="/assets/editorial/col-essentials.jpg"
              alt="The Essentials Collection"
              loading="lazy"
            />
          </div>
          <div className="tile-meta">
            <span className="eyebrow">01 — FOUNDATIONS</span>
            <h3 className="tile-title">THE ESSENTIALS.</h3>
            <p className="tile-copy">Pure Supima jersey and unbleached wool staples.</p>
          </div>
        </Link>

        <Link
          to="/collections/after-hours"
          className="collection-tile tile-afterhours"
        >
          <div className="tile-media">
            <img
              src="/assets/editorial/col-afterhours.jpg"
              alt="After Hours Collection"
              loading="lazy"
            />
          </div>
          <div className="tile-meta">
            <span className="eyebrow">02 — NOCTURNE</span>
            <h3 className="tile-title">AFTER HOURS.</h3>
            <p className="tile-copy">Fluid silk-wool coats and midnight tailoring.</p>
          </div>
        </Link>

        <Link
          to="/collections/street-culture"
          className="collection-tile tile-street"
        >
          <div className="tile-media">
            <img
              src="/assets/editorial/col-street.jpg"
              alt="Street Culture Collection"
            />
          </div>
          <div className="tile-meta">
            <span className="eyebrow">03 — UTILITY</span>
            <h3 className="tile-title">STREET CULTURE.</h3>
            <p className="tile-copy">520 GSM French terry &amp; technical shells.</p>
          </div>
        </Link>

        <Link
          to="/collections/the-signature-edit"
          className="collection-tile tile-signature"
        >
          <div className="tile-media">
            <img
              src="/assets/editorial/col-signature.jpg"
              alt="The Signature Edit"
            />
          </div>
          <div className="tile-meta">
            <span className="eyebrow">04 — ATELIER</span>
            <h3 className="tile-title">THE SIGNATURE EDIT.</h3>
            <p className="tile-copy">Numbered Italian double-faced outerwear.</p>
          </div>
        </Link>
      </div>
    </section>
  );
};

export const BrandStorySection: React.FC = () => {
  return (
    <section className="brand-story-section reveal">
      <div className="container brand-story-grid">
        <div className="brand-story-image-col">
          <div className="brand-story-frame">
            <img
              src="/assets/editorial/brand-story.jpg"
              alt="THREADS Atelier — precision wool tailoring and garment craft"
              className="brand-story-img"
            />
          </div>
          <span className="brand-story-caption">
            [ ATELIER NOTES — BIELLA / MILAN / ANTWERP ]
          </span>
        </div>

        <div className="brand-story-copy-col">
          <span className="eyebrow section-eyebrow">OUR PHILOSOPHY</span>
          <h2 className="editorial-heading brand-story-title">
            MORE THAN WHAT YOU WEAR.
          </h2>
          <p className="brand-story-lead">
            THREADS was founded on a singular conviction: clothing should amplify personal
            presence without ever demanding spectacle.
          </p>
          <p className="brand-story-body">
            Working with heritage mills across Biella, Como, Braga, and Okayama, our studio
            distills contemporary silhouettes down to pure proportion, tactile weight, and
            honest natural fibers. Every seam is considered, every tone calibrated to endure
            beyond the noise of seasonal cycles.
          </p>
          <div className="brand-story-metrics">
            <div>
              <span className="metric-val">100%</span>
              <span className="metric-label">TRACEABLE NATURAL FIBERS</span>
            </div>
            <div>
              <span className="metric-val">4</span>
              <span className="metric-label">PARTNER HERITAGE MILLS</span>
            </div>
            <div>
              <span className="metric-val">AW26</span>
              <span className="metric-label">SEASONAL ARCHIVE</span>
            </div>
          </div>
          <Link to="/about" className="btn-outline">
            <span>READ OUR STORY</span>
            <ArrowRight size={14} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export const FashionFilmSection: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (prefersReducedMotion && videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [prefersReducedMotion]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  return (
    <section className="fashion-film-section reveal" aria-label="Campaign fashion film">
      <div className="container">
        <div className="film-header">
          <div>
            <span className="eyebrow section-eyebrow">MOVING IMAGE — FILM 04</span>
            <h2 className="editorial-heading section-title">A NEW FORM OF EXPRESSION.</h2>
          </div>
          <p className="section-subtitle">
            Shot on location in minimal daylight—capturing movement, drape, and quiet tension.
          </p>
        </div>

        <div className="film-player-frame">
          {!videoFailed ? (
            <video
              ref={videoRef}
              className="film-video"
              src="/assets/video/campaign-film.mp4"
              poster="/assets/editorial/film-poster.jpg"
              autoPlay={!prefersReducedMotion}
              muted={isMuted}
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
            />
          ) : (
            <img
              src="/assets/editorial/film-poster.jpg"
              alt="THREADS Campaign Film Still"
              className="film-video film-kenburns"
            />
          )}

          <div className="film-scrim" />

          {!videoFailed && (
            <div className="film-controls">
              <button
                type="button"
                className="film-control-btn"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause campaign film' : 'Play campaign film'}
              >
                {isPlaying ? <Pause size={15} strokeWidth={1.5} /> : <Play size={15} strokeWidth={1.5} />}
                <span>{isPlaying ? 'PAUSE FILM' : 'PLAY FILM'}</span>
              </button>

              <button
                type="button"
                className="film-control-btn"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute film audio' : 'Mute film audio'}
              >
                {isMuted ? <VolumeX size={15} strokeWidth={1.5} /> : <Volume2 size={15} strokeWidth={1.5} />}
                <span>{isMuted ? 'SOUND OFF' : 'SOUND ON'}</span>
              </button>
            </div>
          )}

          <div className="film-corner-caption">
            <span>[ THREADS STUDIO FILM — 00:18 ]</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export const JournalSection: React.FC = () => {
  return (
    <section className="editorial-section container reveal" id="journal">
      <div className="section-header-row">
        <div>
          <span className="eyebrow section-eyebrow">THREADS EDITORIAL</span>
          <h2 className="editorial-heading section-title">THE JOURNAL.</h2>
        </div>
        <div className="section-header-aside">
          <p className="section-subtitle">
            Essays on material provenance, silhouette architecture, and contemporary dressing.
          </p>
          <Link to="/editorial" className="text-arrow-link">
            <span>ALL ARTICLES</span>
            <ArrowRight size={14} strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <div className="journal-grid-3">
        {EDITORIAL_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            to={`/editorial/${article.slug}`}
            className="journal-card"
          >
            <div className="journal-media">
              <img
                src={article.coverImage}
                alt={article.coverAlt}
                loading="lazy"
              />
            </div>
            <div className="journal-meta">
              <div className="journal-meta-top">
                <span>
                  {article.number} / {article.category}
                </span>
                <span>{article.readTime}</span>
              </div>
              <h3 className="journal-title">{article.title}</h3>
              <p className="journal-excerpt">{article.excerpt}</p>
              <span className="journal-read-link">
                READ ESSAY <ArrowRight size={13} strokeWidth={1.5} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const ClientExperienceSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
    showToast('Welcome to the THREADS Private Journal');
  };

  return (
    <section className="client-experience-section reveal">
      <div className="container">
        <div className="newsletter-band newsletter-band-clean">
          <div className="newsletter-copy">
            <span className="eyebrow">PRIVATE DISPATCH</span>
            <h3 className="editorial-heading newsletter-title">
              RECEIVE EARLY ACCESS TO SEASONAL DROPS.
            </h3>
            <p className="newsletter-note">
              Editorial notes, private previews, and atelier releases.
            </p>
          </div>

          {subscribed ? (
            <div className="newsletter-confirmed">
              <span>REGISTERED — THANK YOU FOR JOINING THREADS.</span>
            </div>
          ) : (
            <form className="newsletter-form" onSubmit={handleSubmit}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER YOUR EMAIL ADDRESS"
                aria-label="Email address for newsletter"
                className="newsletter-input"
              />
              <button type="submit" className="btn-primary">
                SUBSCRIBE
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
