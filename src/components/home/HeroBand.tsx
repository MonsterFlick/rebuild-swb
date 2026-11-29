'use client';

import * as React from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { EyebrowPill } from '@/components/studio/Surfaces';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { GlyphRing } from '@/components/home/GlyphRing';
import { ArrowRightIcon, ArrowUpRightIcon } from '@/components/icons';
import { REDUCED_MOTION_QUERY } from '@/brand/motion.tokens';
import { cn } from '@/lib/utils';

gsap.registerPlugin(useGSAP);

interface DirectoryItem {
  id: string;
  index: string;
  word: string;
  href: string;
  tag: string;
  summary: string;
  highlight: string;
}

const STUDIO_ITEMS: readonly DirectoryItem[] = [
  {
    id: 'software',
    index: '01',
    word: 'Software',
    href: '/store',
    tag: 'STUDIO STORE · .EXE & .APK',
    summary: 'Offline-first desktop installers, Android APKs, and business suites ready to deploy.',
    highlight: 'Hotel MS · FieldOps · InvoiceDesk',
  },
  {
    id: 'website',
    index: '02',
    word: 'Website',
    href: '/work',
    tag: 'CUSTOM BUILDS · WEB & SAAS',
    summary: 'High-craft Next.js web platforms, SaaS dashboards, and edge-native portals.',
    highlight: 'Next.js · Cloudflare Edge · 60fps',
  },
  {
    id: 'books',
    index: '03',
    word: 'Books',
    href: '/store?category=Ebook+%2F+PDF',
    tag: 'PLAYBOOKS · DIGITAL PDF',
    summary: 'Typeset engineering handbooks and system design manuals built in-house.',
    highlight: 'Engineering Playbook v2.0 · Free',
  },
  {
    id: 'guides',
    index: '04',
    word: 'Guides',
    href: '/blogs?type=guide',
    tag: 'ARCHITECTURE · BLUEPRINTS',
    summary: 'Step-by-step production guides on Workers, Drizzle ORM, Supabase, and R2.',
    highlight: 'Zero-Cost Edge Stack & Deep Dives',
  },
  {
    id: 'tools',
    index: '05',
    word: 'Tools',
    href: '/tools',
    tag: 'BROWSER UTILITIES · LOCAL',
    summary: 'Instant zero-login tools running 100% locally inside your browser tab.',
    highlight: 'QR Code Maker · JSON Formatter',
  },
  {
    id: 'ai',
    index: '06',
    word: 'AI Systems',
    href: '/work?category=AI',
    tag: 'AUTOMATION · STRUCTURED LLM',
    summary: 'Deterministic webhook, WhatsApp order routing, and typed ERP extraction flows.',
    highlight: '99.2% Accuracy · Typed Zod Guard',
  },
  {
    id: 'blogs',
    index: '07',
    word: 'Blogs',
    href: '/blogs',
    tag: 'STUDIO JOURNAL · NOTES',
    summary: 'Weekly engineering notes, release changelogs, and design system dispatches.',
    highlight: 'Written directly by the builders',
  },
  {
    id: 'inquiry',
    index: '08',
    word: 'Inquiry',
    href: '/inquiry',
    tag: 'START A PROJECT · 24H REPLY',
    summary: 'Send your brief directly to Om Thakur — zero account managers or layers.',
    highlight: 'WhatsApp · Email · Mumbai & Remote',
  },
];

