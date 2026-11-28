import { HeroBand } from '@/components/home/HeroBand';
import { SelectedWorkBand } from '@/components/home/SelectedWorkBand';
import { EcosystemBentoBand } from '@/components/home/EcosystemBentoBand';
import { ProofBand } from '@/components/home/ProofBand';
import { FinalCtaBand } from '@/components/home/FinalCtaBand';
import { getFeaturedWorkCases, getPublishedBlogs } from '@/lib/content';

export default function HomePage() {
  const featuredWork = getFeaturedWorkCases();
  const latestGuide = getPublishedBlogs().find((p) => p.type === 'guide') || getPublishedBlogs()[0];

  return (
    <>
      <HeroBand />
      <SelectedWorkBand cases={featuredWork} />
      <EcosystemBentoBand latestGuide={latestGuide} />
      <ProofBand />
      <FinalCtaBand />
    </>
  );
}
