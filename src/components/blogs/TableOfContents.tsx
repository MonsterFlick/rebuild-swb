'use client';

import * as React from 'react';
import type { HeadingItem } from '@/content/_generated/manifest';
import { cn } from '@/lib/utils';

export function TableOfContents({ headings }: { headings: HeadingItem[] }) {
  const [activeId, setActiveId] = React.useState<string>(headings[0]?.id || '');

  React.useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0.1 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <aside aria-label="Table of contents" className="hidden lg:block">
      <div className="sticky top-24 border-l border-hairline pl-5">
        <div className="font-mono text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
          On this page
        </div>
        <ul className="mt-4 space-y-2.5 text-xs">
          {headings.map((heading) => {
            const active = activeId === heading.id;
            return (
              <li key={heading.id} className={heading.depth === 3 ? 'pl-3' : undefined}>
                <a
                  href={`#${heading.id}`}
                  className={cn(
                    'block leading-snug transition-colors',
                    active
                      ? 'font-semibold text-brand-deep'
                      : 'text-charcoal hover:text-ink'
                  )}
                >
                  {heading.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
