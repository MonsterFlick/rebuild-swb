'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { EyebrowPill } from '@/components/studio/Surfaces';
import { HeroTitleAnimation } from '@/components/21st/ruixen-ui-hero-title-animation/registry/ruixenui/hero-title-animation';
import { ArrowRightIcon } from '@/components/icons';

export interface SectionPageShellProps {
  eyebrow: string;
  pulse?: boolean;
  brandWords: string[];
  highlightWords: string[];
  description?: string;
  children: React.ReactNode;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface SectionNode {
  path: string;
  index: string;
  label: string;
  tagline: string;
}

const SECTION_FLOW: readonly SectionNode[] = [
  { path: '/work', index: '01', label: 'Work', tagline: 'Shipped websites & live builds' },
  { path: '/store', index: '02', label: 'Store', tagline: 'Desktop software, APKs & playbooks' },
  { path: '/tools', index: '03', label: 'Tools', tagline: 'Free 100% local browser utilities' },
  { path: '/blogs', index: '04', label: 'Guides', tagline: 'Engineering notes & blueprints' },
  { path: '/inquiry', index: '05', label: 'Inquiry', tagline: 'Start a custom project directly' },
];

const HOME_NODE: SectionNode = {
  path: '/',
  index: '00',
  label: 'Home',
  tagline: 'Return to SoWeBuild & GlyphRing',
};

export function SectionPageShell({
  eyebrow,
  pulse = false,
  brandWords,
  highlightWords,
  description,
  children,
}: SectionPageShellProps) {
  const pathname = usePathname();

  const { prevSection, nextSection } = React.useMemo(() => {
    const idx = SECTION_FLOW.findIndex((s) => pathname === s.path || pathname.startsWith(`${s.path}/`));
    if (idx === -1) {
      return {
        prevSection: SECTION_FLOW[1],
        nextSection: SECTION_FLOW[0],
      };
    }
    const prev = idx === 0 ? HOME_NODE : SECTION_FLOW[idx - 1];
    const next = idx === SECTION_FLOW.length - 1 ? HOME_NODE : SECTION_FLOW[idx + 1];
    return { prevSection: prev, nextSection: next };
  }, [pathname]);

  return (
    <section className="min-h-[100dvh] bg-alabaster pt-14 pb-32 lg:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto mb-12 flex max-w-4xl flex-col items-center text-center lg:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT }}
          >
            <EyebrowPill pulse={pulse}>{eyebrow}</EyebrowPill>
          </motion.div>

          <div className="mt-6 w-full">
            <HeroTitleAnimation brandWords={brandWords} highlightWords={highlightWords} />
          </div>

          {description && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.95, ease: EASE_OUT }}
              className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal sm:text-lg"
            >
              {description}
            </motion.p>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 1.35, ease: EASE_OUT }}
        >
          {children}
        </motion.div>

        {/* Clean Click Navigation Between Dedicated Sections (no accidental overscroll jumps) */}
        <div className="mt-20 border-t border-hairline pt-12">
          <div className="grid gap-4 sm:grid-cols-12">
            <Link
              href={prevSection.path}
              className="group flex flex-col justify-between rounded-[20px] border border-hairline bg-pure/75 p-5 transition-colors hover:border-brand/40 hover:bg-lilac/40 sm:col-span-4"
            >
              <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-muted uppercase">
                &larr; Previous · {prevSection.index}
              </span>
              <div className="mt-3 font-sans text-lg font-extrabold tracking-[-0.02em] text-ink group-hover:text-brand-deep">
                {prevSection.label}
              </div>
              <p className="mt-0.5 text-xs text-charcoal">{prevSection.tagline}</p>
            </Link>

            <Link
              href={nextSection.path}
              className="group flex flex-col justify-between rounded-[20px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50 sm:col-span-8"
            >
              <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                Explore Next · {nextSection.index}
              </span>

              <div className="mt-3 flex items-center justify-between gap-4">
                <div>
                  <div className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-ink group-hover:text-brand">
                    {nextSection.label}
                  </div>
                  <p className="mt-0.5 text-sm text-charcoal">{nextSection.tagline}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline bg-lilac text-brand-deep transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-pure">
                  <ArrowRightIcon size={16} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
