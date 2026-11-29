'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SegmentedTabs } from '@/components/studio/SegmentedTabs';
import { BentoCard } from '@/components/studio/Surfaces';
import { StudioInput } from '@/components/studio/StudioControls';
import { ArrowRightIcon, SearchIcon } from '@/components/icons';
import type { BlogPostMeta } from '@/lib/content';
import { cn, formatDate } from '@/lib/utils';

export function BlogsHub({ posts }: { posts: BlogPostMeta[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawType = searchParams.get('type');
  const typeFilter: 'all' | 'blog' | 'guide' =
    rawType === 'blog' || rawType === 'guide' ? rawType : 'all';
  const [selectedTag, setSelectedTag] = React.useState<string>('All');
  const [query, setQuery] = React.useState('');

  const handleTypeChange = (next: 'all' | 'blog' | 'guide') => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'all') {
      params.delete('type');
    } else {
      params.set('type', next);
    }
    const qs = params.toString();
    router.replace(qs ? `/blogs?${qs}` : '/blogs', { scroll: false });
  };

  const allTags = React.useMemo(() => {
    const tagSet = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) tagSet.add(tag);
    }
    return ['All', ...Array.from(tagSet).sort()];
  }, [posts]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (typeFilter !== 'all' && post.type !== typeFilter) return false;
      if (selectedTag !== 'All' && !post.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, typeFilter, selectedTag, query]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          layoutId="blogs-type-filter"
          value={typeFilter}
          onValueChange={(v) => handleTypeChange(v as 'all' | 'blog' | 'guide')}
          options={[
            { value: 'all', label: 'All', count: posts.length },
            {
              value: 'guide',
              label: 'Guides',
              count: posts.filter((p) => p.type === 'guide').length,
            },
            {
              value: 'blog',
              label: 'Blogs',
              count: posts.filter((p) => p.type === 'blog').length,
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
            placeholder="Search articles &amp; guides..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Subtle Tag Pills */}
      <div className="mb-10 flex flex-wrap gap-2">
        {allTags.map((tag) => (
          <button
            key={tag}
            type="button"
            data-cursor="interactive"
            onClick={() => setSelectedTag(tag)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition-colors',
              selectedTag === tag
                ? 'border-brand-deep bg-brand-deep text-pure'
                : 'border-hairline bg-pure text-charcoal hover:border-brand/50 hover:bg-lilac/60'
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-hairline bg-pure p-12 text-center">
          <p className="font-sans text-base font-bold text-ink">No articles match that filter.</p>
          <p className="mt-1 text-sm text-charcoal">Clear search or select All to view all guides.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              href={`/blogs/${post.slug}`}
              data-cursor-label="Read"
              className="group block"
            >
              <BentoCard className="flex h-full flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-bold text-brand-deep uppercase">
                      {post.type}
                    </span>
                    <span className="text-muted">{formatDate(post.publishedAt)}</span>
                    <span className="text-muted">·</span>
                    <span className="text-muted">{post.readingTime}</span>
                  </div>

                  <h2 className="mt-4 font-sans text-xl leading-snug font-bold tracking-[-0.02em] text-ink group-hover:text-brand-deep transition-colors">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal">
                    {post.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[10px] font-medium text-muted"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <ArrowRightIcon size={16} className="text-brand-deep" />
                </div>
              </BentoCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
