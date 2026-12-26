'use client';

import * as React from 'react';
import { m } from 'motion/react';
import { cn } from '@/lib/utils';

export interface SegmentedTabOption {
  value: string;
  label: string;
  count?: number;
}

interface SegmentedTabsProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SegmentedTabOption[];
  layoutId: string;
  surface?: 'light' | 'dark';
  className?: string;
}

export function SegmentedTabs({
  value,
  onValueChange,
  options,
  layoutId,
  surface = 'light',
  className,
}: SegmentedTabsProps) {
  return (
    <div
      role="group"
      aria-label="Filter options"
      className={cn(
        'inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border p-1',
        surface === 'dark'
          ? 'border-hairline-dark bg-ink-elevated'
          : 'border-hairline bg-pure shadow-[var(--shadow-subtle)]',
        className
      )}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onValueChange(opt.value)}
            data-cursor="interactive"
            className={cn(
                'relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-[-0.01em] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand/60 sm:text-[13px]',
                isActive
                  ? surface === 'dark'
                    ? 'text-ink'
                    : 'text-alabaster'
                  : surface === 'dark'
                    ? 'text-alabaster/75 hover:text-alabaster'
                    : 'text-charcoal hover:text-ink'
              )}
            >
              {isActive && (
                <m.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.85 }}
                  className={cn(
                    'absolute inset-0 rounded-full',
                    surface === 'dark' ? 'bg-alabaster' : 'bg-ink'
                  )}
                />
              )}
              <span className="relative z-10">{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span
                  className={cn(
                    'relative z-10 font-mono text-[10px]',
                    isActive
                      ? surface === 'dark'
                        ? 'text-ink/70'
                        : 'text-alabaster/75'
                      : 'text-muted'
                  )}
                >
                  {opt.count}
                </span>
              )}
            </button>
          );
        })}
    </div>
  );
}
