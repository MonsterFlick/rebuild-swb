import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { StoreCatalog } from '@/components/store/StoreCatalog';
import { STORE_PRODUCTS } from '@/content/store/products';

export const metadata: Metadata = {
  title: 'SoWeBuild Store',
  description:
    'Downloadable desktop applications (.exe), Android builds (.apk), business systems, and engineering playbooks built by SoWeBuild.',
};

export default function StorePage() {
  return (
    <SectionPageShell
      eyebrow="SOWEBUILD STORE · FREE & PAID RELEASES"
      brandWords={['Studio', 'software']}
      highlightWords={['ready', 'to', 'deploy']}
      description="Signed installers and playbooks delivered directly from Cloudflare R2 to your library."
    >
      <Suspense fallback={<div className="h-64 rounded-[20px] border border-hairline bg-pure" />}>
        <StoreCatalog products={STORE_PRODUCTS} />
      </Suspense>
    </SectionPageShell>
  );
}
