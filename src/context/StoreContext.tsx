import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, Product } from '../types';
import { PRODUCTS } from '../data/products';

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isAccountOpen: boolean;
  isBuyNowOpen: boolean;
  cartCount: number;
  cartSubtotal: number;
  cartPulseKey: number;
  lastAddedKey: string | null;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openAccount: () => void;
  closeAccount: () => void;
  openBuyNow: () => void;
  closeBuyNow: () => void;
  addToCart: (
    productId: string,
    color: string,
    size: string,
    quantity?: number,
    options?: { openDrawer?: boolean }
  ) => void;
  updateCartQuantity: (
    productId: string,
    color: string,
    size: string,
    delta: number
  ) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  getProductById: (id: string) => Product | undefined;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'threads_bag_v1';
const WISHLIST_STORAGE_KEY = 'threads_wishlist_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is CartItem =>
          item &&
          typeof item.productId === 'string' &&
          typeof item.selectedColor === 'string' &&
          typeof item.selectedSize === 'string' &&
          typeof item.quantity === 'number' &&
          item.quantity > 0
      );
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isBuyNowOpen, setIsBuyNowOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [lastAddedKey, setLastAddedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => setToastMessage(msg), []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!lastAddedKey) return;
    const timer = window.setTimeout(() => setLastAddedKey(null), 1200);
    return () => window.clearTimeout(timer);
  }, [lastAddedKey]);

  const getProductById = useCallback(
    (id: string) => PRODUCTS.find((p) => p.id === id),
    []
  );

  const addToCart = useCallback(
    (
      productId: string,
      color: string,
      size: string,
      quantity = 1,
      options?: { openDrawer?: boolean }
    ) => {
      const prod = PRODUCTS.find((p) => p.id === productId);
      if (!prod) return;

      const safeQty = Math.max(1, Math.min(10, Math.floor(quantity)));
      const variantKey = `${productId}-${color}-${size}`;

      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.productId === productId &&
            item.selectedColor === color &&
            item.selectedSize === size
        );
        if (existing) {
          return prev.map((item) =>
            item.productId === productId &&
            item.selectedColor === color &&
            item.selectedSize === size
              ? { ...item, quantity: Math.min(10, item.quantity + safeQty) }
              : item
          );
        }
        return [
          ...prev,
          { productId, selectedColor: color, selectedSize: size, quantity: safeQty },
        ];
      });

      setCartPulseKey((k) => k + 1);
      setLastAddedKey(variantKey);
      showToast(`Added ${prod.name} (${color} · ${size}) to Shopping Bag`);

      if (options?.openDrawer !== false) {
        setIsSearchOpen(false);
        setIsAccountOpen(false);
        setIsBuyNowOpen(false);
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, color: string, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId &&
            item.selectedColor === color &&
            item.selectedSize === size
              ? { ...item, quantity: Math.min(10, item.quantity + delta) }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
      setCartPulseKey((k) => k + 1);
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, color: string, size: string) => {
      const prod = PRODUCTS.find((p) => p.id === productId);
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.productId === productId &&
              item.selectedColor === color &&
              item.selectedSize === size
            )
        )
      );
      if (prod) {
        showToast(`Removed ${prod.name} from Shopping Bag`);
      }
    },
    [showToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const prod = PRODUCTS.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (prod) showToast(`Removed ${prod.name} from Wishlist`);
          return prev.filter((id) => id !== productId);
        }
        if (prod) showToast(`Saved ${prod.name} to Wishlist`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = PRODUCTS.find((p) => p.id === item.productId);
        return sum + (prod ? prod.price * item.quantity : 0);
      }, 0),
    [cart]
  );

  const openCart = useCallback(() => {
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    setIsBuyNowOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openSearch = useCallback(() => {
    setIsCartOpen(false);
    setIsAccountOpen(false);
    setIsBuyNowOpen(false);
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const openAccount = useCallback(() => {
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setIsBuyNowOpen(false);
    setIsAccountOpen(true);
  }, []);

  const closeAccount = useCallback(() => setIsAccountOpen(false), []);

  const openBuyNow = useCallback(() => {
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    setIsBuyNowOpen(true);
  }, []);

  const closeBuyNow = useCallback(() => setIsBuyNowOpen(false), []);

  return (
    <StoreContext.Provider
      value={{
        products: PRODUCTS,
        cart,
        wishlist,
        isCartOpen,
        isSearchOpen,
        isAccountOpen,
        isBuyNowOpen,
        cartCount,
        cartSubtotal,
        cartPulseKey,
        lastAddedKey,
        toastMessage,
        openCart,
        closeCart,
        openSearch,
        closeSearch,
        openAccount,
        closeAccount,
        openBuyNow,
        closeBuyNow,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        getProductById,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextValue => {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
};
