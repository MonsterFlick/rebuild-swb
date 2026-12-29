'use client';

import { useEffect } from 'react';

const GTM_ID = 'GTM-PGLQBGSG';
const CLARITY_ID = 'zq780uowbf';

export function DeferredAnalytics() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let loaded = false;
    let timerId = 0;

    const injectScripts = () => {
      if (loaded) return;
      loaded = true;
      if (timerId) window.clearTimeout(timerId);
      cleanup();

      // Google Tag Manager (GTM-PGLQBGSG)
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const gtag = (...args: unknown[]) => {
        (window.dataLayer as unknown as unknown[])?.push(args);
      };
      gtag('js', new Date());
      const gtmScript = document.createElement('script');
      gtmScript.async = true;
      gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
      document.head.appendChild(gtmScript);

      // Microsoft Clarity (zq780uowbf)
      const w = window as unknown as Record<string, unknown>;
      w.clarity =
        w.clarity ||
        function (...args: unknown[]) {
          const fn = w.clarity as { q?: unknown[] };
          (fn.q = fn.q || []).push(args);
        };
      const clarityScript = document.createElement('script');
      clarityScript.async = true;
      clarityScript.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
      document.head.appendChild(clarityScript);
    };

    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'] as const;
    const cleanup = () => {
      for (const evt of events) {
        window.removeEventListener(evt, injectScripts);
      }
    };

    for (const evt of events) {
      window.addEventListener(evt, injectScripts, { once: true, passive: true });
    }
    timerId = window.setTimeout(injectScripts, 3500);

    return () => {
      if (timerId) window.clearTimeout(timerId);
      cleanup();
    };
  }, []);

  return null;
}
