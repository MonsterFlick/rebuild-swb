import Link from 'next/link';
import { EyebrowPill, ShowcaseFrame } from '@/components/studio/Surfaces';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { WorkArtwork } from '@/components/work/WorkArtwork';
import { CodeIcon, CpuIcon, MonitorIcon, SmartphoneIcon } from '@/components/icons';
import type { WorkCaseMeta } from '@/lib/content';

const CAPABILITIES = [
  { label: 'Web & SaaS', href: '/work?category=SaaS', icon: CodeIcon },
  { label: 'Desktop & POS', href: '/work?category=Desktop', icon: MonitorIcon },
  { label: 'Mobile Apps', href: '/work?category=Mobile', icon: SmartphoneIcon },
  { label: 'AI Automation', href: '/work?category=AI', icon: CpuIcon },
] as const;

export function SelectedWorkBand({ cases }: { cases: WorkCaseMeta[] }) {
  return (
    <section className="relative z-30 border-y border-hairline bg-paper py-20 lg:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <EyebrowPill>SELECTED WORK</EyebrowPill>
            <SplitHeadline
              as="h2"
              size="section"
              line1="Crafted in production."
              line2="Built to scale."
              className="mt-4"
            />
          </div>
          <Link
            href="/work"
            data-cursor="interactive"
            className="font-mono text-xs font-bold tracking-[0.1em] text-brand-deep uppercase hover:underline"
          >
            All Case Studies &rarr;
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
          {cases.slice(0, 2).map((item) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              data-cursor-label="View Case"
              className="group block"
            >
              <ShowcaseFrame className="flex h-full flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-hairline">
                  <div className="h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]">
                    <WorkArtwork variant={item.coverImage} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-sans text-xl font-bold tracking-[-0.02em] text-ink">
                      {item.title}
                    </h3>
                  </div>
                  {item.metrics[0] && (
                    <span className="rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-xs font-bold text-ink">
                      {item.metrics[0].value} {item.metrics[0].label}
                    </span>
                  )}
                </div>
              </ShowcaseFrame>
            </Link>
          ))}
        </div>

        {/* Minimal Capabilities 4-Chip Strip */}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.label}
                href={cap.href}
                data-cursor="interactive"
                className="group inline-flex items-center gap-2.5 rounded-full border border-hairline bg-pure px-4 py-2.5 text-sm font-semibold text-ink shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50 hover:bg-lilac"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lilac text-brand-deep">
                  <Icon size={14} />
                </span>
                {cap.label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
