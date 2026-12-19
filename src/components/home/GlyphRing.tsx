'use client';

import * as React from 'react';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { REDUCED_MOTION_QUERY } from '@/brand/motion.tokens';

/**
 * Glyph Ring — SoWeBuild full-screen interactive polar word rings.
 *
 * Pre-renders every character once into a tiny high-DPI sprite atlas and culls
 * off-screen glyphs per frame so all rings (extending past all four viewport
 * corners) orbit smoothly at 60–120fps with zero CPU lag.
 */

export interface RingWordItem {
  label: string;
  href: string;
}

export const STUDIO_RING_WORDS: readonly RingWordItem[] = [
  { label: 'WORK', href: '/work' },
  { label: 'STORE', href: '/store' },
  { label: 'TOOLS', href: '/tools' },
  { label: 'QR MAKER', href: '/tools/qr-maker' },
  { label: 'INQUIRY', href: '/inquiry' },
  { label: 'LIBRARY', href: '/account' },
];

const TAU = Math.PI * 2;
const CURSOR_FOLLOW = 5.5;

const HOVER_PILL_HEX = '#7C3AED'; // Electric Royal Violet
const HOVER_GLOW_RGBA = 'rgba(147, 51, 234, 0.24)'; // Soft outer glow (zero shadowBlur lag)

interface PlacedChar {
  glyphIdx: number;
  angle: number;
}

interface PlacedWord {
  item: RingWordItem;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  chars: PlacedChar[];
  sepAngle: number;
}

interface RingTrack {
  radius: number;
  baseSpeed: number;
  angle: number;
  speedFactor: number;
  words: PlacedWord[];
}

interface HitResult {
  ringIdx: number;
  wordIdx: number;
  item: RingWordItem;
}

interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  cellPx: number;
  cellCss: number;
  halfCss: number;
  dotIdx: number;
  map: Map<string, number>;
}

function fract(x: number): number {
  return x - Math.floor(x);
}

function hash1(n: number): number {
  return fract(Math.sin(n * 127.1 + 0.371) * 43758.5453123);
}

function normalizeAngle(a: number): number {
  const m = a % TAU;
  return m < 0 ? m + TAU : m;
}

function angularDistanceTurns(a: number, b: number): number {
  return Math.abs(fract((a - b) / TAU + 0.5) - 0.5);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x < edge0 ? 0 : 1;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function isAngleInRange(angle: number, start: number, end: number): boolean {
  const a = normalizeAngle(angle);
  const s = normalizeAngle(start);
  const e = normalizeAngle(end);
  if (s <= e) {
    return a >= s && a <= e;
  }
  return a >= s || a <= e;
}

function buildGlyphAtlas(
  items: readonly RingWordItem[],
  fontSize: number,
  fontFamily: string,
  dpr: number
): GlyphAtlas {
  const uniqueChars: string[] = [];
  const map = new Map<string, number>();

  for (const item of items) {
    for (const ch of item.label) {
      if (!map.has(ch)) {
        map.set(ch, uniqueChars.length);
        uniqueChars.push(ch);
      }
    }
  }

  const dotIdx = uniqueChars.length;
  const cols = uniqueChars.length + 1;
  const rows = 4; // 0: muted ink, 1: soft violet, 2: royal violet, 3: white bold (hovered)
  const cellCss = Math.ceil(fontSize * 1.65);
  const cellPx = Math.ceil(cellCss * dpr);

  const canvas = document.createElement('canvas');
  canvas.width = cols * cellPx;
  canvas.height = rows * cellPx;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(dpr, dpr);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const rowStyles = [
      { font: `500 ${fontSize}px ${fontFamily}`, color: '#8A7FA0' }, // Muted Violet
      { font: `600 ${fontSize}px ${fontFamily}`, color: '#8B5CF6' }, // Soft Violet
      { font: `600 ${fontSize}px ${fontFamily}`, color: '#7C3AED' }, // Electric Royal Violet
      { font: `700 ${fontSize + 1}px ${fontFamily}`, color: '#FFFFFF' }, // Hovered White
    ];

    for (let row = 0; row < rows; row++) {
      const style = rowStyles[row];
      ctx.font = style.font;
      ctx.fillStyle = style.color;
      const yCenter = row * cellCss + cellCss * 0.5;

      for (let col = 0; col < uniqueChars.length; col++) {
        const xCenter = col * cellCss + cellCss * 0.5;
        ctx.fillText(uniqueChars[col], xCenter, yCenter);
      }

      // Separator dot in last column
      const dotX = dotIdx * cellCss + cellCss * 0.5;
      ctx.beginPath();
      ctx.arc(dotX, yCenter, 1.4, 0, TAU);
      ctx.fill();
    }
  }

  return {
    canvas,
    cellPx,
    cellCss,
    halfCss: cellCss * 0.5,
    dotIdx,
    map,
  };
}

