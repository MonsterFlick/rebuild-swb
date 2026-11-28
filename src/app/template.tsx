'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { m } from 'motion/react';
import { useLenis } from '@/components/motion/SmoothScrollProvider';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useLenis();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, lenisRef]);

  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
