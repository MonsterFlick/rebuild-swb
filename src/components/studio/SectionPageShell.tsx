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
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface SectionNode {
  path: string;
  index: string;
  label: string;
  tagline: string;
}

const INTENT_ROUTES: Record<
  string,
  { prev: SectionNode; next: SectionNode }
> = {
  '/services': {
    prev: { path: '/', index: '00', label: 'Home', tagline: 'Return to SoWeBuild overview' },
    next: {
      path: '/inquiry?ref=website-development',
      index: 'CTA',
      label: 'Start a Project',
      tagline: 'Launch your 3-year website build or custom software project.',
    },
  },
  '/blogs': {
    prev: { path: '/services', index: '02', label: 'Services', tagline: 'View our ₹40k 3-year website package' },
    next: {
      path: '/inquiry',
      index: 'CTA',
      label: 'Start a Project',
      tagline: 'Ready to build? Send your project brief directly to engineering.',
    },
  },
  '/work': {
    prev: { path: '/', index: '00', label: 'Home', tagline: 'Return to SoWeBuild overview' },
    next: {
      path: '/inquiry',
      index: 'CTA',
      label: 'Start a Project',
      tagline: 'Want something similar built? Talk directly to engineering.',
    },
  },
  '/store': {
    prev: {
      path: '/account',
      index: 'LIB',
      label: 'My Library',
      tagline: 'Download your claimed releases & orders',
    },
    next: {
      path: '/inquiry',
      index: 'CTA',
      label: 'Custom Software',
      tagline: 'Need customisation or an enterprise build? Send a brief.',
    },
  },
  '/tools': {
    prev: {
      path: '/work',
      index: '01',
      label: 'Selected Work',
      tagline: 'Inspect shipped websites & production software',
    },
    next: {
      path: '/inquiry',
      index: 'CTA',
      label: 'Build a Custom Tool',
      tagline: 'Need an internal web tool or automation? Start a project.',
    },
  },
  '/inquiry': {
    prev: { path: '/', index: '00', label: 'Home', tagline: 'Return to SoWeBuild overview' },
    next: {
      path: '/work',
      index: '01',
      label: 'Selected Work',
      tagline: 'Inspect shipped websites & production software',
    },
  },
  '/account': {
    prev: {
      path: '/store',
      index: '02',
      label: 'Store',
      tagline: 'Browse desktop apps, Android apps & playbooks',
    },
    next: {
      path: '/inquiry',
      index: 'CTA',
      label: 'Request Custom Build',
      tagline: 'Need bespoke features or team onboarding?',
    },
  },
};

const DEFAULT_INTENT = {
  prev: { path: '/', index: '00', label: 'Home', tagline: 'Return to SoWeBuild overview' },
  next: {
    path: '/inquiry',
    index: 'CTA',
    label: 'Start a Project',
    tagline: 'Talk directly to engineering within 24 hours',
  },
};

export function SectionPageShell({
  eyebrow,
  pulse = false,
  brandWords,
  highlightWords,
  description,
  backHref,
  backLabel,
  children,
}: SectionPageShellProps) {
  const pathname = usePathname();

  const { prevSection, nextSection } = React.useMemo(() => {
    const matchedKey = Object.keys(INTENT_ROUTES).find(
      (key) => pathname === key || pathname.startsWith(`${key}/`)
    );
    const pair = matchedKey ? INTENT_ROUTES[matchedKey] : DEFAULT_INTENT;
    return { prevSection: pair.prev, nextSection: pair.next };
  }, [pathname]);

  return (
    <section className="min-h-[100dvh] bg-alabaster pt-14 pb-32 lg:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {backHref && (
          <div className="mb-8 flex items-center justify-between">
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-pure px-4 py-2 font-mono text-xs font-bold tracking-[0.06em] text-ink uppercase shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50 hover:bg-lilac hover:text-brand-deep"
            >
              <ArrowRightIcon size={14} className="rotate-180" />
              <span>{backLabel || 'Back'}</span>
            </Link>
          </div>
        )}

        <div className="mx-auto mb-10 flex max-w-4xl flex-col items-center text-center lg:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.04, ease: EASE_OUT }}
          >
            <EyebrowPill pulse={pulse}>{eyebrow}</EyebrowPill>
          </motion.div>

          <div className="mt-5 w-full">
            <HeroTitleAnimation brandWords={brandWords} highlightWords={highlightWords} />
          </div>

          {description && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT }}
              className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal sm:text-lg"
            >
              {description}
            </motion.p>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT }}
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