export interface GlyphRingProps {
  /** Words to arrange around the concentric rings. */
  items?: readonly RingWordItem[];
  /** Base circular rotation speed multiplier (default 1 = smooth visible orbit). */
  speed?: number;
  /** Angular beam half-width in turns (0..0.5). */
  beam?: number;
  /** Radial band highlight width in rings. */
  band?: number;
  /** Pause animation loop when covered or off-stage (0% idle CPU/GPU). */
  active?: boolean;
  /** Incrementing trigger to pulse the ring colors smoothly twice. */
  breathTrigger?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function GlyphRing({
  items = STUDIO_RING_WORDS,
  speed = 1,
  beam = 0.2,
  band = 2.4,
  active = true,
  breathTrigger = 0,
  className,
  style,
}: GlyphRingProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef<boolean>(active);
  const wakeRenderRef = useRef<(() => void) | null>(null);
  const breathStartRef = useRef<number>(-1);

  useEffect(() => {
    activeRef.current = active;
    if (active) {
      wakeRenderRef.current?.();
    }
  }, [active]);

  useEffect(() => {
    if (breathTrigger > 0) {
      breathStartRef.current = performance.now();
      wakeRenderRef.current?.();
    }
  }, [breathTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    let reducedMotion = motionQuery.matches;
    let disposed = false;
    let frameId = 0;
    let isIntersecting = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let cx = 0.5;
    let cy = 0.5;
    let fontSize = 14;
    let pitch = 36;
    let rings: RingTrack[] = [];
    let atlas: GlyphAtlas | null = null;

    let rawX = -1e4;
    let rawY = -1e4;
    let pointerInside = false;
    let easedX = 0;
    let easedY = 0;
    let hold = 0;
    let downX = 0;
    let downY = 0;
    let hovered: HitResult | null = null;
    let ambientTime = 0;
    const prefetched = new Set<string>();
    let zoomState: {
      active: boolean;
      startTime: number;
      duration: number;
      href: string;
      navigated: boolean;
    } | null = null;

    const fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() ||
      '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

    const buildRings = (w: number, h: number) => {
      const prevAngles = rings.map((r) => r.angle);
      const shortSide = Math.min(w, h);
      fontSize = Math.max(12, Math.min(16, Math.round(shortSide * 0.018)));
      pitch = Math.round(fontSize * 2.5);

      atlas = buildGlyphAtlas(items, fontSize, fontFamily, dpr);

      const startRadius = Math.max(fontSize * 4.0, 56);
      // Extend past all four viewport corners with zero empty corner gaps
      const cornerRadius = Math.hypot(w * 0.5, h * 0.5) + pitch * 1.25;
      const ringCount = Math.max(8, Math.ceil((cornerRadius - startRadius) / pitch) + 1);

      const charStepPx = fontSize * 0.76;
      const minGapPx = fontSize * 2.2;

      const nextRings: RingTrack[] = [];
      for (let r = 0; r < ringCount; r++) {
        const radius = startRadius + r * pitch;
        const circumference = TAU * radius;
        const seed = hash1(r + 1);
        const heading = r % 2 === 0 ? 1 : -1;
        const radiusScale = Math.pow(startRadius / radius, 0.24);
        const baseSpeed = (0.14 + seed * 0.13) * heading * radiusScale * speed;

        const chosen: RingWordItem[] = [];
        let usedPx = 0;
        let idx = (r * 3) % items.length;
        let guard = 0;

        while (guard < 240) {
          const candidate = items[idx % items.length];
          const needed = candidate.label.length * charStepPx + minGapPx;
          if (chosen.length > 0 && usedPx + needed > circumference) {
            break;
          }
          chosen.push(candidate);
          usedPx += needed;
          idx++;
          guard++;
        }

        if (chosen.length === 0) continue;

        const wordsOnlyPx = chosen.reduce((acc, wItem) => acc + wItem.label.length * charStepPx, 0);
        const gapPx = Math.max(minGapPx * 0.75, (circumference - wordsOnlyPx) / chosen.length);

        const words: PlacedWord[] = [];
        let cursorPx = 0;

        for (const item of chosen) {
          const wordPx = item.label.length * charStepPx;
          const startAngle = cursorPx / radius;
          const endAngle = (cursorPx + wordPx) / radius;
          const midAngle = (startAngle + endAngle) * 0.5;

          const chars: PlacedChar[] = [];
          for (let c = 0; c < item.label.length; c++) {
            const charCenterPx = cursorPx + (c + 0.5) * charStepPx;
            chars.push({
              glyphIdx: atlas.map.get(item.label[c]) ?? 0,
              angle: charCenterPx / radius,
            });
          }

          const sepAngle = (cursorPx + wordPx + gapPx * 0.5) / radius;
          words.push({ item, startAngle, endAngle, midAngle, chars, sepAngle });
          cursorPx += wordPx + gapPx;
        }

        nextRings.push({
          radius,
          baseSpeed,
          angle: prevAngles[r] ?? seed * TAU,
          speedFactor: 1,
          words,
        });
      }

      rings = nextRings;
    };

    const hitTest = (x: number, y: number): HitResult | null => {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const pointerAngle = Math.atan2(dy, dx);

      let bestRing = -1;
      let bestRingDist = Infinity;
      for (let i = 0; i < rings.length; i++) {
        const d = Math.abs(dist - rings[i].radius);
        if (d <= pitch * 0.48 && d < bestRingDist) {
          bestRingDist = d;
          bestRing = i;
        }
      }

      if (bestRing === -1) return null;

      const ring = rings[bestRing];
      const localAngle = normalizeAngle(pointerAngle - ring.angle);
      const padAngle = (fontSize * 0.55) / ring.radius;

      for (let w = 0; w < ring.words.length; w++) {
        const word = ring.words[w];
        if (isAngleInRange(localAngle, word.startAngle - padAngle, word.endAngle + padAngle)) {
          return { ringIdx: bestRing, wordIdx: w, item: word.item };
        }
      }

      return null;
    };

    const resize = () => {
      if (disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;

      // Ignore minor vertical resizes (e.g. mobile browser address bar show/hide) to prevent INP spikes
      if (rings.length > 0 && w === width && Math.abs(h - height) < 100) {
        return;
      }

      width = w;
      height = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cx = width * 0.5;
      cy = height * 0.5;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      if (!pointerInside) {
        easedX = cx + Math.min(width, height) * 0.24;
        easedY = cy;
      }

      buildRings(width, height);
    };

    const toCanvasCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: ((clientX - rect.left) / rect.width) * width,
        y: ((clientY - rect.top) / rect.height) * height,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;
      rawX = pt.x;
      rawY = pt.y;
      if (!pointerInside) {
        easedX = rawX;
        easedY = rawY;
      }
      pointerInside = true;
      hovered = hitTest(rawX, rawY);
      canvas.style.cursor = hovered ? 'pointer' : 'default';
    };

    const onPointerDown = (e: PointerEvent) => {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;
      downX = pt.x;
      downY = pt.y;
      rawX = downX;
      rawY = downY;
      pointerInside = true;
      hovered = hitTest(rawX, rawY);
    };

    const onPointerLeave = () => {
      pointerInside = false;
      hovered = null;
      canvas.style.cursor = 'default';
    };

    const onClick = (e: MouseEvent) => {
      if (zoomState?.active) return;
      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;
      if (Math.hypot(pt.x - downX, pt.y - downY) > 10) return;

      const hit = hitTest(pt.x, pt.y);
      if (hit) {
        if (!prefetched.has(hit.item.href)) {
          prefetched.add(hit.item.href);
          router.prefetch(hit.item.href);
        }
        zoomState = {
          active: true,
          startTime: performance.now(),
          duration: reducedMotion ? 160 : 720,
          href: hit.item.href,
          navigated: false,
        };
        hovered = hit;
        canvas.style.cursor = 'default';
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointercancel', onPointerLeave);
    canvas.addEventListener('click', onClick);

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    });
    ro.observe(container);

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    motionQuery.addEventListener('change', onMotionChange);

    resize();

    let lastT = performance.now();
    const shouldRun = () =>
      !disposed && activeRef.current && isIntersecting && isTabVisible;

    const wakeRender = () => {
      if (frameId === 0 && shouldRun()) {
        lastT = performance.now();
        frameId = requestAnimationFrame(render);
      }
    };
    wakeRenderRef.current = wakeRender;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isIntersecting = entries[0]?.isIntersecting ?? true;
              if (isIntersecting) wakeRender();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) wakeRender();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const renderFrame = (dt: number, now: number) => {
      if (!atlas) return;
      const motionScale = reducedMotion ? 0.25 : 1;
      ambientTime += dt * motionScale;

      // Deep-center zoom-in progress when a word has been clicked
      let zoomScale = 1;
      let zoomAlpha = 1;
      let zoomSpinBoost = 1;
      if (zoomState?.active) {
        const t = Math.max(0, Math.min(1, (now - zoomState.startTime) / zoomState.duration));
        // Exponential dive straight into the center of the concentric rings
        zoomScale = Math.pow(1 + t * 2.1, 3.1);
        zoomAlpha = t < 0.52 ? 1 : 1 - smoothstep(0.52, 1, t);
        zoomSpinBoost = 1 + t * 2.4;
        if (t >= 0.86 && !zoomState.navigated) {
          zoomState.navigated = true;
          router.push(zoomState.href);
        }
      }

      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        const targetFactor =
          !zoomState?.active && hovered && hovered.ringIdx === i ? 0.08 : 1;
        ring.speedFactor += (targetFactor - ring.speedFactor) * (1 - Math.exp(-dt * 8));
        ring.angle = normalizeAngle(
          ring.angle + ring.baseSpeed * ring.speedFactor * motionScale * zoomSpinBoost * dt
        );
      }

      if (pointerInside && !zoomState?.active) {
        hovered = hitTest(rawX, rawY);
        canvas.style.cursor = hovered ? 'pointer' : 'default';
        if (hovered && !prefetched.has(hovered.item.href)) {
          prefetched.add(hovered.item.href);
          router.prefetch(hovered.item.href);
        }
      }

      if (pointerInside) {
        const follow = 1 - Math.exp(-dt * CURSOR_FOLLOW);
        easedX += (rawX - easedX) * follow;
        easedY += (rawY - easedY) * follow;
        hold += (1 - hold) * (1 - Math.exp(-dt * 5));
      } else {
        const orbitR = Math.min(width, height) * 0.26;
        const targetX = cx + Math.cos(ambientTime * 0.35) * orbitR;
        const targetY = cy + Math.sin(ambientTime * 0.35) * orbitR;
        const follow = 1 - Math.exp(-dt * 2.2);
        easedX += (targetX - easedX) * follow;
        easedY += (targetY - easedY) * follow;
        hold += (0.35 - hold) * (1 - Math.exp(-dt * 3));
      }

      const ptrDx = easedX - cx;
      const ptrDy = easedY - cy;
      const ptrDist = Math.hypot(ptrDx, ptrDy);
      const ptrAngle = Math.atan2(ptrDy, ptrDx);

      // Clear full canvas
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const spriteCanvas = atlas.canvas;
      const cellPx = atlas.cellPx;
      const cellCss = atlas.cellCss;
      const halfCss = atlas.halfCss;
      const dotSx = atlas.dotIdx * cellPx;
      const glyphScale = zoomState?.active ? Math.min(2.6, 1 + (zoomScale - 1) * 0.22) : 1;
      const drawCellCss = cellCss * glyphScale;
      const drawHalfCss = halfCss * glyphScale;
      const cullPad = drawCellCss;
      const maxX = width + cullPad;
      const maxY = height + cullPad;

      const BREATH_DURATION_MS = 900;
      const breathElapsed =
        breathStartRef.current >= 0 ? now - breathStartRef.current : -1;
      if (breathElapsed >= BREATH_DURATION_MS) {
        breathStartRef.current = -1;
      }

      let deferredHover: { ring: RingTrack; word: PlacedWord } | null = null;

      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        const radius = ring.radius * zoomScale;
        // Skip rings that have already zoomed completely past the viewport corners
        if (radius - drawCellCss > Math.hypot(cx, cy) + drawCellCss) continue;

        const ringAngle = ring.angle;
        const onRing =
          band > 0 ? 1 - smoothstep(0, band, Math.abs(ring.radius - ptrDist) / pitch) : 0;

        let ringBreath = 0;
        if (breathElapsed >= 0 && breathElapsed < BREATH_DURATION_MS) {
          const staggerMs = i * 24;
          const spanMs = Math.max(300, BREATH_DURATION_MS - rings.length * 24);
          const u = Math.max(0, Math.min(1, (breathElapsed - staggerMs) / spanMs));
          ringBreath = Math.pow(Math.sin(u * Math.PI * 2), 2);
        }

        for (let w = 0; w < ring.words.length; w++) {
          const word = ring.words[w];
          if (hovered !== null && hovered.ringIdx === i && hovered.wordIdx === w) {
            deferredHover = { ring, word };
            continue;
          }

          // Quick word-level viewport cull on outer rings
          const midTheta = ringAngle + word.midAngle;
          const midX = cx + Math.cos(midTheta) * radius;
          const midY = cy + Math.sin(midTheta) * radius;
          const wordHalfSpan = word.chars.length * fontSize * 0.45 * glyphScale + cullPad;
          if (
            midX < -wordHalfSpan ||
            midX > width + wordHalfSpan ||
            midY < -wordHalfSpan ||
            midY > height + wordHalfSpan
          ) {
            continue;
          }

          const toBeam = angularDistanceTurns(midTheta, ptrAngle);
          const beamVal = beam > 0 ? 1 - smoothstep(0, beam, toBeam) : 0;
          const near = Math.min(1, Math.max(beamVal, onRing)) * hold;
          const effectiveNear = Math.min(1, Math.max(near, ringBreath * 0.92));

          const row = effectiveNear > 0.58 ? 2 : effectiveNear > 0.24 ? 1 : 0;
          const sy = row * cellPx;
          ctx.globalAlpha = (0.28 + 0.56 * effectiveNear) * zoomAlpha;

          const chars = word.chars;
          for (let c = 0; c < chars.length; c++) {
            const ch = chars[c];
            const theta = ringAngle + ch.angle;
            const cosT = Math.cos(theta);
            const sinT = Math.sin(theta);
            const x = cx + cosT * radius;
            const y = cy + sinT * radius;

            if (x < -cullPad || x > maxX || y < -cullPad || y > maxY) continue;

            ctx.setTransform(
              -sinT * dpr,
              cosT * dpr,
              -cosT * dpr,
              -sinT * dpr,
              x * dpr,
              y * dpr
            );
            ctx.drawImage(
              spriteCanvas,
              ch.glyphIdx * cellPx,
              sy,
              cellPx,
              cellPx,
              -drawHalfCss,
              -drawHalfCss,
              drawCellCss,
              drawCellCss
            );
          }

          // Separator dot (blitted from atlas, zero path allocation)
          const sepTheta = ringAngle + word.sepAngle;
          const sx = cx + Math.cos(sepTheta) * radius;
          const syPos = cy + Math.sin(sepTheta) * radius;
          if (sx >= -cullPad && sx <= maxX && syPos >= -cullPad && syPos <= maxY) {
            ctx.globalAlpha = (0.22 + 0.24 * near) * zoomAlpha;
            ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, syPos * dpr);
            ctx.drawImage(
              spriteCanvas,
              dotSx,
              0,
              cellPx,
              cellPx,
              -drawHalfCss,
              -drawHalfCss,
              drawCellCss,
              drawCellCss
            );
          }
        }
      }

