import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { HERO_CAMPAIGNS } from '../data/campaigns';
import { HeroCampaign } from '../types';
import './HeroCampaignSlider.css';

interface HeroCampaignSliderProps {
  onThemeChange?: (theme: HeroCampaign['theme']) => void;
}

const SLIDE_INTERVAL_MS = 3000;

export const HeroCampaignSlider: React.FC<HeroCampaignSliderProps> = ({ onThemeChange }) => {
  const [current, setCurrent] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const currentRef = useRef(0);
  const touchStartX = useRef<number | null>(null);
  const total = HERO_CAMPAIGNS.length;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const goTo = useCallback(
    (nextIdx: number, dir: 'next' | 'prev' = 'next') => {
      const normalized = ((nextIdx % total) + total) % total;
      const activeIdx = currentRef.current;
      if (normalized === activeIdx) return;
      currentRef.current = normalized;
      setDirection(dir);
      setPrevIndex(activeIdx);
      setCurrent(normalized);
    },
    [total]
  );

  useEffect(() => {
    currentRef.current = current;
    onThemeChange?.(HERO_CAMPAIGNS[current].theme);
  }, [current, onThemeChange]);

  // Continuous 3-second autoplay (does not stop on hover or click)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const id = window.setInterval(() => {
      const nextIdx = (currentRef.current + 1) % total;
      goTo(nextIdx, 'next');
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, total, goTo]);

  useEffect(() => {
    if (prevIndex === null) return;
    const t = window.setTimeout(() => setPrevIndex(null), 960);
    return () => window.clearTimeout(t);
  }, [prevIndex]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 16, y: ny * 10 });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goTo(currentRef.current + 1, 'next');
      else goTo(currentRef.current - 1, 'prev');
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="hero-campaign-section"
      aria-roledescription="carousel"
      aria-label="Featured fashion campaigns"
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="hero-slides-viewport">
        {HERO_CAMPAIGNS.map((slide, idx) => {
          const isActive = idx === current;
          const isExiting = idx === prevIndex;
          const slideClass = isActive
            ? `is-active enter-${direction}`
            : isExiting
            ? `is-exiting exit-${direction}`
            : 'is-idle';

          const isLightTheme = slide.theme === 'ivory' || slide.theme === 'earthy';

          return (
            <article
              key={slide.id}
              className={`hero-slide hero-slide--${slide.theme} ${slideClass}`}
              style={{
                backgroundColor: slide.bgColor,
                backgroundImage: slide.bgGradient,
                color: slide.textColor,
              }}
              aria-hidden={!isActive}
            >
              {/* Subtle editorial poster margin lines */}
              <div className="hero-poster-frame" aria-hidden="true">
                <span className="poster-rule-top" />
                <span className="poster-rule-bottom" />
              </div>

              {/* Layer 1: Oversized Typography behind the model */}
              <div
                className="hero-oversized-type"
                style={{
                  color: slide.displayTextColor,
                  transform: isActive
                    ? `translate3d(${parallax.x * -0.55}px, ${parallax.y * -0.35}px, 0)`
                    : undefined,
                }}
                aria-hidden="true"
              >
                {slide.headlineLines.map((line, i) => (
                  <span key={i} className="oversized-line">
                    {line}
                  </span>
                ))}
              </div>

              {/* Bracketed editorial micro-labels */}
              <div className="hero-meta-strip" style={{ color: slide.accentColor }}>
                <span>{slide.metaLeft}</span>
                <span className="meta-center-hide">{slide.metaCenter}</span>
                <span>{slide.metaRight}</span>
              </div>

              {/* Layer 2: Foreground Editorial Model overlapping typography (transparent cutout) */}
              <div
                className="hero-model-stage"
                style={{
                  transform: isActive
                    ? `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.25}px, 0)`
                    : undefined,
                }}
              >
                <img
                  src={slide.modelImage}
                  alt={slide.modelAlt}
                  className="hero-model-img is-cutout"
                />
              </div>

              {/* Layer 3A: Bottom-Left Campaign Editorial Info */}
              <div className="hero-info-block">
                <span className="eyebrow hero-eyebrow" style={{ color: slide.accentColor }}>
                  {slide.eyebrow}
                </span>
                <h1 className="hero-accessible-title">
                  {slide.headlineLines.join(' ')}
                </h1>
                <p className="hero-description">{slide.description}</p>
                <div className="hero-cta-row">
                  <Link
                    to={slide.ctaHref}
                    className={isLightTheme ? 'btn-primary' : 'btn-inverse'}
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </Link>
                </div>
              </div>

              {/* Layer 3B: Floating Secondary Product Composition */}
              <Link
                to={slide.floatingProductHref}
                className="hero-floating-product"
                style={{
                  transform: isActive
                    ? `translate3d(${parallax.x * 0.9}px, ${parallax.y * 0.7}px, 0) rotate(-3deg)`
                    : 'rotate(-3deg)',
                }}
                aria-label={`View ${slide.floatingProductTitle}`}
              >
                <div className="floating-product-frame">
                  <img
                    src={slide.floatingProductImage}
                    alt={slide.floatingProductTitle}
                    className="floating-product-img"
                  />
                </div>
                <div className="floating-product-caption">
                  <div>
                    <span className="floating-caption-label">FEATURED PIECE</span>
                    <p className="floating-caption-title">{slide.floatingProductTitle}</p>
                  </div>
                  <div className="floating-caption-price-row">
                    <span>{slide.floatingProductPrice}</span>
                    <ArrowUpRight size={14} strokeWidth={1.5} />
                  </div>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
};
