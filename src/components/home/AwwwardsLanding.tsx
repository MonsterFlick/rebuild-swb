'use client';

import * as React from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { GlyphRing } from '@/components/home/GlyphRing';
import { ArrowRightIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORDMARK_CHARS = Array.from('SoWeBuild');

export function AwwwardsLanding({ children }: { children?: React.ReactNode }) {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const introLayerRef = React.useRef<HTMLDivElement | null>(null);
  const introCenterRef = React.useRef<HTMLDivElement | null>(null);
  const introMetaRef = React.useRef<HTMLDivElement | null>(null);
  const introCueRef = React.useRef<HTMLDivElement | null>(null);
  const ringLayerRef = React.useRef<HTMLDivElement | null>(null);
  const nextHintRef = React.useRef<HTMLDivElement | null>(null);
  const nextSectionRef = React.useRef<HTMLDivElement | null>(null);
  const progressBarRef = React.useRef<HTMLDivElement | null>(null);
  const overlayLayerRef = React.useRef<HTMLDivElement | null>(null);
  const [ringActive, setRingActive] = React.useState(false);
  const [ringBreathCount, setRingBreathCount] = React.useState(0);
  const currentPhaseRef = React.useRef<'intro' | 'ring' | 'next'>('intro');
  const ringActiveRef = React.useRef(false);

  useGSAP(
    () => {
      ScrollTrigger.config({ ignoreMobileResize: true });

      // 1. Opening entrance choreography (keep LCP copy immediately visible at opacity: 1)
      const introTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      introTl
        .fromTo(
          '[data-aww-char]',
          { yPercent: 100 },
          { yPercent: 0, duration: 0.65, stagger: 0.02 },
          0
        )
        .fromTo(
          '[data-aww-dot]',
          { scale: 0 },
          { scale: 1, duration: 0.45, ease: 'back.out(2)' },
          0.25
        )
        .fromTo(
          '[data-aww-rule]',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.55, ease: 'power3.inOut' },
          0.15
        )
        .fromTo(
          '[data-aww-line]',
          { y: 10 },
          { y: 0, duration: 0.45, stagger: 0.06 },
          0.05
        );

      if (!stageRef.current) return;

      // Full-page hairline scroll progress
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.25,
            },
          }
        );
      }

      // 2. Pinned portal timeline:
      //    0.00 -> 0.30 : SoWeBuild dissolves into full-screen GlyphRing
      //    0.30 -> 0.56 : Interactive GlyphRing dwell
      //    0.56 -> 1.00 : GlyphRing zooms deeply into its center (scale 1 -> 6.5, opacity -> 0)
      //                   while SelectedWorkBand grows directly OUT OF THE CENTER of the circle
      //                   (clipPath circle 0% -> 135%, scale 0.22 -> 1, opacity 0 -> 1).
      //    At 1.00      : Stage unpins with SelectedWorkBand already full-screen & interactive!
      const applyPhaseDom = (nextPhase: 'intro' | 'ring' | 'next') => {
        if (currentPhaseRef.current === nextPhase) return;
        currentPhaseRef.current = nextPhase;

        if (nextSectionRef.current) {
          nextSectionRef.current.style.pointerEvents = nextPhase === 'next' ? 'auto' : 'none';
          nextSectionRef.current.style.zIndex = nextPhase === 'next' ? '30' : '15';
        }
        if (overlayLayerRef.current) {
          overlayLayerRef.current.style.pointerEvents = nextPhase === 'next' ? 'none' : 'auto';
          overlayLayerRef.current.style.zIndex = nextPhase === 'next' ? '10' : '20';
        }
        if (ringLayerRef.current) {
          ringLayerRef.current.style.pointerEvents = nextPhase === 'ring' ? 'auto' : 'none';
        }
        if (introLayerRef.current) {
          introLayerRef.current.style.pointerEvents = nextPhase === 'intro' ? 'auto' : 'none';
        }
        if (nextPhase === 'ring') {
          setRingBreathCount((c) => c + 1);
        }
      };

      const setRingLoopActive = (shouldRun: boolean) => {
        if (ringActiveRef.current === shouldRun) return;
        ringActiveRef.current = shouldRun;
        setRingActive(shouldRun);
      };

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: '+=185%',
          pin: true,
          anticipatePin: 1,
          scrub: 0.4,
          onUpdate: (self) => {
            setRingLoopActive(self.progress >= 0.06 && self.progress < 0.9);
            if (self.progress >= 0.68) {
              applyPhaseDom('next');
            } else if (self.progress >= 0.24) {
              applyPhaseDom('ring');
            } else {
              applyPhaseDom('intro');
            }
          },
        },
      });

      if (introCueRef.current) {
        scrollTl.to(
          introCueRef.current,
          { opacity: 0, y: -18, ease: 'power1.out', duration: 0.16 },
          0
        );
      }

      if (introMetaRef.current) {
        scrollTl.to(
          introMetaRef.current,
          { opacity: 0, y: -14, ease: 'power1.out', duration: 0.2 },
          0.02
        );
      }

      if (introCenterRef.current) {
        scrollTl.to(
          introCenterRef.current,
          {
            y: 0,
            scale: 5.8,
            transformOrigin: '50% 48%',
            ease: 'power2.in',
            duration: 0.3,
          },
          0.02
        );
        scrollTl.to(
          introCenterRef.current,
          {
            opacity: 0,
            ease: 'power1.in',
            duration: 0.16,
          },
          0.16
        );
      }

      if (ringLayerRef.current) {
        // Phase 1: bloom GlyphRing out from behind the zooming hero text
        scrollTl.fromTo(
          ringLayerRef.current,
          { opacity: 0.14, scale: 0.88 },
          {
            opacity: 1,
            scale: 1,
            ease: 'power2.out',
            duration: 0.3,
          },
          0.04
        );

        // Phase 3: gently expand and dissolve the concentric rings into Selected Work
        scrollTl.to(
          ringLayerRef.current,
          {
            scale: 2.4,
            opacity: 0,
            ease: 'power2.inOut',
            duration: 0.38,
          },
          0.5
        );
      }

      if (nextHintRef.current) {
        scrollTl.fromTo(
          nextHintRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.09 },
          0.3
        );
        scrollTl.to(
          nextHintRef.current,
          { opacity: 0, y: -8, ease: 'power1.in', duration: 0.08 },
          0.5
        );
      }

      // Next section glides smoothly forward out of the dissolving ring
      if (nextSectionRef.current) {
        scrollTl.fromTo(
          nextSectionRef.current,
          {
            opacity: 0,
            y: 36,
            scale: 0.96,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            ease: 'power2.out',
            duration: 0.4,
          },
          0.56
        );
      }
    },
    { scope: stageRef }
  );

  const scrollToRing = () => {
    window.scrollTo({ top: window.innerHeight * 0.88, behavior: 'smooth' });
  };

  return (
    <div ref={stageRef} className="relative min-h-[100dvh] w-full overflow-x-clip bg-alabaster">
      {/* Hairline Violet Page Scroll Progress */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-brand/80"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Next section glides smoothly forward out of the dissolving ring */}
      {children && (
        <div
          ref={nextSectionRef}
          className="pointer-events-none relative z-[15] w-full will-change-transform"
          style={{ opacity: 0, transform: 'translate3d(0, 36px, 0) scale(0.96)' }}
        >
          {children}
        </div>
      )}

      {/* Pinned 100dvh Overlay for SoWeBuild Intro + GlyphRing */}
      <div
        ref={overlayLayerRef}
        className="absolute inset-x-0 top-0 z-20 h-[100dvh] w-full overflow-hidden"
      >
        {/* Background -> Full-Focus -> Smooth Dissolve GlyphRing */}
        <div
          ref={ringLayerRef}
          role="region"
          aria-label="Interactive SoWeBuild navigation rings"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full origin-center will-change-transform"
          style={{ opacity: 0.14, transform: 'scale(0.88)' }}
        >
          <GlyphRing active={ringActive} breathTrigger={ringBreathCount} />
        </div>

        {/* Subtle Top-Right Hint when GlyphRing is active */}
        <div
          ref={nextHintRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-6 right-6 z-30 hidden items-center gap-2 rounded-full border border-hairline bg-[rgba(250,248,245,0.92)] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-muted uppercase sm:inline-flex"
          style={{ opacity: 0 }}
        >
          <span>Click any word or scroll into Work</span>
          <span className="text-brand">&darr;</span>
        </div>

        {/* Intro Layer */}
        <div
          ref={introLayerRef}
          className="pointer-events-auto relative z-20 flex h-full w-full flex-col justify-between px-6 pt-16 pb-24 sm:px-10 sm:pt-20"
        >
          {/* Quiet Architectural Meta Bar */}
          <div
            ref={introMetaRef}
            className="mx-auto flex w-full max-w-6xl items-center justify-between font-mono text-[10px] font-semibold tracking-[0.14em] text-muted uppercase sm:text-[11px]"
          >
            <span data-aww-meta>{BRAND.locationShort}</span>
            <span data-aww-meta className="inline-flex items-center gap-2 text-charcoal">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--swb-live)] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--swb-live)]" />
              </span>
              Premium Digital Agency
            </span>
          </div>

          {/* Centerpiece Kinetic Wordmark + Minimal SEO Copy */}
          <div
            ref={introCenterRef}
            className="mx-auto my-auto flex max-w-5xl flex-col items-center py-12 text-center will-change-transform"
          >
            <h1
              aria-label="SoWeBuild | Premium Digital Agency for Websites, Software & Growth"
              className="overflow-hidden px-2 py-3 font-sans text-[clamp(3.4rem,12vw,10.2rem)] leading-[1.06] font-extrabold tracking-[-0.045em] text-ink select-none"
            >
              <span className="inline-flex flex-wrap items-baseline justify-center">
                {WORDMARK_CHARS.map((char, idx) => (
                  <span
                    key={idx}
                    data-aww-char
                    aria-hidden="true"
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
                <span
                  data-aww-dot
                  aria-hidden="true"
                  className="inline-block text-brand will-change-transform"
                >
                  .
                </span>
              </span>
            </h1>

            {/* Sweeping Hairline Rule */}
            <div
              data-aww-rule
              aria-hidden="true"
              className="mt-7 h-px w-full max-w-md origin-center"
              style={{ background: 'var(--swb-grad-rule)' }}
            />

            {/* Minimal Animated SEO Copy */}
            <div className="mt-7 flex max-w-2xl flex-col items-center gap-3">
              <div className="overflow-hidden py-0.5">
                <p
                  data-aww-line
                  className="font-serif text-[clamp(1.5rem,3.2vw,2.5rem)] leading-[1.12] font-normal tracking-[-0.015em] text-brand italic"
                >
                  Premium Digital Agency. Websites, Software &amp; Growth.
                </p>
              </div>
              <div className="overflow-hidden py-0.5">
                <p
                  data-aww-line
                  className="max-w-xl text-sm leading-relaxed text-charcoal sm:text-base"
                >
                  Custom Next.js websites, business software, social media marketing, AI
                  automation, and instant browser tools crafted in Mumbai.
                </p>
              </div>

              <div
                data-aww-line
                className="mt-3 flex flex-wrap items-center justify-center gap-3"
              >
                <Link
                  href="/services/website-development"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs font-bold text-alabaster transition-colors hover:bg-brand-deep"
                >
                  <span>View ₹40k Website Package</span>
                  <ArrowRightIcon size={14} />
                </Link>
                <Link
                  href="/inquiry"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline bg-pure/90 px-5 font-mono text-xs font-bold text-ink transition-colors hover:border-brand/50 hover:bg-lilac"
                >
                  <span>Start a Project</span>
                </Link>
              </div>

              <p
                data-aww-line
                className="mt-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-muted uppercase"
              >
                100 PageSpeed · 3-Year Support · Direct Engineering
              </p>
            </div>
          </div>

          {/* Minimal Scroll Cue */}
          <div ref={introCueRef} data-aww-cue className="flex flex-col items-center gap-2.5 pb-6">
            <button
              type="button"
              onClick={scrollToRing}
              className="group flex cursor-pointer flex-col items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-muted uppercase transition-colors group-hover:text-brand-deep">
                Scroll to explore
              </span>
              <span className="relative block h-9 w-px overflow-hidden bg-hairline">
                <span data-aww-cue-line className="absolute inset-0 block bg-brand" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
