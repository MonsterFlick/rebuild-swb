import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { MagneticButton } from '@/components/studio/StudioButton';
import { ArrowRightIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';

export function FinalCtaBand() {
  return (
    <section className="bg-alabaster py-28 lg:py-36">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 text-center sm:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logos/sowebuild-symbol.svg"
          alt="SoWeBuild Emblem"
          width={44}
          height={44}
          className="h-11 w-11"
        />

        <SplitHeadline
          as="h2"
          size="section"
          align="center"
          line1="Have something bold to build?"
          line2="Let's engineer it."
          className="mt-6"
        />

        <div className="mt-9">
          <MagneticButton href="/inquiry" variant="ink" size="lg">
            Start a Project
            <ArrowRightIcon size={16} />
          </MagneticButton>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-5 font-mono text-xs text-muted">
          <a
            href={BRAND.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            title={`WhatsApp ${BRAND.whatsappDisplay} (opens in a new tab)`}
            aria-label={`WhatsApp ${BRAND.whatsappDisplay} (opens in a new tab)`}
            className="transition-colors hover:text-[var(--swb-mint)]"
          >
            WhatsApp {BRAND.whatsappDisplay}
          </a>
          <span>·</span>
          <a
            href={`mailto:${BRAND.email}`}
            className="transition-colors hover:text-brand-deep"
          >
            {BRAND.email}
          </a>
        </div>
      </div>
    </section>
  );
}
