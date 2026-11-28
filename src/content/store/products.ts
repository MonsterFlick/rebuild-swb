export type StoreCategory =
  | 'Desktop Software (.exe)'
  | 'Mobile App (.apk)'
  | 'Business System'
  | 'Ebook / PDF'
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

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    slug: 'hotel-management-system',
    title: 'Hotel Management System',
    tagline: 'Offline-first front desk, GST billing, and housekeeping for properties.',
    category: 'Business System',
    pricingType: 'paid',
    priceInr: 2499,
    version: 'v1.4.0',
    platforms: ['Windows'],
    fileSizeLabel: '148 MB',
    r2AssetKey: 'releases/hotel-ms/sowebuild-hotel-ms-v1.4.0-setup.exe',
    checksumSha256: '8f9a2c4b6e1d0f3a7b5c9d2e4f6a8b0c1d3e5f7a9b2c4d6e8f0a1b3c5d7e9f1a',
    screenshots: ['Front Desk & Room Grid', 'GST Invoice Engine', 'Daily Revenue Analytics'],
    features: [
      'Instant room check-in, check-out, and visual floor occupancy board',
      'GST-compliant invoice printing with thermal & A4 PDF receipts',
      'Offline SQLite storage with encrypted automated local backups',
      'Staff role permissions, shift handovers, and housekeeping queue',
    ],
    requirements: [
      'Windows 10 / 11 (64-bit)',
      '4 GB RAM minimum (8 GB recommended)',
      '300 MB available disk space',
    ],
    featured: true,
    accentLabel: 'FLAGSHIP .EXE',
  },
  {
    slug: 'swb-engineering-playbook',
    title: 'SoWeBuild Engineering Playbook',
    tagline: 'Production Next.js, Cloudflare Edge, and system design handbook.',
    category: 'Ebook / PDF',
    pricingType: 'free',
    priceInr: 0,
    version: 'v2.0.0',
    platforms: ['PDF'],
    fileSizeLabel: '18.4 MB',
    r2AssetKey: 'releases/playbooks/sowebuild-engineering-playbook-v2.0.pdf',
    checksumSha256: '3c1d9e7f5a2b4c6d8e0f1a3b5c7d9e1f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d',
    screenshots: ['Architecture Blueprints', '60fps Motion Checklist', 'Edge Deployment Guide'],
    features: [
      '140-page typeset handbook engineered in Brand System v2.0',
      'Real-world Cloudflare Workers, Supabase, and R2 deployment blueprints',
      'Performance budgeting checklists for locked 60fps web apps',
      'Lifetime access to all future v2.x PDF revisions in your library',
    ],
    requirements: ['Any PDF reader on desktop, tablet, or mobile'],
    featured: true,
    accentLabel: 'FREE PLAYBOOK',
  },
  {
    slug: 'fieldops-android-companion',
    title: 'FieldOps Inventory APK',
    tagline: 'Barcode stock counter and dispatch scanner built for warehouses.',
    category: 'Mobile App (.apk)',
    pricingType: 'paid',
    priceInr: 999,
    version: 'v1.2.1',
    platforms: ['Android'],
    fileSizeLabel: '42.6 MB',
    r2AssetKey: 'releases/fieldops/sowebuild-fieldops-v1.2.1.apk',
    checksumSha256: '5a7b9c1d3e5f7a9b1c3d5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b',
    screenshots: ['Camera Barcode Scanner', 'Offline Queue Sync', 'CSV & Excel Export'],
    features: [
      'High-speed camera barcode and QR SKU capture with haptic confirmation',
      'Works completely offline inside basements and cold-storage depots',
      'One-tap CSV/Excel ledger export and webhook sync to ERPs',
    ],
    requirements: ['Android 10 (API 29) or higher', 'Rear camera with autofocus'],
    featured: true,
    accentLabel: 'SIGNED .APK',
  },
  {
    slug: 'invoice-desk-lite',
    title: 'InvoiceDesk Studio Utility',
    tagline: 'Fast desktop GST & USD invoice generator for solo freelancers.',
    category: 'Desktop Software (.exe)',
    pricingType: 'free',
    priceInr: 0,
    version: 'v1.1.0',
    platforms: ['Windows'],
    fileSizeLabel: '64.2 MB',
    r2AssetKey: 'releases/invoicedesk/sowebuild-invoicedesk-v1.1.0-setup.exe',
    checksumSha256: '9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d',
    screenshots: ['Clean Invoice Composer', 'Client Directory', 'Instant Branded PDF'],
    features: [
      'Zero subscription fee with 100% local client and invoice history',
      'Dual INR (GST) and international USD invoice templates',
      'Instant vector PDF export ready for WhatsApp or email delivery',
    ],
    requirements: ['Windows 10 / 11 (64-bit)', '200 MB disk space'],
    featured: false,
    accentLabel: 'FREE .EXE',
  },
];

export const STORE_CATEGORIES: readonly ('All' | StoreCategory)[] = [
  'All',
  'Business System',
  'Desktop Software (.exe)',
  'Mobile App (.apk)',
  'Ebook / PDF',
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
