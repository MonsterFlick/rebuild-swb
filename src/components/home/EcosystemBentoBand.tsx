'use client';

import * as React from 'react';
import Link from 'next/link';
import { BentoCard, EyebrowPill } from '@/components/studio/Surfaces';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { ArrowRightIcon, LayersIcon, MonitorIcon, SlidersIcon } from '@/components/icons';

const ECOSYSTEM_PILLARS = [
  {
    eyebrow: 'BROWSER TOOLS',
    title: 'QR Code Maker',
    description:
      'Create custom QR codes with templates, logos, icons, frames, and crisp PNG/SVG downloads locally in your browser.',
    cta: 'Launch QR Maker',
    href: '/tools/qr-maker',
    icon: SlidersIcon,
  },
  {
    eyebrow: 'SELECTED WORK',
    title: 'Web & Software Builds',
    description:
      'Custom Next.js platforms, SaaS dashboards, and production software engineered from Mumbai.',
    cta: 'View Work',
    href: '/work',
    icon: LayersIcon,
  },
  {
    eyebrow: 'SERVICE PACKAGES',
    title: 'Website Package (₹40k / 3 Yrs)',
    description:
      'Complete 5 to 7 page website with 3 years domain, hosting, CRM, SEO, AEO, GEO, and 1-week fix SLA.',
    cta: 'View Package',
    href: '/services/website-development',
    icon: MonitorIcon,
  },
] as const;

export function EcosystemBentoBand() {
  return (
    <section className="bg-alabaster py-24 lg:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <EyebrowPill>STUDIO ECOSYSTEM</EyebrowPill>
          <SplitHeadline
            as="h2"
            size="section"
            line1="Tools, systems &amp; products."
            line2="Built alongside our client work."
            className="mt-4"
          />
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ECOSYSTEM_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} data-cursor-label="Open" className="group block">
                <BentoCard className="flex h-full flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                        {item.eyebrow}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hairline bg-lilac text-brand-deep transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-pure">
                        <Icon size={16} />
                      </span>
                    </div>

                    <h3 className="mt-6 font-sans text-xl font-bold tracking-[-0.02em] text-ink group-hover:text-brand-deep">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal">{item.description}</p>
                  </div>

                  <div className="mt-8 inline-flex items-center justify-between border-t border-hairline pt-4 text-sm font-semibold text-ink transition-colors group-hover:text-brand-deep">
                    <span>{item.cta}</span>
                    <ArrowRightIcon size={16} />
                  </div>
                </BentoCard>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
