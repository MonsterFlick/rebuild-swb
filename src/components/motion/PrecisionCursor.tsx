'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const NODE_COUNT = 20;
const BASE_HEAD_WIDTH = 8;
const IDLE_THRESHOLD = 0.15;
const IDLE_SLEEP_MS = 160;
const NATIVE_SELECTOR = 'input, textarea, select, pre, code, [data-cursor="native"]';
const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor="interactive"]';

export function PrecisionCursor() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const pillLabelRef = useRef<HTMLSpanElement | null>(null);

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

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const dot = dotRef.current;
    const pill = pillRef.current;
    const pillLabel = pillLabelRef.current;
    if (!canvas || !dot || !pill || !pillLabel) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Zero-GC pre-allocated typed arrays for spring-damper ribbon nodes
    const px = new Float32Array(NODE_COUNT);
    const py = new Float32Array(NODE_COUNT);
    const vx = new Float32Array(NODE_COUNT);
    const vy = new Float32Array(NODE_COUNT);
    const leftX = new Float32Array(NODE_COUNT);
    const leftY = new Float32Array(NODE_COUNT);
    const rightX = new Float32Array(NODE_COUNT);
    const rightY = new Float32Array(NODE_COUNT);

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let targetX = -100;
    let targetY = -100;
    let initialized = false;
    let tickerActive = false;
    let idleMs = 0;
    let lastTime = performance.now();

    let isDarkSurface = false;
    let isInteractive = false;
    let isNativeYield = false;
    let activeLabel = '';

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeCanvas, 120);
    };

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.14, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.14, ease: 'power3.out' });
    const pillX = gsap.quickTo(pill, 'x', { duration: 0.2, ease: 'power3.out' });
    const pillY = gsap.quickTo(pill, 'y', { duration: 0.2, ease: 'power3.out' });

    const syncPointerStyles = () => {
      if (isNativeYield || !initialized) {
        gsap.to(dot, { opacity: 0, scale: 0.5, duration: 0.15, overwrite: 'auto' });
        gsap.to(pill, { opacity: 0, scale: 0.85, duration: 0.15, overwrite: 'auto' });
        gsap.to(canvas, { opacity: 0, duration: 0.15, overwrite: 'auto' });
        return;
      }

      dot.style.backgroundColor = isDarkSurface ? '#FAF8F5' : '#7C3AED';

      if (activeLabel) {
        pillLabel.textContent = activeLabel;
        pill.style.backgroundColor = isDarkSurface ? '#7C3AED' : '#140E24';
        pill.style.color = '#FAF8F5';
        gsap.to(dot, { opacity: 0, scale: 0.4, duration: 0.15, overwrite: 'auto' });
        gsap.to(pill, { opacity: 1, scale: 1, duration: 0.2, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(canvas, { opacity: 0.25, duration: 0.2, overwrite: 'auto' });
      } else {
        gsap.to(pill, { opacity: 0, scale: 0.85, duration: 0.15, overwrite: 'auto' });
        gsap.to(dot, {
          opacity: 1,
          scale: isInteractive ? 1.55 : 1,
          duration: 0.18,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(canvas, { opacity: 1, duration: 0.18, overwrite: 'auto' });
      }
    };

    const detachTicker = () => {
      if (!tickerActive) return;
      tickerActive = false;
      gsap.ticker.remove(renderRibbon);
      ctx.clearRect(0, 0, viewW, viewH);
    };

    const renderRibbon = () => {
      if (document.hidden) {
        detachTicker();
        return;
      }

      const now = performance.now();
      const dtSec = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;
      const dtFactor = Math.max(dtSec * 60, 0.25);

      const spring = 0.34 * dtFactor;
      const friction = Math.pow(0.62, dtFactor);

      // Head node tracks pointer smoothly
      vx[0] = (vx[0] + (targetX - px[0]) * spring) * friction;
      vy[0] = (vy[0] + (targetY - py[0]) * spring) * friction;
      px[0] += vx[0];
      py[0] += vy[0];

      let maxSpread = Math.hypot(targetX - px[0], targetY - py[0]);

      for (let i = 1; i < NODE_COUNT; i++) {
        const dx = px[i - 1] - px[i];
        const dy = py[i - 1] - py[i];
        vx[i] = (vx[i] + dx * 0.44 * dtFactor) * Math.pow(0.54, dtFactor);
        vy[i] = (vy[i] + dy * 0.44 * dtFactor) * Math.pow(0.54, dtFactor);
        px[i] += vx[i];
        py[i] += vy[i];

        const dist = Math.hypot(dx, dy);
        if (dist > maxSpread) maxSpread = dist;
      }

      if (maxSpread < IDLE_THRESHOLD && Math.hypot(vx[0], vy[0]) < IDLE_THRESHOLD) {
        idleMs += dtSec * 1000;
        if (idleMs >= IDLE_SLEEP_MS) {
          detachTicker();
          return;
        }
      } else {
        idleMs = 0;
      }

      ctx.clearRect(0, 0, viewW, viewH);

      const maxWidth = isInteractive ? BASE_HEAD_WIDTH * 0.65 : BASE_HEAD_WIDTH;
      for (let i = 0; i < NODE_COUNT; i++) {
        const t = i / (NODE_COUNT - 1);
        const halfW = maxWidth * 0.5 * (1 - t) * (1 - t * 0.35);

        const prevIdx = Math.max(0, i - 1);
        const nextIdx = Math.min(NODE_COUNT - 1, i + 1);
        let tx = px[nextIdx] - px[prevIdx];
        let ty = py[nextIdx] - py[prevIdx];
        const len = Math.hypot(tx, ty) || 1;
        tx /= len;
        ty /= len;

        // Perpendicular normal
        const nx = -ty;
        const ny = tx;
        leftX[i] = px[i] + nx * halfW;
        leftY[i] = py[i] + ny * halfW;
        rightX[i] = px[i] - nx * halfW;
        rightY[i] = py[i] - ny * halfW;
      }

      // Single-pass O(N) closed tapered ribbon polygon (1 fill() call per frame)
      const grad = ctx.createLinearGradient(
        px[0],
        py[0],
        px[NODE_COUNT - 1],
        py[NODE_COUNT - 1]
      );
      if (isDarkSurface) {
        grad.addColorStop(0, 'rgba(167, 139, 250, 0.72)');
        grad.addColorStop(0.5, 'rgba(206, 181, 253, 0.32)');
        grad.addColorStop(1, 'rgba(250, 248, 245, 0)');
      } else {
        grad.addColorStop(0, 'rgba(124, 58, 237, 0.55)');
        grad.addColorStop(0.5, 'rgba(147, 51, 234, 0.22)');
        grad.addColorStop(1, 'rgba(124, 58, 237, 0)');
      }

      ctx.beginPath();
      ctx.moveTo(leftX[0], leftY[0]);
      for (let i = 1; i < NODE_COUNT - 1; i++) {
        const mx = (leftX[i] + leftX[i + 1]) * 0.5;
        const my = (leftY[i] + leftY[i + 1]) * 0.5;
        ctx.quadraticCurveTo(leftX[i], leftY[i], mx, my);
      }
      ctx.lineTo(px[NODE_COUNT - 1], py[NODE_COUNT - 1]);
      for (let i = NODE_COUNT - 2; i >= 1; i--) {
        const mx = (rightX[i] + rightX[i - 1]) * 0.5;
        const my = (rightY[i] + rightY[i - 1]) * 0.5;
        ctx.quadraticCurveTo(rightX[i], rightY[i], mx, my);
      }
      ctx.lineTo(rightX[0], rightY[0]);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const wakeTicker = () => {
      if (tickerActive || document.hidden) return;
      tickerActive = true;
      idleMs = 0;
      lastTime = performance.now();
      gsap.ticker.add(renderRibbon);
    };

    const updateContextFromTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      if (!el) return;

      const nextNative = Boolean(el.closest(NATIVE_SELECTOR));
      const nextDark = Boolean(el.closest('[data-surface="dark"]'));
      const labelEl = el.closest('[data-cursor-label]');
      const nextLabel = labelEl?.getAttribute('data-cursor-label') || '';
      const nextInteractive = Boolean(el.closest(INTERACTIVE_SELECTOR));

      if (
        nextNative !== isNativeYield ||
        nextDark !== isDarkSurface ||
        nextLabel !== activeLabel ||
        nextInteractive !== isInteractive
      ) {
        isNativeYield = nextNative;
        isDarkSurface = nextDark;
        activeLabel = nextLabel;
        isInteractive = nextInteractive;
        syncPointerStyles();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!initialized) {
        initialized = true;
        for (let i = 0; i < NODE_COUNT; i++) {
          px[i] = targetX;
          py[i] = targetY;
        }
        gsap.set(dot, { x: targetX, y: targetY });
        gsap.set(pill, { x: targetX + 16, y: targetY + 14 });
        syncPointerStyles();
      } else {
        dotX(targetX);
        dotY(targetY);
        pillX(targetX + 16);
        pillY(targetY + 14);
      }

      updateContextFromTarget(e.target);
      wakeTicker();
    };

    const onPointerOver = (e: PointerEvent) => {
      updateContextFromTarget(e.target);
    };

    const onPointerLeaveWindow = () => {
      gsap.to([dot, pill, canvas], { opacity: 0, duration: 0.15, overwrite: 'auto' });
      detachTicker();
    };

    const onVisibilityChange = () => {
      if (document.hidden) detachTicker();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveWindow);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      detachTicker();
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerleave', onPointerLeaveWindow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9990]"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9991] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand opacity-0 will-change-transform"
      />
      <div
        ref={pillRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9991] inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.1em] text-alabaster uppercase opacity-0 shadow-md will-change-transform"
      >
        <span ref={pillLabelRef} />
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 17 17 7" />
          <path d="M8 7h9v9" />
        </svg>
      </div>
    </>
  );
}
