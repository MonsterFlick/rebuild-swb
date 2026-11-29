import { AwwwardsLanding } from '@/components/home/AwwwardsLanding';
import { SelectedWorkBand } from '@/components/home/SelectedWorkBand';
import { AboutStudioBand } from '@/components/home/AboutStudioBand';
import { EcosystemBentoBand } from '@/components/home/EcosystemBentoBand';
import { FinalCtaBand } from '@/components/home/FinalCtaBand';
import { getFeaturedWorkCases } from '@/lib/content';

export default function HomePage() {
  const featuredWork = getFeaturedWorkCases();

  return (
    <>
      <AwwwardsLanding>
        <SelectedWorkBand cases={featuredWork} />
      </AwwwardsLanding>
      <AboutStudioBand />
      <EcosystemBentoBand />
      <FinalCtaBand />
    </>
  );
}
