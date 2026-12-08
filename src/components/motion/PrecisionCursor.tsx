'use client';

import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, label[for], input[type="range"], input[type="checkbox"], input[type="radio"], [data-cursor="pointer"]';

const TEXT_INPUT_SELECTOR =
  'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]';

export function PrecisionCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);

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
    const ring = ringRef.current;
    if (!ring) return;

    let rafId = 0;
    let lastTime = 0;
    let initialized = false;
    let visible = false;
    let hovering = false;
    let pressing = false;
    let inTextField = false;
    let lastTarget: EventTarget | null = null;
    let lastAppearanceKey = '';

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let currentScale = 1;

    const getTargetScale = () => {
      if (pressing) return 0.84;
      if (inTextField) return 0.65;
      if (hovering) return 1.4;
      return 1;
    };

    const syncAppearance = () => {
      const key = `${visible}-${inTextField}-${hovering}`;
      if (key === lastAppearanceKey) return;
      lastAppearanceKey = key;
      ring.style.opacity = visible ? (inTextField ? '0.35' : '1') : '0';
      ring.style.borderColor = hovering
        ? 'rgba(124, 58, 237, 0.72)'
        : 'rgba(124, 58, 237, 0.42)';
      ring.style.backgroundColor = hovering
        ? 'rgba(124, 58, 237, 0.08)'
        : 'rgba(124, 58, 237, 0.02)';
    };

    const renderFrame = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      // Tight, snappy exponential smoothing across 60-240Hz
      const posFactor = 1 - Math.exp(-36 * dt);
      const scaleFactor = 1 - Math.exp(-24 * dt);

      currentX += (targetX - currentX) * posFactor;
      currentY += (targetY - currentY) * posFactor;

      const targetScale = getTargetScale();
      currentScale += (targetScale - currentScale) * scaleFactor;

      ring.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;

      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      const ds = Math.abs(targetScale - currentScale);

      if (dx > 0.08 || dy > 0.08 || ds > 0.004) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentScale = targetScale;
        ring.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
        rafId = 0;
      }
    };

    const scheduleFrame = () => {
      if (rafId) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const updateHitTarget = (target: EventTarget | null) => {
      if (target === lastTarget) return;
      lastTarget = target;
      if (!(target instanceof Element)) {
        hovering = false;
        inTextField = false;
        return;
      }
      inTextField = Boolean(target.closest(TEXT_INPUT_SELECTOR));
      hovering = !inTextField && Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;

      if (!initialized) {
        currentX = targetX;
        currentY = targetY;
        ring.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
        initialized = true;
      }

      visible = true;
      updateHitTarget(e.target);
      syncAppearance();
      scheduleFrame();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pressing = true;
      updateHitTarget(e.target);
      syncAppearance();
      scheduleFrame();
    };

    const onPointerUp = () => {
      pressing = false;
      syncAppearance();
      scheduleFrame();
    };

    const onPointerLeave = () => {
      visible = false;
      pressing = false;
      syncAppearance();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.documentElement.addEventListener('mouseleave', onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onPointerLeave);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9990] h-7 w-7 rounded-full border-[1.5px] opacity-0 transition-[opacity,border-color,background-color] duration-200 ease-out will-change-transform"
      style={{
        borderColor: 'rgba(124, 58, 237, 0.42)',
        backgroundColor: 'rgba(124, 58, 237, 0.02)',
      }}
    />
  );
}
