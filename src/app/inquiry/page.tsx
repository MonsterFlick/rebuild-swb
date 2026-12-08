import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { StudioButton } from '@/components/studio/StudioButton';
import { CopyEmailChip, InquiryForm } from '@/components/inquiry/InquiryForm';
import { MessageCircleIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Start a Project',
  description:
    'Send your web app, desktop software, mobile, or AI brief directly to Om Thakur at SoWeBuild.',
  alternates: {
    canonical: '/inquiry',
  },
};

export default async function InquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;

  return (
    <SectionPageShell
      eyebrow="PROJECT INQUIRY · DIRECT TO ENGINEERING"
      pulse
      brandWords={['Start', 'a', 'build']}
      highlightWords={['talk', 'to', 'builders']}
      description={`Direct response from ${BRAND.founder} within 24 hours. Zero account managers.`}
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-10">
          <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)] sm:p-8">
            <div className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              DIRECT CHANNELS
            </div>
            <p className="mt-3 text-sm leading-relaxed text-charcoal">
              Prefer a fast chat before scoping? Reach out directly on WhatsApp or copy our studio
              email.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StudioButton href={BRAND.whatsappHref} external variant="whatsapp" size="sm">
                <MessageCircleIcon size={16} />
                WhatsApp {BRAND.whatsappDisplay}
              </StudioButton>
              <CopyEmailChip />
            </div>

            <div className="mt-8 space-y-2 border-t border-hairline pt-5 font-mono text-xs text-muted">
              <div>LOCATION · {BRAND.locationShort.toUpperCase()}</div>
              <div>CALLING · {BRAND.callingDisplay}</div>
              <div>
                FOUNDER ·{' '}
                <Link href="/founder" className="text-brand-deep hover:underline">
                  {BRAND.founder}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm referenceSlug={params.ref} />
        </div>
      </div>
    </SectionPageShell>
  );
}
