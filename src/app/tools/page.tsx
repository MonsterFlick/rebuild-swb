import type { Metadata } from 'next';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { ToolsHub } from '@/components/tools/ToolsHub';
import { getVisibleTools } from '@/tools/registry';

export const metadata: Metadata = {
  title: 'Online Browser Tools',
  description:
    'Free, instant, zero-login browser utilities starting with QR Code Maker. Runs 100% locally.',
  alternates: {
    canonical: '/tools',
  },
};

export default function ToolsPage() {
  const visibleTools = getVisibleTools();
  return (
    <SectionPageShell
      eyebrow="FREE BROWSER UTILITIES · NO SIGN-UP"
      brandWords={['Instant', 'tools']}
      highlightWords={['100%', 'local', 'in', 'browser']}
      description="Fast, privacy-first utilities that run completely inside your browser tab."
    >
      <ToolsHub tools={visibleTools} />
    </SectionPageShell>
  );
}