      // Draw hovered word on top with vivid curved Electric Royal Violet pill pop (zero shadowBlur lag)
      if (deferredHover) {
        const { ring, word } = deferredHover;
        const drawR = ring.radius * zoomScale;
        const padAngle = (fontSize * 0.58) / ring.radius;
        const arcStart = ring.angle + word.startAngle - padAngle;
        const arcEnd = ring.angle + word.endAngle + padAngle;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = zoomAlpha;
        ctx.lineCap = 'round';

        // Soft outer glow arc
        ctx.beginPath();
        ctx.arc(cx, cy, drawR, arcStart, arcEnd);
        ctx.lineWidth = fontSize * 2.55 * glyphScale;
        ctx.strokeStyle = HOVER_GLOW_RGBA;
        ctx.stroke();

        // Crisp Electric Royal Violet pill arc
        ctx.beginPath();
        ctx.arc(cx, cy, drawR, arcStart, arcEnd);
        ctx.lineWidth = fontSize * 1.85 * glyphScale;
        ctx.strokeStyle = HOVER_PILL_HEX;
        ctx.stroke();

        // Crisp Pure White bold characters from row 3 of atlas
        const hoverSy = 3 * cellPx;
        const chars = word.chars;
        for (let c = 0; c < chars.length; c++) {
          const ch = chars[c];
          const theta = ring.angle + ch.angle;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          const x = cx + cosT * drawR;
          const y = cy + sinT * drawR;

          ctx.setTransform(
            -sinT * dpr,
            cosT * dpr,
            -cosT * dpr,
            -sinT * dpr,
            x * dpr,
            y * dpr
          );
          ctx.drawImage(
            spriteCanvas,
            ch.glyphIdx * cellPx,
            hoverSy,
            cellPx,
            cellPx,
            -drawHalfCss,
            -drawHalfCss,
            drawCellCss,
            drawCellCss
          );
        }
      }

