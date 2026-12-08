import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { WorkGallery } from '@/components/work/WorkGallery';
import { getWorkCases } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Our Work',
  description: 'Selected web apps, desktop systems, mobile builds, and AI products shipped by SoWeBuild.',
  alternates: {
    canonical: '/work',
  },
};

export default function WorkPage() {
  const cases = getWorkCases();

  return (
    <SectionPageShell
      eyebrow="OUR WORK · PRODUCTION ARCHIVE"
      brandWords={['Selected', 'work']}
      highlightWords={['shipped', 'to', 'production']}
      description="Real software engineered for speed, reliability, and clean daily operations."
    >
      <Suspense fallback={<div className="h-64 rounded-[20px] border border-hairline bg-pure" />}>
        <WorkGallery items={cases} />
      </Suspense>
    </SectionPageShell>
  );
}
