import React, { useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import {
  AccountDrawer,
  BuyNowModal,
  SearchOverlay,
  ShoppingBagDrawer,
} from './components/Drawers';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import {
  AboutPage,
  ContactPage,
  EditorialArticlePage,
  EditorialListPage,
  FaqPage,
  InfoPage,
  WishlistPage,
} from './pages/EditorialPages';
import { PageLoader } from './components/PageLoader';
import { HeroCampaign } from './types';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ToastBanner: React.FC = () => {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;
  return (
    <div
      key={toastMessage}
      role="status"
      aria-live="polite"
      className="threads-toast"
    >
      {toastMessage}
    </div>
  );
};

const AppShell: React.FC = () => {
  const [heroTheme, setHeroTheme] = useState<HeroCampaign['theme']>('forest');

  return (
    <>
      <PageLoader />
      <ScrollToTop />
      <Header heroTheme={heroTheme} />
      <Routes>
        <Route path="/" element={<HomePage onHeroThemeChange={setHeroTheme} />} />
        <Route path="/collections/:slug" element={<CollectionPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/editorial" element={<EditorialListPage />} />
        <Route path="/editorial/:slug" element={<EditorialArticlePage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route
          path="/shipping"
          element={
            <InfoPage
              eyebrow="CLIENT LOGISTICS"
              title="SHIPPING & RETURNS."
              paragraphs={[
                'Complimentary DHL Express courier delivery is modeled on all demonstration orders above $400. Standard dispatch occurs within one business day from our Milan fulfillment studio.',
                'Unworn garments with original THREADS atelier seals may be returned within 30 days for complimentary collection or size exchange.',
                'Note: THREADS is a concept luxury fashion showcase; no physical transactions or shipments occur.',
              ]}
            />
          }
        />
        <Route
          path="/legal/privacy"
          element={
            <InfoPage
              eyebrow="LEGAL NOTICE"
              title="PRIVACY POLICY."
              paragraphs={[
                'THREADS operates locally within your browser as an interactive luxury e-commerce demonstration. Shopping bag items and wishlist selections are stored strictly in browser localStorage.',
                'No personal data, payment credentials, or newsletter submissions are transmitted to external servers.',
              ]}
            />
          }
        />
        <Route
          path="/legal/terms"
          element={
            <InfoPage
              eyebrow="LEGAL NOTICE"
              title="TERMS OF SERVICE."
              paragraphs={[
                'All garments, editorial essays, pricing, and checkout interfaces on THREADS are presented strictly for creative direction and front-end concept demonstration.',
                'No binding commercial orders or payment authorizations are created through this interface.',
              ]}
            />
          }
        />
        <Route path="*" element={<HomePage onHeroThemeChange={setHeroTheme} />} />
      </Routes>
      <Footer />
      <ShoppingBagDrawer />
      <BuyNowModal />
      <SearchOverlay />
      <AccountDrawer />
      <ToastBanner />
    </>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
