'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { ShowcaseFrame } from '@/components/studio/Surfaces';
import { StudioInput } from '@/components/studio/StudioControls';
import { WorkArtwork } from '@/components/work/WorkArtwork';
import { BookOpenIcon, MonitorIcon, SearchIcon, SmartphoneIcon } from '@/components/icons';
import {
  STORE_CATEGORIES,
  type StorePlatform,
  type StoreProduct,
} from '@/content/store/products';
import { cn, formatInr } from '@/lib/utils';

function PlatformIcon({ platform }: { platform: StorePlatform }) {
  if (platform === 'Android') return <SmartphoneIcon size={14} />;
  if (platform === 'PDF') return <BookOpenIcon size={14} />;
  return <MonitorIcon size={14} />;
}

export function StoreCatalog({ products }: { products: StoreProduct[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get('category') || 'All';
  const normalizedCategory =
    rawCategory === 'Ebook / PDF'
      ? 'Books & Playbooks'
      : rawCategory === 'Desktop Software (.exe)'
        ? 'Desktop Apps'
        : rawCategory === 'Mobile App (.apk)'
          ? 'Android Apps'
          : rawCategory;
  const category = STORE_CATEGORIES.includes(
    normalizedCategory as (typeof STORE_CATEGORIES)[number]
  )
    ? normalizedCategory
    : 'All';
  const [pricingFilter, setPricingFilter] = React.useState<'all' | 'free' | 'paid'>('all');
  const [query, setQuery] = React.useState('');

  const handleCategoryChange = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'All') {
      params.delete('category');
    } else {
      params.set('category', next);
    }
    const qs = params.toString();
    router.replace(qs ? `/store?${qs}` : '/store', { scroll: false });
  };

  const visibleCategories = React.useMemo(
    () =>
      STORE_CATEGORIES.filter(
        (cat) => cat === 'All' || products.some((p) => p.category === cat)
      ),
    [products]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (pricingFilter !== 'all' && product.pricingType !== pricingFilter) return false;
      if (category !== 'All' && product.category !== category) return false;
      if (!q) return true;
      return (
        product.title.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      );
    });
  }, [products, pricingFilter, category, query]);

  if (products.length === 0) {
    return (
      <div className="rounded-[24px] border border-hairline bg-pure p-10 text-center shadow-[var(--shadow-subtle)] sm:p-14">
        <span className="inline-flex rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
          RELEASES IN PROGRESS
        </span>
        <h2 className="mt-4 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
          Studio Store releases are coming soon.
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal">
          Our first production software releases are currently being packaged. In the meantime, try
          our free QR Code Maker or start a custom project.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/tools/qr-maker"
            data-cursor="interactive"
            className="inline-flex items-center justify-center rounded-full bg-brand-deep px-5 py-2.5 text-sm font-semibold text-pure transition-colors hover:bg-brand"
          >
            Open QR Code Maker
          </Link>
          <Link
            href="/inquiry"
            data-cursor="interactive"
            className="inline-flex items-center justify-center rounded-full border border-hairline bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
          >
            Start a Project
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          layoutId="store-pricing-filter"
          value={pricingFilter}
          onValueChange={(v) => setPricingFilter(v as 'all' | 'free' | 'paid')}
          options={[
            { value: 'all', label: 'All', count: products.length },
            {
              value: 'free',
              label: 'Free',
              count: products.filter((p) => p.pricingType === 'free').length,
            },
            {
              value: 'paid',
              label: 'Paid',
              count: products.filter((p) => p.pricingType === 'paid').length,
            },
          ]}
        />

        <div className="relative w-full sm:max-w-xs">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <StudioInput
            type="search"
            placeholder="Search apps, business systems, books..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="mb-10 flex flex-wrap gap-2">
        {visibleCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            data-cursor="interactive"
            onClick={() => handleCategoryChange(cat)}
            className={cn(
              'cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors',
              category === cat
                ? 'border-brand-deep bg-brand-deep text-pure'
                : 'border-hairline bg-pure text-charcoal hover:border-brand/50 hover:bg-lilac/60'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-hairline bg-pure p-12 text-center">
          <p className="font-sans text-base font-bold text-ink">No releases match this filter.</p>
          <p className="mt-1 text-sm text-charcoal">Reset search or pick All to browse the catalog.</p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((product) => (
            <Link
              key={product.slug}
              href={`/store/${product.slug}`}
              data-cursor-label="Inspect"
              className="group block"
            >
              <ShowcaseFrame className="flex h-full flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-hairline">
                  <div className="h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
                    <WorkArtwork variant={product.slug} />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-brand-deep uppercase">
                        {product.accentLabel}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-3 py-1 font-mono text-xs font-bold',
                          product.pricingType === 'free'
                            ? 'bg-[var(--swb-live-bg)] text-[var(--swb-mint)]'
                            : 'bg-ink text-alabaster'
                        )}
                      >
                        {formatInr(product.priceInr)}
                      </span>
                    </div>
                    <h2 className="mt-3 font-sans text-xl font-bold tracking-[-0.02em] text-ink">
                      {product.title}
                    </h2>
                    <p className="mt-1 text-sm text-charcoal">{product.tagline}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4 font-mono text-[11px] text-muted">
                    <div className="flex items-center gap-2 text-charcoal">
                      {product.platforms.map((platform) => (
                        <span key={platform} className="inline-flex items-center gap-1">
                          <PlatformIcon platform={platform} />
                          {platform}
                        </span>
                      ))}
                    </div>
                    <span>
                      {product.version} · {product.fileSizeLabel}
                    </span>
                  </div>
                </div>
              </ShowcaseFrame>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