export function HeroBand() {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const activeItem = React.useMemo(
    () => STUDIO_ITEMS.find((item) => item.id === hoveredId) ?? null,
    [hoveredId]
  );

  const activateItem = React.useCallback((id: string) => {
    setHoveredId(id);
  }, []);

  const clearActive = React.useCallback(() => {
    setHoveredId(null);
  }, []);

  useGSAP(
    () => {
      if (typeof window === 'undefined') return;
      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo(
        '[data-hero-eyebrow]',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5 }
      )
        .fromTo(
          '[data-hero-line]',
          { yPercent: 105 },
          { yPercent: 0, duration: 0.75, stagger: 0.09 },
          0.08
        )
        .fromTo(
          '[data-hero-cta]',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
          0.2
        )
        .fromTo(
          '[data-hero-word]',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.045, ease: 'power3.out' },
          0.26
        );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-hairline bg-alabaster pt-14 pb-20 lg:pt-20 lg:pb-28"
    >
      {/* Interactive Polar Glyph Ring — SoWeBuild Violet on Warm Alabaster, calm cadence */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="h-[115%] w-[115%] max-w-none opacity-90">
          <GlyphRing />
        </div>
        {/* Soft Alabaster radial vignette so edge fades cleanly and center text stays razor-sharp */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(250, 248, 245, 0.78) 0%, rgba(250, 248, 245, 0.34) 46%, rgba(250, 248, 245, 0.92) 84%, rgba(250, 248, 245, 1) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        {/* Top Studio Intro */}
        <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
          <div data-hero-eyebrow>
            <EyebrowPill pulse>AVAILABLE FOR NEW BUILDS · MUMBAI</EyebrowPill>
          </div>

          <h1 className="mt-6 flex flex-col items-center text-center">
            <span className="overflow-hidden pb-1">
              <span
                data-hero-line
                className="block font-sans text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.02] font-extrabold tracking-[-0.04em] text-ink"
              >
                Software &amp; digital products,
              </span>
            </span>
            <span className="overflow-hidden pb-2">
              <span
                data-hero-line
                className="block font-serif text-[clamp(2.75rem,5.6vw,4.85rem)] leading-[1.0] font-normal tracking-[-0.02em] text-brand italic"
              >
                engineered to feel effortless.
              </span>
            </span>
          </h1>

          <p
            data-hero-cta
            className="mt-5 max-w-xl text-base leading-[1.65] text-charcoal sm:text-lg"
          >
            Explore everything we craft — hover any discipline below to inspect, or click to jump
            straight in.
          </p>

          <div data-hero-cta className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton href="/inquiry" variant="ink" size="lg">
              Start a Project
              <ArrowRightIcon size={16} />
            </MagneticButton>
            <StudioButton href="/store" variant="outline" size="lg">
              Explore Store
            </StudioButton>
          </div>
        </div>

        {/* Interactive Hover-Highlighted Directory of Everything We Build */}
        <div
          className="mx-auto mt-14 max-w-5xl rounded-[28px] border border-hairline/90 bg-[rgba(250,248,245,0.78)] p-6 shadow-[var(--shadow-card)] backdrop-blur-md sm:p-9 lg:p-11"
          onMouseLeave={clearActive}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
            <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              STUDIO DIRECTORY · WHAT WE HAVE
            </span>
            <span className="font-mono text-[11px] font-medium text-muted">
              HOVER TO HIGHLIGHT · CLICK TO OPEN
            </span>
          </div>

          <nav
            aria-label="Studio offerings directory"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3 sm:gap-x-5 sm:gap-y-4 lg:gap-x-6 lg:gap-y-5"
          >
            {STUDIO_ITEMS.map((item, idx) => {
              const isActive = hoveredId === item.id;
              const isDimmed = hoveredId !== null && !isActive;

              return (
                <React.Fragment key={item.id}>
                  <Link
                    href={item.href}
                    data-hero-word
                    data-cursor="interactive"
                    onMouseEnter={() => activateItem(item.id)}
                    onFocus={() => activateItem(item.id)}
                    onBlur={clearActive}
                    className={cn(
                      'group relative inline-flex items-center gap-2.5 rounded-full border px-4 py-2 transition-[color,background-color,border-color,opacity,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 sm:py-2.5',
                      isActive
                        ? 'z-10 -translate-y-0.5 border-brand bg-lilac text-brand-deep shadow-[var(--shadow-violet-glow)]'
                        : 'border-transparent bg-transparent text-ink hover:border-brand/40 hover:bg-lilac/80',
                      isDimmed && 'opacity-35'
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono text-[11px] font-bold tracking-[0.06em] transition-colors duration-300',
                        isActive
                          ? 'rounded-full bg-brand px-2 py-0.5 text-pure'
                          : 'text-muted group-hover:text-brand-deep'
                      )}
                    >
                      {item.index}
                    </span>

                    <span
                      className={cn(
                        'font-sans text-[clamp(1.5rem,3vw,2.65rem)] leading-[1.05] font-extrabold tracking-[-0.03em] transition-colors duration-300',
                        isActive ? 'text-brand' : 'text-ink'
                      )}
                    >
                      {item.word}
                    </span>

                    <ArrowUpRightIcon
                      size={18}
                      className={cn(
                        'transition-all duration-300',
                        isActive
                          ? 'translate-x-0 translate-y-0 text-brand opacity-100'
                          : '-translate-x-1 translate-y-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100'
                      )}
                    />
                  </Link>

                  {idx < STUDIO_ITEMS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'hidden font-mono text-xs text-hairline transition-opacity duration-300 sm:inline',
                        hoveredId !== null && 'opacity-25'
                      )}
                    >
                      /
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Live Hover Preview Strip */}
          <div className="mt-8 flex min-h-[76px] flex-col justify-between gap-3 rounded-[18px] border border-hairline bg-pure/90 px-5 py-4 transition-colors duration-300 sm:flex-row sm:items-center">
            {activeItem ? (
              <>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-brand-deep uppercase">
                      {activeItem.tag}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-muted">
                      {activeItem.highlight}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-ink">{activeItem.summary}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-brand-deep uppercase">
                  Open {activeItem.word}
                  <ArrowRightIcon size={14} isHovered />
                </span>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                    8 STUDIO PILLARS · READY TO EXPLORE
                  </span>
                  <p className="text-sm text-charcoal">
                    Move across any word above — Software, Website, Books, Guides, Tools, AI Systems,
                    Blogs, or Inquiry — to preview and open it directly.
                  </p>
                </div>
                <Link
                  href="/work"
                  data-cursor="interactive"
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-ink uppercase transition-colors hover:text-brand-deep"
                >
                  Browse All Work
                  <ArrowRightIcon size={14} />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
