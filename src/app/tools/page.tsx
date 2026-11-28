import type { Metadata } from 'next';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { ToolsHub } from '@/components/tools/ToolsHub';
import { TOOLS_REGISTRY } from '@/tools/registry';

export const metadata: Metadata = {
  title: 'Online Browser Tools',
  description:
    'Free, instant, zero-login browser utilities including QR Code Maker and JSON Formatter. Runs 100% locally.',
};

export default function ToolsPage() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <EyebrowPill>FREE BROWSER UTILITIES · NO SIGN-UP</EyebrowPill>
          <SplitHeadline
            as="h1"
            size="section"
            line1="Instant tools."
            line2="100% local in your browser."
            className="mt-4"
          />
        </div>

        <ToolsHub tools={TOOLS_REGISTRY} />
      </div>
    </section>
  );
}
