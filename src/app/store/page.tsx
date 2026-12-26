import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { StoreCatalog } from '@/components/store/StoreCatalog';
import { STORE_PRODUCTS } from '@/content/store/products';

export const metadata: Metadata = {
  title: 'SoWeBuild Store',
  description:
    'Downloadable desktop apps, Android apps, business systems, and engineering playbooks built by SoWeBuild.',
  alternates: {
    canonical: '/store',
  },
  ...(STORE_PRODUCTS.length === 0
    ? {
        robots: {
          index: false,
          follow: true,
        },
      }
    : {}),
};

export default function StorePage() {
  return (
    <SectionPageShell
      eyebrow="SOWEBUILD STORE · SOFTWARE & BOOKS"
      brandWords={['Studio', 'software']}
      highlightWords={['ready', 'to', 'deploy']}
      description="Production desktop apps, Android companions, and engineering playbooks delivered directly to your library."
    >
      <Suspense fallback={<div className="h-64 rounded-[20px] border border-hairline bg-pure" />}>
        <StoreCatalog products={STORE_PRODUCTS} />
      </Suspense>
    </SectionPageShell>
  );
}
