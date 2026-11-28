'use client';

import { useEffect, useRef, useState } from 'react';
import { REDUCED_MOTION_QUERY } from '@/brand/motion.tokens';
import { cn } from '@/lib/utils';

interface MetricOdometerProps {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  className?: string;
}

export function MetricOdometer({
  value,
  suffix = '',
  prefix = '',
  label,
  className,
}: MetricOdometerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [displayValue, setDisplayValue] = useState(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined') return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();

        const duration = 900;
        const startTime = performance.now();

        const step = (now: number) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplayValue(Math.round(eased * value));
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        };

        setDisplayValue(0);
        requestAnimationFrame(step);
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref} className={cn('flex flex-col gap-2', className)}>
      <div className="font-mono text-[clamp(2.5rem,4.5vw,3.75rem)] leading-none font-bold tracking-[-0.04em] text-alabaster tabular-nums">
        {prefix}
        {displayValue}
        <span className="text-brand-soft">{suffix}</span>
      </div>
      <p className="font-mono text-xs font-medium tracking-[0.06em] text-alabaster/70 uppercase">
        {label}
      </p>
    </div>
  );
}
