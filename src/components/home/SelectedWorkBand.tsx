'use client';

import * as React from 'react';
import Link from 'next/link';
import { EyebrowPill, ShowcaseFrame } from '@/components/studio/Surfaces';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { WorkArtwork } from '@/components/work/WorkArtwork';
import { ArrowRightIcon, CodeIcon, CpuIcon, MonitorIcon, SmartphoneIcon } from '@/components/icons';
import type { WorkCaseMeta } from '@/lib/content';
import { cn } from '@/lib/utils';

const CAPABILITIES = [
  { label: 'Web & SaaS', href: '/work?category=SaaS', icon: CodeIcon },
  { label: 'Desktop & POS', href: '/work?category=Desktop', icon: MonitorIcon },
  { label: 'Mobile Apps', href: '/work?category=Mobile', icon: SmartphoneIcon },
  { label: 'AI Automation', href: '/work?category=AI', icon: CpuIcon },
] as const;

export function SelectedWorkBand({ cases }: { cases: WorkCaseMeta[] }) {
  const featured = cases.slice(0, 2);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const activeCase = featured[activeIndex] ?? featured[0];

  return (
    <section className="relative z-30 flex min-h-[100dvh] flex-col justify-center bg-alabaster pt-20 pb-20 lg:pt-24 lg:pb-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <EyebrowPill>SELECTED WORK</EyebrowPill>
            <SplitHeadline
              as="h2"
              size="section"
              line1="Crafted in production."
              line2="Built to scale."
              className="mt-3"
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

        {/* Project Switcher Tabs */}
        {featured.length > 1 && (
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {featured.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  data-cursor="interactive"
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 font-sans text-sm font-semibold transition-colors',
                    selected
                      ? 'border-ink bg-ink text-alabaster shadow-[var(--shadow-subtle)]'
                      : 'border-hairline bg-pure text-charcoal hover:border-brand/50 hover:text-ink'
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-[10px] font-bold',
                      selected ? 'text-brand-soft' : 'text-muted'
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Full-Width Large Widescreen Video Showcase */}
        {activeCase && (
          <Link
            href={`/work/${activeCase.slug}`}
            data-cursor-label="View Case"
            className="group mt-5 block"
          >
            <ShowcaseFrame elevated className="overflow-hidden">
              <div className="aspect-[16/9] max-h-[560px] w-full overflow-hidden border-b border-hairline bg-paper">
                <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]">
                  <WorkArtwork key={activeCase.slug} variant={activeCase.coverImage} />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                      {activeCase.category} · {activeCase.year}
                    </span>
                    {activeCase.metrics[0] && (
                      <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink">
                        {activeCase.metrics[0].value} {activeCase.metrics[0].label}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink sm:text-2xl">
                    {activeCase.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-charcoal">{activeCase.summary}</p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs font-bold tracking-[0.08em] text-brand-deep uppercase">
                  Inspect Case Study
                  <ArrowRightIcon size={16} />
                </span>
              </div>
            </ShowcaseFrame>
          </Link>
        )}

        {/* Minimal Capabilities 4-Chip Strip */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.label}
                href={cap.href}
                data-cursor="interactive"
                className="group inline-flex items-center gap-2.5 rounded-full border border-hairline bg-pure px-4 py-2 text-sm font-semibold text-ink shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50 hover:bg-lilac"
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
