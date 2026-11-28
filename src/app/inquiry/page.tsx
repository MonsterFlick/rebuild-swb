import type { Metadata } from 'next';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { StudioButton } from '@/components/studio/StudioButton';
import { CopyEmailChip, InquiryForm } from '@/components/inquiry/InquiryForm';
import { MessageCircleIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: 'Start a Project',
  description:
    'Send your web app, desktop software, mobile, or AI brief directly to Om Thakur at SoWeBuild.',
};

export default async function InquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <EyebrowPill pulse>PROJECT INQUIRY</EyebrowPill>
            <SplitHeadline
              as="h1"
              size="section"
              line1="Start a build."
              line2="Talk directly to engineering."
              className="mt-4"
            />
            <p className="mt-4 text-base leading-relaxed text-charcoal">
              Direct response from {BRAND.founder} within 24 hours. Zero account managers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <StudioButton href={BRAND.whatsappHref} external variant="whatsapp" size="sm">
                <MessageCircleIcon size={16} />
                WhatsApp {BRAND.whatsappDisplay}
              </StudioButton>
              <CopyEmailChip />
            </div>

            <div className="mt-10 space-y-2 border-t border-hairline pt-6 font-mono text-xs text-muted">
              <div>LOCATION · {BRAND.locationShort.toUpperCase()}</div>
              <div>CALLING · {BRAND.callingDisplay}</div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm referenceSlug={params.ref} />
          </div>
        </div>
      </div>
    </section>
  );
}
