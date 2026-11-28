'use client';

import * as React from 'react';
import Link from 'next/link';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { BentoCard } from '@/components/studio/Surfaces';
import { StudioInput } from '@/components/studio/StudioControls';
import { ArrowRightIcon, SearchIcon, StudioIconByKey } from '@/components/icons';
import { TOOL_CATEGORIES, type ToolDefinition } from '@/tools/registry';

export function ToolsHub({ tools }: { tools: ToolDefinition[] }) {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('All');

  const availableCategories = React.useMemo(
    () =>
      TOOL_CATEGORIES.filter(
        (cat) => cat === 'All' || tools.some((tool) => tool.category === cat)
      ),
    [tools]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (category !== 'All' && tool.category !== category) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [tools, category, query]);

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          layoutId="tools-category-filter"
          value={category}
          onValueChange={setCategory}
          options={availableCategories.map((cat) => ({
            value: cat,
            label: cat,
            count:
              cat === 'All'
                ? tools.length
                : tools.filter((tool) => tool.category === cat).length,
          }))}
        />

        <div className="relative w-full sm:max-w-xs">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <StudioInput
            type="search"
            placeholder="Search tools..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-hairline bg-pure p-12 text-center">
          <p className="font-sans text-base font-bold text-ink">No matching browser tools.</p>
          <p className="mt-1 text-sm text-charcoal">Try a broader keyword or clear the filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              data-cursor-label="Launch"
              className="group block"
            >
              <BentoCard className="flex h-full flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-hairline bg-lilac text-brand-deep">
                      <StudioIconByKey iconKey={tool.iconKey} size={20} />
                    </div>
                    {tool.badge && (
                      <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-brand-deep uppercase">
                        {tool.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-5 font-sans text-lg font-bold tracking-[-0.02em] text-ink">
                    {tool.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal">
                    {tool.shortDescription}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 font-mono text-xs font-bold text-brand-deep">
                  <span>{tool.category.toUpperCase()}</span>
                  <ArrowRightIcon size={16} />
                </div>
              </BentoCard>
            </Link>
          ))}
        </div>
      )}

      {/* Quiet Cross-Link Strip to /store */}
      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-hairline bg-paper px-6 py-5 sm:flex-row sm:items-center">
        <p className="text-sm font-medium text-ink">
          Need downloadable desktop apps, mobile builds, or playbooks? Explore the SoWeBuild Store.
        </p>
        <Link
          href="/store"
          data-cursor="interactive"
          className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold tracking-[0.08em] text-brand-deep uppercase hover:underline"
        >
          Visit Store
          <ArrowRightIcon size={14} />
        </Link>
      </div>
    </div>
  );
}
