'use client';

import { useEffect, useState } from 'react';
import LineCursor from '@/components/motion/LineCursor';

export function PrecisionCursor() {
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

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990]"
    >
      <LineCursor
        label={false}
        colors={['#7C3AED', '#6D28D9', '#9333EA', '#4C1D95']}
        opacity={45}
        thickness={1.8}
        colorShift={1.4}
        trailLength={12}
        trails={36}
      />
    </div>
  );
}
