'use client';

import * as React from 'react';
import { getStoreProductBySlug, type StoreProduct } from '@/content/store/products';

const STORAGE_KEY = 'swb_cart_slugs_v1';
const CART_EVENT = 'swb-cart-updated';
const EMPTY_SLUGS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_SLUGS;

function readStoredSlugs(): string[] {
  if (typeof window === 'undefined') return EMPTY_SLUGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_SLUGS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (s): s is string =>
          typeof s === 'string' && getStoreProductBySlug(s)?.pricingType === 'paid'
      );
      cachedParsed = Array.from(new Set(valid));
      return cachedParsed;
    }
  } catch {
    // Ignore malformed localStorage
  }
  cachedParsed = EMPTY_SLUGS;
  return cachedParsed;
}

function writeStoredSlugs(next: string[]) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeCart(onStoreChange: () => void) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => onStoreChange();
  window.addEventListener('storage', handler);
  window.addEventListener(CART_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(CART_EVENT, handler);
  };
}

interface CartContextValue {
  slugs: string[];
  items: StoreProduct[];
  totalInr: number;
  count: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (slug: string, openDrawer?: boolean) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
  hasItem: (slug: string) => boolean;
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const slugs = React.useSyncExternalStore(
    subscribeCart,
    readStoredSlugs,
    () => EMPTY_SLUGS
  );
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const items = React.useMemo(
    () =>
      slugs
        .map((slug) => getStoreProductBySlug(slug))
        .filter((p): p is StoreProduct => Boolean(p && p.pricingType === 'paid')),
    [slugs]
  );

  const totalInr = React.useMemo(
    () => items.reduce((sum, item) => sum + item.priceInr, 0),
    [items]
  );

  const addItem = React.useCallback((slug: string, openDrawer = true) => {
    const product = getStoreProductBySlug(slug);
    if (!product || product.pricingType !== 'paid') return;
    const current = readStoredSlugs();
    if (!current.includes(slug)) {
      writeStoredSlugs([...current, slug]);
    }
    if (openDrawer) setDrawerOpen(true);
  }, []);

  const removeItem = React.useCallback((slug: string) => {
    const current = readStoredSlugs();
    writeStoredSlugs(current.filter((item) => item !== slug));
  }, []);

  const clearCart = React.useCallback(() => {
    writeStoredSlugs([]);
  }, []);

  const hasItem = React.useCallback((slug: string) => slugs.includes(slug), [slugs]);

  const value = React.useMemo<CartContextValue>(
    () => ({
      slugs,
      items,
      totalInr,
      count: items.length,
      drawerOpen,
      setDrawerOpen,
      addItem,
      removeItem,
      clearCart,
      hasItem,
    }),
    [slugs, items, totalInr, drawerOpen, addItem, removeItem, clearCart, hasItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
