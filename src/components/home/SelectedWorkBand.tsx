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
  const [first, second, third] = cases;

  return (
    <section className="border-y border-hairline bg-paper py-24 lg:py-36">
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

        <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:gap-8">
          {first && (
            <Link
              href={`/work/${first.slug}`}
              data-cursor-label="View Case"
              className="group block lg:col-span-7"
            >
              <ShowcaseFrame className="h-full">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-hairline">
                  <div className="h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
                    <WorkArtwork variant={first.coverImage} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                      {first.category}
                    </span>
                    <h3 className="mt-1 font-sans text-xl font-bold tracking-[-0.02em] text-ink">
                      {first.title}
                    </h3>
                  </div>
                  {first.metrics[0] && (
                    <span className="rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-xs font-bold text-ink">
                      {first.metrics[0].value} {first.metrics[0].label}
                    </span>
                  )}
                </div>
              </ShowcaseFrame>
            </Link>
          )}

          {second && (
            <Link
              href={`/work/${second.slug}`}
              data-cursor-label="View Case"
              className="group block lg:col-span-5"
            >
              <ShowcaseFrame className="flex h-full flex-col">
                <div className="aspect-[16/10] w-full flex-1 overflow-hidden border-b border-hairline">
                  <div className="h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
                    <WorkArtwork variant={second.coverImage} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
                  <div>
                    <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                      {second.category}
                    </span>
                    <h3 className="mt-1 font-sans text-lg font-bold tracking-[-0.02em] text-ink">
                      {second.title}
                    </h3>
                  </div>
                  {second.metrics[0] && (
                    <span className="rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-xs font-bold text-ink">
                      {second.metrics[0].value}
                    </span>
                  )}
                </div>
              </ShowcaseFrame>
            </Link>
          )}

          {third && (
            <Link
              href={`/work/${third.slug}`}
              data-cursor-label="View Case"
              className="group block lg:col-span-12"
            >
              <ShowcaseFrame className="grid overflow-hidden md:grid-cols-12">
                <div className="aspect-[16/10] overflow-hidden border-b border-hairline md:col-span-7 md:aspect-auto md:border-r md:border-b-0">
                  <div className="h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
                    <WorkArtwork variant={third.coverImage} />
                  </div>
                </div>
                <div className="flex flex-col justify-between p-6 md:col-span-5 lg:p-8">
                  <div>
                    <span className="rounded-full border border-hairline bg-lilac px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                      {third.category}
                    </span>
                    <h3 className="mt-4 font-sans text-2xl font-extrabold tracking-[-0.03em] text-ink">
                      {third.title}
                    </h3>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {third.metrics.slice(0, 2).map((m) => (
                      <span
                        key={m.label}
                        className="rounded-full border border-hairline bg-alabaster px-3 py-1 font-mono text-xs font-bold text-ink"
                      >
                        {m.value} · {m.label}
                      </span>
                    ))}
                  </div>
                </div>
              </ShowcaseFrame>
            </Link>
          )}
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
