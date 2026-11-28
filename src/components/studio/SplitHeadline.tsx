import * as React from 'react';
import { cn } from '@/lib/utils';

interface SplitHeadlineProps {
  line1: string;
  line2: string;
  as?: 'h1' | 'h2' | 'h3';
  size?: 'hero' | 'section' | 'compact';
  surface?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

const LINE1_SIZES = {
  hero: 'text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.02] tracking-[-0.04em]',
  section: 'text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] tracking-[-0.035em]',
  compact: 'text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.1] tracking-[-0.03em]',
};

const LINE2_SIZES = {
  hero: 'text-[clamp(2.75rem,5.6vw,4.85rem)] leading-[1.02] tracking-[-0.02em]',
  section: 'text-[clamp(2.2rem,3.9vw,3.5rem)] leading-[1.04] tracking-[-0.02em]',
  compact: 'text-[clamp(1.9rem,3.25vw,2.8rem)] leading-[1.06] tracking-[-0.02em]',
};

export function SplitHeadline({
  line1,
  line2,
  as: Tag = 'h2',
  size = 'section',
  surface = 'light',
  align = 'left',
  className,
}: SplitHeadlineProps) {
  return (
    <Tag
      className={cn(
        'flex flex-col',
        align === 'center' ? 'items-center text-center' : 'items-start text-left',
        className
      )}
    >
      <span
        className={cn(
          'block font-sans font-extrabold',
          LINE1_SIZES[size],
          surface === 'dark' ? 'text-alabaster' : 'text-ink'
        )}
      >
        {line1}
      </span>
      <span
        className={cn(
          'block font-serif font-normal italic',
          LINE2_SIZES[size],
          surface === 'dark' ? 'text-brand-soft' : 'text-brand'
        )}
      >
        {line2}
      </span>
    </Tag>
  );
}
