'use client';

import * as React from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { EyebrowPill, ShowcaseFrame } from '@/components/studio/Surfaces';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { ArrowRightIcon, CheckIcon, CpuIcon, MonitorIcon, ShieldCheckIcon } from '@/components/icons';
import { REDUCED_MOTION_QUERY } from '@/brand/motion.tokens';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type StageMode = 'web' | 'ai' | 'store';

export function HeroBand() {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const [stageMode, setStageMode] = React.useState<StageMode>('web');
  const [activeMetric, setActiveMetric] = React.useState(0);
  const [stageVisible, setStageVisible] = React.useState(true);

  useGSAP(
    () => {
      if (typeof window === 'undefined') return;
      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo(
        '[data-hero-eyebrow]',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4 }
      )
        .fromTo(
          '[data-hero-line]',
          { yPercent: 105 },
          { yPercent: 0, duration: 0.65, stagger: 0.08 },
          0.06
        )
        .fromTo(
          '[data-hero-cta]',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
          0.18
        )
        .fromTo(
          '[data-hero-stage]',
          { opacity: 0, scale: 0.97, y: 22 },
          { opacity: 1, scale: 1, y: 0, duration: 0.75 },
          0.22
        );

      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { scale: 0.97, y: 14 },
          {
            scale: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: stageRef.current,
              start: 'top 90%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  // Off-screen pausing for live stage pulse animation
  React.useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setStageVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-alabaster pt-14 pb-24 lg:pt-20 lg:pb-36"
    >
      {/* Static CSS radial aura (zero canvas/WebGL cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(124, 58, 237, 0.09) 0%, rgba(147, 51, 234, 0.03) 45%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
          <div data-hero-eyebrow>
            <EyebrowPill pulse>AVAILABLE FOR NEW PROJECTS</EyebrowPill>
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
            Custom web apps, business software, AI systems, and studio tools built in Mumbai.
          </p>

          <div data-hero-cta className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton href="/inquiry" variant="ink" size="lg">
              Start a Project
              <ArrowRightIcon size={16} />
            </MagneticButton>
            <StudioButton href="/store" variant="outline" size="lg">
              Explore Store
            </StudioButton>
          </div>
        </div>

        {/* Tactile Interactive Showcase Stage */}
        <div ref={stageRef} data-hero-stage className="mx-auto mt-14 max-w-5xl will-change-transform">
          <ShowcaseFrame elevated className="p-4 sm:p-6">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-hairline pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
                <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                <span className="ml-2 font-mono text-[11px] font-semibold text-muted">
                  sowebuild.in / live-stage
                </span>
              </div>
              <SegmentedTabs
                layoutId="hero-stage-mode"
                value={stageMode}
                onValueChange={(v) => setStageMode(v as StageMode)}
                options={[
                  { value: 'web', label: 'Web & SaaS' },
                  { value: 'ai', label: 'AI & Automation' },
                  { value: 'store', label: 'Studio Store' },
                ]}
              />
            </div>

            <div className="mt-5 min-h-[260px] rounded-[18px] border border-hairline bg-alabaster p-5 sm:p-6">
              {stageMode === 'web' && (
                <div className="grid gap-4 md:grid-cols-12">
                  <div className="grid grid-cols-3 gap-3 md:col-span-7">
                    {[
                      { label: 'EDGE LATENCY', value: '38ms', delta: '-61%' },
                      { label: 'FRAME BUDGET', value: '60fps', delta: 'LOCKED' },
                      { label: 'UPTIME SLA', value: '99.98%', delta: 'GLOBAL' },
                    ].map((tile, idx) => (
                      <button
                        key={tile.label}
                        type="button"
                        data-cursor="interactive"
                        onClick={() => setActiveMetric(idx)}
                        className={cn(
                          'cursor-pointer rounded-[16px] border p-4 text-left transition-colors',
                          activeMetric === idx
                            ? 'border-brand bg-pure shadow-[var(--shadow-subtle)]'
                            : 'border-hairline bg-pure/70 hover:border-brand/40'
                        )}
                      >
                        <div className="font-mono text-[10px] font-bold tracking-[0.08em] text-muted uppercase">
                          {tile.label}
                        </div>
                        <div className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">
                          {tile.value}
                        </div>
                        <div className="mt-1 font-mono text-[10px] font-bold text-brand-deep">
                          {tile.delta}
                        </div>
                      </button>
                    ))}
                    <div className="col-span-3 flex items-end gap-2 rounded-[16px] border border-hairline bg-pure p-4 h-32">
                      {[42, 58, 50, 74, 66, 84, 78, 92, 88, 98].map((h, i) => (
                        <div
                          key={i}
                          style={{
                            height: `${Math.min(100, h + (activeMetric === 0 ? 0 : activeMetric === 1 ? -6 : 2))}%`,
                          }}
                          className={cn(
                            'flex-1 rounded-t-[6px] transition-[height,background-color] duration-300',
                            i >= 7 ? 'bg-brand' : 'bg-lilac-hover'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col justify-between rounded-[16px] border border-hairline-dark bg-ink p-5 text-alabaster md:col-span-5" data-surface="dark">
                    <div className="flex items-center justify-between font-mono text-[10px] text-brand-soft uppercase">
                      <span>CLOUDFLARE EDGE DEPLOY</span>
                      <MonitorIcon size={16} />
                    </div>
                    <div className="my-4 space-y-2.5 font-mono text-xs text-alabaster/80">
                      <div className="flex items-center gap-2">
                        <CheckIcon size={14} className="text-[var(--swb-live)]" />
                        <span>Next.js App Router SSG</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckIcon size={14} className="text-[var(--swb-live)]" />
                        <span>Supabase Pooler + Drizzle</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckIcon size={14} className="text-[var(--swb-live)]" />
                        <span>Zero-egress R2 Asset Edge</span>
                      </div>
                    </div>
                    <div className="font-mono text-[11px] text-alabaster/60">
                      STATUS · PRODUCTION READY
                    </div>
                  </div>
                </div>
              )}

              {stageMode === 'ai' && (
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { step: '01 INGEST', title: 'Webhook & WhatsApp', status: 'Structured JSON' },
                    { step: '02 VALIDATE', title: 'Typed Zod Guard', status: '99.2% Accuracy' },
                    { step: '03 DISPATCH', title: 'ERP & CRM Sync', status: '4.1s End-to-End' },
                  ].map((node, i) => (
                    <div
                      key={node.step}
                      className="flex flex-col justify-between rounded-[16px] border border-hairline bg-pure p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
                          {node.step}
                        </span>
                        <span
                          className={cn(
                            'h-2.5 w-2.5 rounded-full bg-[var(--swb-live)]',
                            stageVisible && i === 1 && 'animate-pulse'
                          )}
                        />
                      </div>
                      <div className="my-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-hairline bg-lilac text-brand-deep">
                          <CpuIcon size={18} />
                        </div>
                        <div className="font-sans text-base font-bold text-ink">{node.title}</div>
                      </div>
                      <div className="font-mono text-xs font-semibold text-charcoal">
                        {node.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {stageMode === 'store' && (
                <div className="flex flex-col items-start justify-between gap-6 rounded-[16px] border border-hairline bg-pure p-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
                        WINDOWS .EXE · V1.4.0
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--swb-mint)]">
                        <ShieldCheckIcon size={14} />
                        SHA-256 Verified
                      </span>
                    </div>
                    <h2 className="mt-3 font-sans text-2xl font-extrabold tracking-[-0.03em] text-ink">
                      Hotel Management System
                    </h2>
                    <p className="mt-1 text-sm text-charcoal">
                      Offline-first desk, GST billing, and encrypted backups. 148 MB installer.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xl font-bold text-ink">₹2,499</span>
                    <StudioButton href="/store/hotel-management-system" variant="ink" size="sm">
                      Inspect Release
                      <ArrowRightIcon size={14} />
                    </StudioButton>
                  </div>
                </div>
              )}
            </div>
          </ShowcaseFrame>
        </div>
      </div>
    </section>
  );
}
