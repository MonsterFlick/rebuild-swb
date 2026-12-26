'use client';

import { createContext, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LENIS_CONFIG, REDUCED_MOTION_QUERY } from '@/brand/motion.tokens';

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<React.MutableRefObject<Lenis | null>>({
  current: null,
});

export function useLenis() {
  return useContext(LenisContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let initialized = false;
    let timerId = 0;
    let tick: ((time: number) => void) | null = null;
    let onScroll: (() => void) | null = null;

    const initLenis = () => {
      if (initialized) return;
      initialized = true;
      if (timerId) window.clearTimeout(timerId);
      cleanupListeners();

      const lenis = new Lenis(LENIS_CONFIG);
      lenisRef.current = lenis;

      onScroll = () => ScrollTrigger.update();
      lenis.on('scroll', onScroll);

      tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };

    const events = ['wheel', 'pointerdown', 'keydown'] as const;
    const cleanupListeners = () => {
      for (const evt of events) {
        window.removeEventListener(evt, initLenis);
      }
    };

    for (const evt of events) {
      window.addEventListener(evt, initLenis, { once: true, passive: true });
    }
    timerId = window.setTimeout(initLenis, 2200);

    return () => {
      if (timerId) window.clearTimeout(timerId);
      cleanupListeners();
      const lenis = lenisRef.current;
      if (lenis) {
        if (onScroll) lenis.off('scroll', onScroll);
        if (tick) gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}
