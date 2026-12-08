'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { EyebrowPill } from '@/components/studio/Surfaces';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { MetricOdometer } from '@/components/studio/MetricOdometer';
import { ArrowRightIcon, CodeIcon, CpuIcon, MonitorIcon, SmartphoneIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';

const PILLARS = [
  {
    icon: CodeIcon,
    title: 'Websites & SaaS',
    detail: 'Edge-native Next.js flagships, portals, and full-stack SaaS engineered for sub-50ms loads.',
  },
  {
    icon: MonitorIcon,
    title: 'Desktop Software',
    detail: 'Offline-first Windows & macOS suites with local SQLite, GST billing, and encrypted backups.',
  },
  {
    icon: SmartphoneIcon,
    title: 'Mobile Companions',
    detail: 'Fast, low-signal Android builds for field teams, barcode workflows, and real-time sync.',
  },
  {
    icon: CpuIcon,
    title: 'AI & Automation',
    detail: 'Deterministic LLM pipelines, WhatsApp order triage, and typed Zod-validated ERP sync.',
  },
] as const;

export function AboutStudioBand() {
  return (
    <section
      id="about"
      data-surface="dark"
      className="relative overflow-hidden border-y border-hairline-dark bg-ink py-24 text-alabaster lg:py-36"
    >
      {/* Subtle Royal Violet Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[540px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, rgba(109, 40, 217, 0.04) 48%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        {/* Story & Founder Row */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <EyebrowPill surface="dark">ABOUT SOWEBUILD · MUMBAI</EyebrowPill>
            <SplitHeadline
              as="h2"
              size="section"
              surface="dark"
              line1="Zero agency layers."
              line2="Direct to the builders."
              className="mt-5"
            />
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-alabaster/80">
              Founded by{' '}
              <Link
                href="/founder"
                className="inline-flex items-center gap-0.5 font-semibold text-brand-soft underline-offset-4 hover:underline"
              >
                {BRAND.founder}
                <ArrowRightIcon size={14} />
              </Link>{' '}
              in Mumbai, SoWeBuild is an independent product and engineering studio. We design and
              ship bespoke client software alongside our own downloadable desktop apps, engineering
              playbooks, and local browser utilities.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.08em] text-alabaster/60 uppercase">
              <span>{BRAND.locationShort}</span>
              <span>·</span>
              <Link href="/founder" className="text-brand-soft transition-colors hover:text-alabaster">
                Meet the Founder &rarr;
              </Link>
              <span>·</span>
              <Link href="/inquiry" className="text-brand-soft transition-colors hover:text-alabaster">
                Direct 24h Engineering Reply &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Core Capabilities */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col justify-between rounded-[20px] border border-hairline-dark bg-ink-elevated/80 p-6 transition-colors hover:border-brand/50"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-hairline-dark bg-ink text-brand-soft">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-5 font-sans text-lg font-bold tracking-[-0.02em] text-alabaster">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-alabaster/70">{pillar.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Studio Proof Metrics */}
        <div className="mt-14 grid divide-y divide-hairline-dark border-y border-hairline-dark sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-8 sm:pr-8">
            <MetricOdometer value={100} suffix="%" label="Client IP & Code Ownership" />
          </div>
          <div className="py-8 sm:px-8">
            <MetricOdometer value={0} suffix="" label="Agency Layers or Middlemen" />
          </div>
          <div className="py-8 sm:pl-8">
            <MetricOdometer value={24} suffix="h" label="Direct Engineer Response" />
          </div>
        </div>
      </div>
    </section>
  );
}
