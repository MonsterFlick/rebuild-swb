export type StoreCategory =
  | 'Desktop Apps'
  | 'Android Apps'
  | 'Business System'
  | 'Books & Playbooks'
  | 'Template / Kit';

export type StorePlatform = 'Windows' | 'Android' | 'Web' | 'PDF' | 'macOS';

export interface StoreProduct {
  slug: string;
  title: string;
  tagline: string;
  category: StoreCategory;
  pricingType: 'free' | 'paid';
  priceInr: number;
  version: string;
  platforms: StorePlatform[];
  fileSizeLabel: string;
  r2AssetKey: string;
  checksumSha256: string;
  screenshots: string[];
  features: string[];
  requirements: string[];
  featured: boolean;
  accentLabel: string;
}

export const STORE_PRODUCTS: StoreProduct[] = [];

export const STORE_CATEGORIES: readonly ('All' | StoreCategory)[] = [
  'All',
  'Business System',
  'Desktop Apps',
  'Android Apps',
  'Books & Playbooks',
  'Template / Kit',
];

export function getStoreProductBySlug(slug: string): StoreProduct | undefined {
  return STORE_PRODUCTS.find((p) => p.slug === slug);
}

/**
 * Authoritative server-side pricing calculation.
 * Strips unknown slugs, free products, and already-owned products so client-tampered prices are impossible.
 */
export function resolveAuthoritativeCheckout(
  requestedSlugs: string[],
  ownedSlugs: Set<string> = new Set()
): {
  items: { product: StoreProduct; unitPricePaise: number }[];
  totalPaise: number;
} {
  const uniqueSlugs = Array.from(new Set(requestedSlugs));
  const items: { product: StoreProduct; unitPricePaise: number }[] = [];

  for (const slug of uniqueSlugs) {
    const product = getStoreProductBySlug(slug);
    if (!product) continue;
    if (product.pricingType !== 'paid' || product.priceInr <= 0) continue;
    if (ownedSlugs.has(product.slug)) continue;
    items.push({
      product,
      unitPricePaise: Math.round(product.priceInr * 100),
    });
  }

  const totalPaise = items.reduce((sum, item) => sum + item.unitPricePaise, 0);
  return { items, totalPaise };
}
