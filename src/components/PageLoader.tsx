import React, { useEffect, useState } from 'react';
import './PageLoader.css';

const SESSION_KEY = 'threads_intro_seen';

export const PageLoader: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined') return false;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore
    }
    const fadeTimer = window.setTimeout(() => setLeaving(true), 780);
    const hideTimer = window.setTimeout(() => setVisible(false), 1280);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`threads-loader ${leaving ? 'is-leaving' : ''}`}
      aria-hidden="true"
    >
      <div className="threads-loader-inner">
        <span className="threads-loader-wordmark">THREADS</span>
        <span className="threads-loader-rule" />
        <span className="threads-loader-tagline">WEAR YOUR IDENTITY</span>
      </div>
    </div>
  );
};
