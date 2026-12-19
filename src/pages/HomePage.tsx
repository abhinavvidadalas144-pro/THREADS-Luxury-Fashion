import React, { useEffect } from 'react';
import { HeroCampaignSlider } from '../components/HeroCampaignSlider';
import {
  BrandStorySection,
  ClientExperienceSection,
  FashionFilmSection,
  FeaturedCollectionsSection,
  GenderCollectionsSection,
  NewArrivalsSection,
} from '../components/EditorialSections';
import { HeroCampaign } from '../types';

interface HomePageProps {
  onHeroThemeChange: (theme: HeroCampaign['theme']) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onHeroThemeChange }) => {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <main>
      <HeroCampaignSlider onThemeChange={onHeroThemeChange} />
      <NewArrivalsSection />
      <GenderCollectionsSection />
      <FeaturedCollectionsSection />
      <BrandStorySection />
      <FashionFilmSection />
      <ClientExperienceSection />
    </main>
  );
};
