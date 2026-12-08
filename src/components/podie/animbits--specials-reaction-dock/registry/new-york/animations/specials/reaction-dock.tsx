'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export interface ReactionDockItem {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  badge?: number;
}

interface ReactionDockProps {
  items: ReactionDockItem[];
  className?: string;
}

export function ReactionDock({ items, className }: ReactionDockProps) {
  return (
    <div
      className={cn(
        'mx-auto flex h-14 items-center gap-2 rounded-full px-2 sm:gap-2.5',
        className
      )}
    >
      {items.map((item, i) => (
        <DockItem
          key={`${item.label}-${i}`}
          onClick={item.onClick}
          label={item.label}
          active={item.active}
          badge={item.badge}
        >
          {item.icon}
        </DockItem>
      ))}
    </div>
  );
}

function DockItem({
  children,
  onClick,
  label,
  active = false,
  badge,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label: string;
  active?: boolean;
  badge?: number;
}) {
  const [isHovered, setHovered] = React.useState(false);

  return (
    <div className="relative flex items-center justify-center">
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 6, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 3, x: '-50%' }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute -top-11 left-1/2 z-50 w-fit rounded-full border border-hairline bg-ink px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.06em] whitespace-nowrap text-alabaster uppercase shadow-[var(--shadow-card)]"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className={cn(
          'relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-[transform,colors,border-color,background-color] duration-150 ease-out hover:-translate-y-1 hover:scale-110 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
          active
            ? 'border-brand bg-brand text-pure shadow-[var(--shadow-violet-glow)]'
            : 'border-hairline bg-pure text-ink shadow-[var(--shadow-subtle)] hover:border-brand/50 hover:bg-lilac hover:text-brand-deep'
        )}
      >
        <span className="relative z-10 flex items-center justify-center">{children}</span>

        {typeof badge === 'number' && badge > 0 && (
          <span className="absolute -top-1 -right-1 z-20 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-bold text-pure shadow-sm">
            {badge}
          </span>
        )}
      </button>
    </div>
  );
}
