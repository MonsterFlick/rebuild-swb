'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { ShowcaseFrame } from '@/components/studio/Surfaces';
import { WorkArtwork } from '@/components/work/WorkArtwork';
import type { WorkCaseMeta } from '@/lib/content';

const CATEGORIES = ['All', 'Web App', 'Desktop', 'Mobile', 'SaaS', 'AI'] as const;

export function WorkGallery({ items }: { items: WorkCaseMeta[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const [category, setCategory] = React.useState<string>(
    CATEGORIES.includes(initialCategory as (typeof CATEGORIES)[number])
      ? initialCategory
      : 'All'
  );

  const filtered = React.useMemo(
    () => (category === 'All' ? items : items.filter((item) => item.category === category)),
    [items, category]
  );

  const handleCategoryChange = (next: string) => {
    setCategory(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'All') {
      params.delete('category');
    } else {
      params.set('category', next);
    }
    const qs = params.toString();
    router.replace(qs ? `/work?${qs}` : '/work', { scroll: false });
  };

  return (
    <div>
      <div className="mb-10">
        <SegmentedTabs
          layoutId="work-category-filter"
          value={category}
          onValueChange={handleCategoryChange}
          options={CATEGORIES.map((cat) => ({
            value: cat,
            label: cat,
            count:
              cat === 'All'
                ? items.length
                : items.filter((item) => item.category === cat).length,
          }))}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-hairline bg-pure p-12 text-center">
          <p className="font-sans text-base font-bold text-ink">No case studies in this filter yet.</p>
          <p className="mt-1 text-sm text-charcoal">Switch to All to explore shipped studio work.</p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((item) => {
            const topMetric = item.metrics[0];
            return (
              <Link
                key={item.slug}
                href={`/work/${item.slug}`}
                data-cursor-label="View Case"
                className="group block"
              >
                <ShowcaseFrame className="h-full">
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-hairline">
                    <div className="h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
                      <WorkArtwork variant={item.coverImage} />
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-4 p-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-brand-deep uppercase">
                          {item.category}
                        </span>
                        <span className="font-mono text-[11px] text-muted">{item.year}</span>
                      </div>
                      <h2 className="mt-2.5 font-sans text-xl font-bold tracking-[-0.02em] text-ink">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm text-charcoal">{item.summary}</p>
                    </div>
                    {topMetric && (
                      <div className="shrink-0 rounded-[12px] border border-hairline bg-alabaster px-3 py-2 text-right">
                        <div className="font-mono text-sm font-bold text-ink">
                          {topMetric.value}
                        </div>
                        <div className="font-mono text-[10px] text-muted uppercase">
                          {topMetric.label}
                        </div>
                      </div>
                    )}
                  </div>
                </ShowcaseFrame>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
