'use client';

import * as React from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  MotionValue,
  AnimatePresence,
} from 'motion/react';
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
  const mouseX = useMotionValue(Infinity);

  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        'mx-auto flex h-14 items-center gap-2 rounded-full px-2 sm:gap-2.5',
        className
      )}
    >
      {items.map((item, i) => (
        <DockItem
          key={`${item.label}-${i}`}
          mouseX={mouseX}
          onClick={item.onClick}
          label={item.label}
          active={item.active}
          badge={item.badge}
        >
          {item.icon}
        </DockItem>
      ))}
    </motion.div>
  );
}

function DockItem({
  mouseX,
  children,
  onClick,
  label,
  active = false,
  badge,
}: {
  mouseX: MotionValue<number>;
  children: React.ReactNode;
  onClick?: () => void;
  label: string;
  active?: boolean;
  badge?: number;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-110, 0, 110], [38, 48, 38]);
  const width = useSpring(widthSync, {
    mass: 0.1,
    stiffness: 220,
    damping: 16,
  });

  const ySync = useTransform(distance, [-110, 0, 110], [0, -4, 0]);
  const y = useSpring(ySync, {
    mass: 0.1,
    stiffness: 220,
    damping: 16,
  });

  const [isHovered, setHovered] = React.useState(false);

  return (
    <div className="relative flex items-center justify-center">
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 6, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 3, x: '-50%' }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute -top-11 left-1/2 z-50 w-fit rounded-full border border-hairline bg-ink px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.06em] whitespace-nowrap text-alabaster uppercase shadow-[var(--shadow-card)]"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={ref}
        type="button"
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        style={{ width, y }}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        whileTap={{ scale: 0.85 }}
        className={cn(
          'relative flex aspect-square cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
          active
            ? 'border-brand bg-brand text-pure shadow-[var(--shadow-violet-glow)]'
            : 'border-hairline bg-pure/95 text-ink shadow-[var(--shadow-subtle)] hover:border-brand/50 hover:bg-lilac hover:text-brand-deep'
        )}
      >
        <span className="relative z-10 flex items-center justify-center">{children}</span>

        {typeof badge === 'number' && badge > 0 && (
          <span className="absolute -top-1 -right-1 z-20 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-bold text-pure shadow-sm">
            {badge}
          </span>
        )}
      </motion.button>
    </div>
  );
}
