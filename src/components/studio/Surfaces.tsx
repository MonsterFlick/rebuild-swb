import * as React from 'react';
import { cn } from '@/lib/utils';

interface EyebrowPillProps {
  children: React.ReactNode;
  pulse?: boolean;
  surface?: 'light' | 'dark';
  className?: string;
}

export function EyebrowPill({
  children,
  pulse = false,
  surface = 'light',
  className,
}: EyebrowPillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] leading-none font-bold tracking-[0.12em] uppercase',
        surface === 'dark'
          ? 'border-hairline-dark bg-ink-elevated text-brand-soft'
          : 'border-hairline bg-lilac text-brand-deep',
        className
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--swb-live)] opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--swb-live)]" />
        </span>
      )}
      {children}
    </span>
  );
}

interface FrameProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

export function ShowcaseFrame({ elevated = false, className, children, ...props }: FrameProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[24px] border border-hairline bg-pure transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand/45',
        elevated ? 'shadow-[var(--shadow-elevated)]' : 'shadow-[var(--shadow-card)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function BentoCard({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[20px] border border-hairline bg-pure shadow-[var(--shadow-subtle)] transition-[border-color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand/45',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
