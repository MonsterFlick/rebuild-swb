import type { Metadata } from 'next';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { ToolsHub } from '@/components/tools/ToolsHub';
import { TOOLS_REGISTRY } from '@/tools/registry';

export const metadata: Metadata = {
  title: 'Online Browser Tools',
  description:
    'Free, instant, zero-login browser utilities including QR Code Maker and JSON Formatter. Runs 100% locally.',
};

export default function ToolsPage() {
  return (
    <SectionPageShell
      eyebrow="FREE BROWSER UTILITIES · NO SIGN-UP"
      brandWords={['Instant', 'tools']}
      highlightWords={['100%', 'local', 'in', 'browser']}
      description="Fast, privacy-first utilities that run completely inside your browser tab."
    >
      <ToolsHub tools={TOOLS_REGISTRY} />
    </SectionPageShell>
  );
}
