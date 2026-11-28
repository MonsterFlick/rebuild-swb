'use client';

import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export type StudioButtonVariant = 'ink' | 'violet' | 'outline' | 'ghost' | 'whatsapp';
export type StudioButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<StudioButtonVariant, string> = {
  ink: 'bg-ink text-alabaster border border-ink hover:bg-brand-deep hover:border-brand-deep hover:shadow-[var(--shadow-violet-glow)]',
  violet:
    'bg-brand-deep text-pure border border-brand-deep hover:bg-[var(--swb-purple-800)] hover:shadow-[var(--shadow-violet-glow)]',
  outline:
    'bg-pure text-ink border border-hairline hover:border-brand/50 hover:bg-lilac/50',
  ghost: 'bg-transparent text-ink hover:bg-lilac/70 border border-transparent',
  whatsapp:
    'bg-[var(--swb-mint-bg)] text-[var(--swb-mint)] border border-[var(--swb-mint-border)] hover:bg-[#DCFCE7]',
};

const SIZE_CLASSES: Record<StudioButtonSize, string> = {
  sm: 'h-9 px-4 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-sm gap-2.5',
};

export interface StudioButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: StudioButtonVariant;
  size?: StudioButtonSize;
  href?: string;
  external?: boolean;
}

export function StudioButton({
  variant = 'ink',
  size = 'md',
  href,
  external,
  className,
  children,
  ...props
}: StudioButtonProps) {
  const classes = cn(
    'group inline-flex items-center justify-center rounded-full font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          data-cursor="interactive"
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} data-cursor="interactive">
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} data-cursor="interactive" {...props}>
      {children}
    </button>
  );
}

export function MagneticButton({
  strength = 0.22,
  className,
  children,
  ...props
}: StudioButtonProps & { strength?: number }) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const node = wrapRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    node.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
  };

  const handlePointerLeave = () => {
    const node = wrapRef.current;
    if (!node) return;
    node.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="inline-flex transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <StudioButton className={className} {...props}>
        {children}
      </StudioButton>
    </div>
  );
}
