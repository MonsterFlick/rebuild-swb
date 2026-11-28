import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { MetricOdometer } from '@/components/studio/MetricOdometer';

export function ProofBand() {
  return (
    <section
      data-surface="dark"
      className="relative overflow-hidden border-y border-hairline-dark bg-ink py-24 text-alabaster lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[480px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, rgba(109, 40, 217, 0.04) 48%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        <EyebrowPill surface="dark">CRAFT &amp; STUDIO PROOF</EyebrowPill>
        <SplitHeadline
          as="h2"
          size="section"
          surface="dark"
          line1="Zero agency layers."
          line2="Direct to the builders."
          className="mt-5"
        />

        <div className="mt-14 grid divide-y divide-hairline-dark border-y border-hairline-dark sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-8 sm:pr-8">
            <MetricOdometer value={100} suffix="%" label="Client IP & Code Ownership" />
          </div>
          <div className="py-8 sm:px-8">
            <MetricOdometer value={60} suffix="fps" label="Locked Interaction Budget" />
          </div>
          <div className="py-8 sm:pl-8">
            <MetricOdometer value={24} suffix="h" label="Direct Engineer Response" />
          </div>
        </div>
      </div>
    </section>
  );
}