      ctx.globalAlpha = 1;
    };

    const render = () => {
      frameId = 0;
      if (!shouldRun() || !atlas) return;
      frameId = requestAnimationFrame(render);

      const now = performance.now();
      let dt = (now - lastT) / 1000;
      lastT = now;
      if (!isFinite(dt) || dt < 0) dt = 0;
      if (dt > 0.05) dt = 0.05;

      renderFrame(dt, now);
    };

    // Draw one crisp static frame on initial mount so the ring is visible with 0% idle rAF CPU
    if (!shouldRun()) {
      renderFrame(0, performance.now());
    }
    wakeRender();

    return () => {
      disposed = true;
      wakeRenderRef.current = null;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      if (frameId) cancelAnimationFrame(frameId);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerLeave);
      canvas.removeEventListener('click', onClick);
      motionQuery.removeEventListener('change', onMotionChange);
      ro.disconnect();
    };
  }, [items, speed, beam, band, router]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minWidth: 120,
        minHeight: 120,
        overflow: 'hidden',
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Concentric rotating rings of SoWeBuild offerings. Hover a word to highlight and click to open."
        style={{
          position: 'absolute',
          inset: 0,
          display: 'block',
          touchAction: 'manipulation',
        }}
      />

      {/* Screen-reader and keyboard accessible links matching the ring words */}
      <nav aria-label="SoWeBuild sections" className="sr-only">
        {items.map((item) => (
          <Link key={`${item.label}-${item.href}`} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

GlyphRing.displayName = 'Glyph Ring';

export default GlyphRing;
