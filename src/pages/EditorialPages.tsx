import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { EDITORIAL_ARTICLES } from '../data/articles';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import './EditorialPages.css';

export const EditorialListPage: React.FC = () => {
  return (
    <main className="editorial-subpage">
      <div className="container">
        <header className="subpage-header">
          <span className="eyebrow section-eyebrow">THREADS EDITORIAL</span>
          <h1 className="editorial-heading subpage-title">THE JOURNAL.</h1>
          <p className="subpage-lead">
            Long-form notes on architectural proportion, heritage mills, and contemporary uniform.
          </p>
        </header>

        <div className="journal-grid-3">
          {EDITORIAL_ARTICLES.map((article) => (
            <Link key={article.slug} to={`/editorial/${article.slug}`} className="journal-card">
              <div className="journal-media">
                <img src={article.coverImage} alt={article.coverAlt} />
              </div>
              <div className="journal-meta">
                <div className="journal-meta-top">
                  <span>{article.number} / {article.category}</span>
                  <span>{article.readTime}</span>
                </div>
                <h2 className="journal-title">{article.title}</h2>
                <p className="journal-excerpt">{article.excerpt}</p>
                <span className="journal-read-link">
                  READ ESSAY <ArrowRight size={13} strokeWidth={1.5} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
};

export const EditorialArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = EDITORIAL_ARTICLES.find((a) => a.slug === slug) || EDITORIAL_ARTICLES[0];
  const featured = PRODUCTS.filter((p) => article.featuredProductIds.includes(p.id));

  return (
    <main className="editorial-subpage">
      <div className="container article-container">
        <Link to="/editorial" className="article-back-link">
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>BACK TO JOURNAL</span>
        </Link>

        <header className="article-header">
          <div className="article-meta-row">
            <span>{article.category}</span>
            <span>{article.date}</span>
            <span>BY {article.author}</span>
            <span>{article.readTime}</span>
          </div>
          <h1 className="editorial-heading article-title">{article.title}</h1>
          <p className="article-excerpt">{article.excerpt}</p>
        </header>

        <div className="article-hero-img-wrap">
          <img src={article.coverImage} alt={article.coverAlt} />
        </div>

        <blockquote className="article-pullquote">&ldquo;{article.pullQuote}&rdquo;</blockquote>

        <div className="article-body">
          {article.body.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <section className="article-featured-products">
          <div className="subgrid-header">
            <h2 className="subgrid-title">FEATURED IN THIS STUDY</h2>
            <Link to="/collections/all" className="text-arrow-link">
              SHOP COLLECTION
            </Link>
          </div>
          <div className="product-grid-4">
            {featured.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export const WishlistPage: React.FC = () => {
  const { wishlist } = useStore();
  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <main className="editorial-subpage">
      <div className="container">
        <header className="subpage-header">
          <span className="eyebrow section-eyebrow">SAVED ARCHIVE</span>
          <h1 className="editorial-heading subpage-title">
            WISHLIST<sup className="collection-count-sup">{savedProducts.length}</sup>
          </h1>
          <p className="subpage-lead">
            Your curated selection of THREADS silhouettes, saved locally across sessions.
          </p>
        </header>

        {savedProducts.length === 0 ? (
          <div className="wishlist-empty">
            <p>You have no saved garments yet.</p>
            <Link to="/collections/new-arrivals" className="btn-primary">
              EXPLORE NEW ARRIVALS
            </Link>
          </div>
        ) : (
          <div className="product-grid-4">
            {savedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <main className="editorial-subpage">
      <div className="container">
        <header className="subpage-header">
          <span className="eyebrow section-eyebrow">HOUSE MANIFESTO</span>
          <h1 className="editorial-heading subpage-title">MORE THAN WHAT YOU WEAR.</h1>
          <p className="subpage-lead">
            WEAR YOUR IDENTITY. Founded as a study in architectural minimalism, natural fibers,
            and unhurried permanence.
          </p>
        </header>

        <div className="about-split">
          <div className="about-img-wrap">
            <img src="/assets/editorial/brand-story.jpg" alt="THREADS Atelier craft" />
          </div>
          <div className="about-copy">
            <h2>THE ARCHITECTURE OF STILLNESS</h2>
            <p>
              THREADS rejects the disposable velocity of conventional seasonal drops. Each
              garment begins with textile provenance—double-faced virgin wool from Como,
              high-twist gabardine from Biella, 520 GSM organic loopback cotton from Braga,
              and unsanforized selvedge denim from Okayama.
            </p>
            <p>
              Our silhouettes are proportioned to move with effortless quietude: dropped
              shoulders, deep forward pleats, concealed horn closures, and mineral palettes
              that remain coherent year after year.
            </p>
            <Link to="/collections/the-signature-edit" className="btn-primary">
              EXPLORE THE SIGNATURE EDIT
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export const FaqPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'Is THREADS a live retail store or a concept showcase?',
      a: 'THREADS is presented here as a complete concept luxury fashion e-commerce showcase. Shopping bag items and wishlist saves persist locally in your browser; demonstration checkout does not process real payments or physical orders.',
    },
    {
      q: 'How are THREADS silhouettes sized?',
      a: 'Our outerwear and knitwear are cut with intentional architectural volume. Numeric trousers (44–52) follow true European tailoring standards. Detailed fit guidance appears on every product detail page.',
    },
    {
      q: 'Where are garments milled and tailored?',
      a: 'Partner ateliers operate across Milan, Como, Biella, Braga (Portugal), Hawick (Scotland), and Okayama (Japan), prioritizing traceable natural fibers.',
    },
    {
      q: 'What is the demonstration shipping & returns policy?',
      a: 'Under our standard studio policy model, orders over $400 qualify for complimentary insured express dispatch with 30-day complimentary returns.',
    },
  ];

  return (
    <main className="editorial-subpage">
      <div className="container narrow-container">
        <header className="subpage-header">
          <span className="eyebrow section-eyebrow">CLIENT SERVICES</span>
          <h1 className="editorial-heading subpage-title">FREQUENTLY ASKED QUESTIONS.</h1>
        </header>

        <div className="faq-list">
          {faqs.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => setOpenIdx(open ? null : idx)}
                >
                  <span>{item.q}</span>
                  {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {open && <p className="faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};

export const InfoPage: React.FC<{
  eyebrow: string;
  title: string;
  paragraphs: string[];
}> = ({ eyebrow, title, paragraphs }) => {
  return (
    <main className="editorial-subpage">
      <div className="container narrow-container">
        <header className="subpage-header">
          <span className="eyebrow section-eyebrow">{eyebrow}</span>
          <h1 className="editorial-heading subpage-title">{title}</h1>
        </header>
        <div className="info-paragraphs">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </main>
  );
};

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [sent, setSent] = useState(false);

  return (
    <main className="editorial-subpage">
      <div className="container narrow-container">
        <header className="subpage-header">
          <span className="eyebrow section-eyebrow">CLIENT ADVISORY</span>
          <h1 className="editorial-heading subpage-title">CONTACT STUDIO.</h1>
          <p className="subpage-lead">
            For sizing consultation, textile inquiries, or editorial press requests (demonstration
            contact form).
          </p>
        </header>

        {sent ? (
          <div className="concept-notice-banner">
            INQUIRY LOGGED LOCALLY — THANK YOU FOR REACHING OUT TO THREADS ATELIER.
          </div>
        ) : (
          <form
            className="checkout-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              showToast('Inquiry submitted (Concept Demo)');
            }}
          >
            <label className="form-field">
              <span>NAME</span>
              <input type="text" required placeholder="Your full name" />
            </label>
            <label className="form-field">
              <span>EMAIL</span>
              <input type="email" required placeholder="you@example.com" />
            </label>
            <label className="form-field">
              <span>SUBJECT</span>
              <input type="text" required placeholder="Sizing Inquiry / Press / Order Assistance" />
            </label>
            <button type="submit" className="btn-primary">
              SEND INQUIRY
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
