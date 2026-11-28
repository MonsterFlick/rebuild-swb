'use client';

import * as React from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { BentoCard, EyebrowPill } from '@/components/studio/Surfaces';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { ArrowRightIcon, BookOpenIcon, MonitorIcon, QrCodeIcon } from '@/components/icons';
import { STORE_PRODUCTS } from '@/content/store/products';
import type { BlogPostMeta } from '@/lib/content';
import { cn, formatInr } from '@/lib/utils';

const QR_PRESETS = [
  { id: 'url', label: 'sowebuild.in', value: 'https://sowebuild.in' },
  { id: 'wifi', label: 'Wi-Fi', value: 'WIFI:T:WPA;S:SoWeBuild-Studio;P:studio2026;;' },
  {
    id: 'vcard',
    label: 'vCard',
    value: 'BEGIN:VCARD\nVERSION:3.0\nFN:Om Thakur\nORG:SoWeBuild\nURL:https://sowebuild.in\nEND:VCARD',
  },
] as const;

export function EcosystemBentoBand({ latestGuide }: { latestGuide?: BlogPostMeta }) {
  const storePreviewItems = STORE_PRODUCTS.slice(0, 2);
  const [selectedStoreIdx, setSelectedStoreIdx] = React.useState(0);
  const [qrPresetId, setQrPresetId] = React.useState<(typeof QR_PRESETS)[number]['id']>('url');
  const [qrSvg, setQrSvg] = React.useState<string>('');

  const activeStore = storePreviewItems[selectedStoreIdx] || STORE_PRODUCTS[0];
  const activeQr = QR_PRESETS.find((p) => p.id === qrPresetId) || QR_PRESETS[0];

  React.useEffect(() => {
    let cancelled = false;
    QRCode.toString(activeQr.value, {
      type: 'svg',
      margin: 1,
      width: 120,
      color: { dark: '#140E24', light: '#FAF8F5' },
    })
      .then((svg) => {
        if (!cancelled) setQrSvg(svg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeQr.value]);

  return (
    <section className="bg-alabaster py-24 lg:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <EyebrowPill>STUDIO ECOSYSTEM</EyebrowPill>
          <SplitHeadline
            as="h2"
            size="section"
            line1="Apps, tools &amp; guides."
            line2="One unified platform."
            className="mt-4"
          />
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* 1. Store Portal */}
          <BentoCard
            data-cursor-label="Explore"
            className="flex flex-col justify-between p-6 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                  SOWEBUILD STORE
                </span>
                <div className="inline-flex gap-1 rounded-full border border-hairline bg-alabaster p-0.5">
                  {storePreviewItems.map((item, idx) => (
                    <button
                      key={item.slug}
                      type="button"
                      data-cursor="interactive"
                      onClick={() => setSelectedStoreIdx(idx)}
                      className={cn(
                        'cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-bold transition-colors',
                        selectedStoreIdx === idx
                          ? 'bg-ink text-alabaster'
                          : 'text-charcoal hover:text-ink'
                      )}
                    >
                      {item.platforms[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-[16px] border border-hairline bg-alabaster p-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-hairline bg-lilac text-brand-deep">
                    <MonitorIcon size={18} />
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-3 py-1 font-mono text-xs font-bold',
                      activeStore.pricingType === 'free'
                        ? 'bg-[var(--swb-live-bg)] text-[var(--swb-mint)]'
                        : 'bg-ink text-alabaster'
                    )}
                  >
                    {formatInr(activeStore.priceInr)}
                  </span>
                </div>
                <h3 className="mt-4 font-sans text-lg font-bold text-ink">{activeStore.title}</h3>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  {activeStore.version} · {activeStore.fileSizeLabel} · {activeStore.category}
                </p>
              </div>
            </div>

            <Link
              href="/store"
              className="group mt-6 inline-flex items-center justify-between border-t border-hairline pt-4 text-sm font-semibold text-ink hover:text-brand-deep"
            >
              <span>Browse Studio Releases</span>
              <ArrowRightIcon size={16} />
            </Link>
          </BentoCard>

          {/* 2. Instant Browser Tools Portal (Live QR Widget) */}
          <BentoCard
            data-cursor-label="Launch"
            className="flex flex-col justify-between p-6 lg:col-span-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                  BROWSER TOOLS
                </span>
                <QrCodeIcon size={18} className="text-brand-deep" />
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-[16px] border border-hairline bg-alabaster p-4">
                <div
                  className="flex h-[96px] w-[96px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-hairline bg-alabaster p-1.5"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
                <div className="flex flex-col gap-1.5">
                  {QR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-cursor="interactive"
                      onClick={() => setQrPresetId(preset.id)}
                      className={cn(
                        'cursor-pointer rounded-full border px-3 py-1 text-left font-mono text-[11px] font-semibold transition-colors',
                        qrPresetId === preset.id
                          ? 'border-brand-deep bg-brand-deep text-pure'
                          : 'border-hairline bg-pure text-charcoal hover:border-brand/50'
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-3 font-mono text-[11px] font-semibold text-muted uppercase">
                Instant · Free · Local
              </p>
            </div>

            <Link
              href="/tools/qr-maker"
              className="group mt-6 inline-flex items-center justify-between border-t border-hairline pt-4 text-sm font-semibold text-ink hover:text-brand-deep"
            >
              <span>Launch QR Code Maker</span>
              <ArrowRightIcon size={16} />
            </Link>
          </BentoCard>

          {/* 3. Engineering Guides Portal */}
          <BentoCard
            data-cursor-label="Read"
            className="flex flex-col justify-between p-6 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
                  {latestGuide?.type || 'GUIDE'}
                </span>
                <BookOpenIcon size={18} className="text-brand-deep" />
              </div>
              <h3 className="mt-5 font-sans text-lg leading-snug font-bold text-ink">
                {latestGuide?.title || 'Engineering Guides & Weekly Architecture Notes'}
              </h3>
              <p className="mt-3 font-mono text-[11px] text-muted">
                {latestGuide?.readingTime || '5 min read'}
              </p>
            </div>

            <Link
              href={latestGuide ? `/blogs/${latestGuide.slug}` : '/blogs'}
              className="group mt-6 inline-flex items-center justify-between border-t border-hairline pt-4 text-sm font-semibold text-ink hover:text-brand-deep"
            >
              <span>Read Guides</span>
              <ArrowRightIcon size={16} />
            </Link>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
