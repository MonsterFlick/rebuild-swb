import type { Metadata } from 'next';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { StoreCatalog } from '@/components/store/StoreCatalog';
import { STORE_PRODUCTS } from '@/content/store/products';

export const metadata: Metadata = {
  title: 'SoWeBuild Store',
  description:
    'Downloadable desktop applications (.exe), Android builds (.apk), business systems, and engineering playbooks built by SoWeBuild.',
};

export default function StorePage() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <EyebrowPill>SOWEBUILD STORE · FREE &amp; PAID RELEASES</EyebrowPill>
          <SplitHeadline
            as="h1"
            size="section"
            line1="Studio software."
            line2="Ready to deploy."
            className="mt-4"
          />
          <p className="mt-4 text-base text-charcoal">
            Signed installers and playbooks delivered directly from Cloudflare R2 to your library.
          </p>
        </div>

        <StoreCatalog products={STORE_PRODUCTS} />
      </div>
    </section>
  );
}
