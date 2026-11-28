import { Suspense } from 'react';
import type { Metadata } from 'next';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { WorkGallery } from '@/components/work/WorkGallery';
import { getWorkCases } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Our Work',
  description: 'Selected web apps, desktop systems, mobile builds, and AI products shipped by SoWeBuild.',
};

export default function WorkPage() {
  const cases = getWorkCases();

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <EyebrowPill>OUR WORK · PRODUCTION ARCHIVE</EyebrowPill>
          <SplitHeadline
            as="h1"
            size="section"
            line1="Selected work."
            line2="Shipped to production."
            className="mt-4"
          />
          <p className="mt-4 text-base text-charcoal">
            Real software engineered for speed, reliability, and clean daily operations.
          </p>
        </div>

        <Suspense fallback={<div className="h-64 rounded-[20px] border border-hairline bg-pure" />}>
          <WorkGallery items={cases} />
        </Suspense>
      </div>
    </section>
  );
}
