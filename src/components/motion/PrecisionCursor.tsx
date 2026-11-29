'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import LineCursor from '@/components/motion/LineCursor';

export function PrecisionCursor() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const noReducedMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');

    const evaluate = () => setEnabled(finePointer.matches && noReducedMotion.matches);
    evaluate();

    finePointer.addEventListener('change', evaluate);
    noReducedMotion.addEventListener('change', evaluate);
    return () => {
      finePointer.removeEventListener('change', evaluate);
      noReducedMotion.removeEventListener('change', evaluate);
    };
  }, []);

  if (!enabled || pathname === '/') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990]"
    >
      <LineCursor label={false} trailLength={12} trails={36} />
    </div>
  );
}
