# SoWeBuild - Motion, Bespoke UI & 60fps Performance Spec

- **Status:** `CANONICAL_SOURCE`
- **Last Updated:** 2026-11-28
- **Visual & Pacing Reference:** Apple hardware launch pages + clean low-text landing cadence of `https://animate-ui.com`
- **Motion Physics Source:** `src/brand/motion.tokens.ts` (synced from `SoWeBuild-assets/tokens/motion.tokens.ts`)

---

## 1. Philosophy: Apple-Grade Restraint, Tactile Feel, Locked 60fps

Every page on **SoWeBuild** must feel physical, instantaneous, and calm:
- **Visuals replace prose:** Show live interactive product frames, high-craft UI surfaces, and crisp metrics instead of multi-paragraph explanations.
- **Zero template fatigue:** Hand-craft all visible studio components directly on Brand System v2.0 tokens (`#FAF8F5`, `#140E24`, `#7C3AED`) instead of importing a heavy pre-styled component library.
- **Locked 60fps everywhere:** Every animation runs strictly on GPU-composited properties (`transform`, `opacity`, `clip-path`). No heavy WebGL/Three.js scenes, no scroll jank, no layout thrashing.

> **Animate UI Boundary Rule:** Reference `animate-ui.com` purely as inspiration for uncluttered, interactive, low-text landing design, and use **Animate UI strictly for animated icons (`Hugeicons` + `Lucide`)**. Do **not** install third-party animation UI kits for buttons, cards, cursors, or layout blocks; build those cleanly in-house as specified below.

---

## 2. UI Component Architecture (Bespoke Studio UI + Thin Headless Base UI)

### 2.1 Hand-Crafted Studio Primitives (`src/components/studio/`)
Build all visible surfaces directly in TypeScript + Tailwind CSS v4 + `src/brand/brand.tokens.css`:
- `StudioButton.tsx` & `MagneticButton.tsx` - Ink Pill (`#140E24` -> hover `#6D28D9` with `--shadow-violet-glow`), Violet Accent Pill, and Pure White Hairline Outline Pill.
- `SplitHeadline.tsx` - Enforces the 2-line split lockup (`Plus Jakarta Sans 800` + `Instrument Serif 400 Italic`) with optional masked GPU clip/translate reveal.
- `EyebrowPill.tsx` - Soft Lilac (`#F3EEFF`), `1px solid #E6DDF5`, `JetBrains Mono 11px 700 uppercase`, optional live Emerald pulse dot or `14px` Animate UI icon.
- `ShowcaseFrame.tsx` - Elevated Pure White (`#FFFFFF`) browser/device showcase wrapper (`1px solid #E6DDF5`, `rounded-[24px]`, `--shadow-card`) with locked aspect ratio (`16:10` / `4:3`).
- `BentoCard.tsx` - Tactile editorial card with subtle border shift (`rgba(124, 58, 237, 0.45)`) on hover and zero heavy multi-layer box-shadow animations.
- `SegmentedTabs.tsx` - Shared-element spring pill tabs (`motion/react` `layoutId`) built on headless `@base-ui/react` Tabs for `/work`, `/store`, `/tools`, and `/blogs` filters.
- `MetricOdometer.tsx` - Smooth rolling numeric counter triggered once via IntersectionObserver for the Deep Aubergine proof band.
- `StudioInput.tsx` & `ChoiceChips.tsx` - Minimal tactile form controls and selectable option pills for `/inquiry` and `/tools` (`data-cursor="native"` on text inputs).

### 2.2 Thin Zero-Style Headless Primitives (`@base-ui/react`)
Install `@base-ui/react` strictly for accessible interactive overlays and keyboard-complex widgets (zero pre-baked CSS, tiny tree-shaken footprint):
- `Dialog` -> Cart Drawer (slide-over right sheet), Mobile Navigation Sheet, Quick Preview Modal.
- `Tabs` -> Filter bars & interactive hero/tool mode switches (full arrow-key navigation + ARIA).
- `Accordion` -> Collapsible FAQs below `/tools/[slug]` and expandable product changelogs on `/store/[slug]`.
- `Tooltip` -> Subtle desktop tooltips for icon buttons (e.g., Copy Code, Copy SHA-256).

> **Lenis + Drawer Lock Rule:** Whenever any `@base-ui/react` modal or slide-over drawer opens, call `lenis.stop()` on mount and `lenis.start()` on close so background scroll never bleeds through.

### 2.3 Icon Layer (`src/components/icons/`)
- Use **Animate UI Icons** ONLY: primary **Hugeicons** (`npx shadcn@latest add @animate-ui/icons-hugeicons-*`), fallback **Lucide** (`npx shadcn@latest add @animate-ui/icons-lucide-*`).
- Standardized geometry: `size` in `{14, 16, 20, 24, 32}`, `strokeWidth={1.75}`, triggered exclusively via `animateOnHover` bound to the parent button/card group.

---

## 3. Hybrid Precision Three-Engine Motion Stack

Each engine owns one clearly bounded domain so animation frames never collide:

| Engine | Responsibility | Strict Prohibition |
| :--- | :--- | :--- |
| **Lenis (`lenis`)** | Inertial desktop wheel/trackpad smoothing (`duration: 1.15`, `smoothTouch: false`, `autoRaf: false`). | Never run its own `requestAnimationFrame` loop; never hijack mobile touch scrolling. |
| **GSAP + ScrollTrigger (`gsap`, `@gsap/react`)** | 1. Bespoke Precision Cursor (`quickTo()` tip dot/pill + single-pass `O(N)` fluid violet ribbon canvas synced to `gsap.ticker` with auto-sleep).<br>2. Scroll-scrubbed showcase stage elevation/scale & staggered gallery entrances.<br>3. `useGSAP()` + `gsap.matchMedia()` cleanup. | Never use for React modal mount/unmount transitions or React state-driven tab pills. |
| **Motion (`motion/react`)** | Wrapped in `<LazyMotion features={domAnimation} strict>`. Powers Base UI drawer/modal springs, `layoutId` segmented tab pills, magnetic button micro-springs, `200ms` route fade/lift, and Animate UI icons. | Never attach scroll-scrubbed timelines alongside GSAP ScrollTrigger on the same DOM node. |

### 3.1 Canonical SmoothScrollProvider (`src/components/motion/SmoothScrollProvider.tsx`)

```tsx
'use client';

import { useEffect, createContext, useContext, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LENIS_CONFIG, REDUCED_MOTION_QUERY } from '@/brand/motion.tokens';

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<React.MutableRefObject<Lenis | null>>({ current: null });
export const useLenis = () => useContext(LenisContext);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return; // Keep native momentum on touch devices

    const lenis = new Lenis(LENIS_CONFIG);
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}
```

---

## 4. Bespoke Fluid Ribbon & Context-Aware Precision Cursor (`PrecisionCursor.tsx`)

Deliver an unforgettable, tactile studio pointer combining a **liquid spring-physics ribbon trail** with a **context-aware precision dot and action pill** in `src/components/motion/PrecisionCursor.tsx`, engineered cleanly from scratch so it holds locked `60fps`/`120fps` with `0%` CPU/GPU cost when idle.

### 4.1 Two-Layer Architecture
1. **Layer A - Fluid Ink Ribbon Canvas (`fixed inset-0 pointer-events-none z-[9990]`):**
   - Renders a sleek, tapered calligraphic spring-damper ribbon trailing behind the pointer (`18-22` nodes, max head width `8px` tapering smoothly to `0px` at the tail).
2. **Layer B - Precision Tip Dot & Floating Action Pill (`z-[9991]`):**
   - Crisp `6px` core tip dot + floating contextual pill badge positioned via `gsap.quickTo(el, 'x' | 'y')` on GPU `translate3d` (zero React state updates per `pointermove`).

### 4.2 Six Mandatory Performance Optimizations (Zero Lag Guarantee)
Never copy naive tutorial canvas trails that stroke inside loops or run infinite RAF loops. Enforce every optimization below:
1. **Single-Pass `O(N)` Tapered Ribbon Polygon (`1` `fill()` Call Per Frame):** Compute left/right perpendicular normals along the quadratic spline and emit a single closed tapered polygon filled once per frame (`~0.15ms`). Never call `ctx.stroke()` repeatedly on an un-reset path inside a loop (`O(N^2)` draw explosion).
2. **Zero-Idle-Cost Auto-Sleep:** Track ribbon kinetic energy (head velocity + total node spread). Once settled (`< 0.15px` delta for `~160ms`), clear the canvas and **detach from `gsap.ticker` completely (`0%` CPU/GPU while reading or scrolling)**. Wake instantly on the next `pointermove`. Also pause on `document.hidden` (`visibilitychange`).
3. **Delta-Time (`dt`) Normalized Spring Physics:** Normalize spring-damper integration (`dtFactor = Math.min(dt, 0.033) * 60`) so ribbon elasticity feels identical on 60Hz laptops, 120Hz ProMotion screens, and 144Hz monitors.
4. **Zero-GC Typed Arrays:** Pre-allocate flat `Float32Array(N)` buffers (`px`, `py`, `vx`, `vy`) once on mount - zero per-frame object creation or garbage-collection stutters.
5. **Viewport Coordinates + Capped Retina DPR:** Always read `e.clientX` / `e.clientY` (never `pageX`/`pageY`, which desync during Lenis scrolling). Cap canvas backing resolution at `dpr = Math.min(window.devicePixelRatio || 1, 1.5)` with debounced resize.
6. **Strict Device & Reduced-Motion Guard:** Render `null` unless **both** `(hover: hover) and (pointer: fine)` AND `(prefers-reduced-motion: no-preference)` match. Zero canvas elements, zero listeners on touch devices, and zero fake auto-moving intro scribble before user movement.

### 4.3 Brand System v2.0 Ribbon Colors & Context States (Event Delegation on `pointerover`)

| Target / Attribute | Ribbon & Pointer Visual Behavior | Purpose |
| :--- | :--- | :--- |
| **Default (Warm Alabaster / Paper)** | Tapered translucent **Electric Royal Violet** ribbon (`rgba(124, 58, 237, 0.55)` at tip -> `rgba(147, 51, 234, 0.22)` mid -> `0` alpha at tail, max `8px` width) + `6px` `#7C3AED` tip dot. | Expressive liquid studio signature that keeps underlying copy 100% legible. Zero black ink. |
| **`[data-surface="dark"]` (Deep Aubergine)** | Ribbon smoothly shifts to luminous **Soft Violet -> Alabaster** (`rgba(167, 139, 250, 0.72)` -> `rgba(250, 248, 245, 0)`) + `#FAF8F5` tip dot. | Velvet-light contrast across the dark proof band and footer. |
| **Interactive (`a`, `button`, `[data-cursor="interactive"]`)** | Ribbon tapers tighter (`0.65x` width) while tip dot snaps cleanly alongside `MagneticButton`. | Crisp focus on clickable actions. |
| **Labeled Frame (`[data-cursor-label="View Case" \| "Explore" \| "Launch" \| "Inspect" \| "Read"]`)** | Ribbon softly recedes (`opacity: 0.25`) while Layer B expands smoothly into a compact Deep Aubergine (`#140E24`) / Royal Violet (`#7C3AED`) pill (`JetBrains Mono 11px 700 uppercase`) with a crisp arrow. | Replaces redundant card buttons while preserving the fluid trail feel. |
| **Native Yield (`input`, `textarea`, `select`, `pre`, `code`, `[data-cursor="native"]`)** | Both ribbon canvas and tip dot fade cleanly to `opacity: 0` (`150ms`) and immediately yield to the native OS I-beam/pointer. | Zero obstruction when filling `/inquiry`, searching, or copying code. |

---

## 5. Entry Choreography & Route Transitions

- **Zero Blocking Preloader:** Never block first paint with a splash screen or fake loading bar. First paint is immediate (`LCP < 1.5s` desktop).
- **Hero Entrance (`0.75s` total):**
  - Eyebrow pill: `opacity: 0 -> 1`, `y: 10 -> 0` (`0.4s`, `expo.out`).
  - 2-Line Split Headline: Masked line reveal (`yPercent: 105 -> 0`, `0.65s`, `expo.out`, `stagger: 0.08`).
  - Descriptor + Dual Magnetic CTAs: `opacity: 0 -> 1`, `y: 14 -> 0` (`0.5s`, `power3.out`, offset `+0.18s`).
  - Interactive Showcase Stage: `opacity: 0 -> 1`, `scale: 0.97 -> 1`, `y: 22 -> 0` (`0.75s`, `expo.out`, offset `+0.22s`).
- **Route Transitions (`src/app/template.tsx`):**
  - Lightweight `200ms` GPU entrance (`initial={{ opacity: 0, y: 8 }}` -> `animate={{ opacity: 1, y: 0 }}`, `ease: [0.22, 1, 0.36, 1]`).
  - Automatically resets Lenis scroll position (`lenis.scrollTo(0, { immediate: true })`) on non-hash route changes.

---

## 6. Hard Locked-60fps Performance & Anti-Lag Guardrails

### 6.1 Strictly Allowed vs. Forbidden CSS Animation Properties
- **ALLOWED (GPU Compositor Only):** `transform` (`translate3d`, `scale`, `rotate`), `opacity`, `clip-path`.
- **FORBIDDEN During Scroll / Hover / Cursor Loops:** `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `border-width`, large-area `filter: blur(...)`, or transitioning giant multi-stop `box-shadow` spreads.
- **Backdrop Filter Cap:** Allow `backdrop-filter: blur(12px)` **only** on the compact sticky header and small floating pills. Never place `backdrop-blur` on large cards inside scrolling grids.
- **Zero Heavy 3D / Background Canvas Bloat:** Zero Three.js, zero Spline embeds, and zero continuous ambient background `<canvas>` particle loops. Ambient Warm Alabaster violet glows are pure static CSS `radial-gradient` layers. The **only** permitted viewport 2D canvas is the single-pass `O(N)` auto-sleeping `PrecisionCursor` ribbon (`dpr <= 1.5`, `0%` idle CPU/GPU).
- **Off-Screen Pausing:** Any micro-animation inside the Hero live workspace preview or Ecosystem Bento tiles must pause automatically when scrolled out of view (`IntersectionObserver`).
- **`will-change` Discipline:** Apply `will-change: transform` strictly on the custom cursor elements and actively scrubbed ScrollTrigger hero frame — never globally across grids.

### 6.2 Quantitative Performance Budgets

| Metric | Target Budget | Measurement Tool |
| :--- | :--- | :--- |
| **Desktop LCP** | `< 1.5s` | Lighthouse / Chrome DevTools Performance |
| **Mobile 4G LCP** | `< 2.4s` | Lighthouse Mobile Throttled |
| **Cumulative Layout Shift (CLS)** | `< 0.05` | Core Web Vitals / DevTools |
| **Interaction to Next Paint (INP)** | `< 100ms` | Chrome DevTools Interaction Profiling |
| **Scroll & Cursor Frame Budget** | `<= 16.6ms` (`60fps`, 0 dropped frames on rapid scroll) | Chrome DevTools Performance Trace |
| **Main-Thread Long Tasks** | `0` tasks `> 50ms` during interaction | Chrome DevTools |
| **Initial JS Payload (`/`)** | `< 150 KB` gzipped | Next.js build bundle analyzer |

---

## 7. Apple-Style Low-Text Editorial Density Budgets

To guarantee the site feels spacious, calm, and unmistakable like an Apple launch page combined with `animate-ui.com`'s minimal clarity, enforce these hard copy limits across all non-article pages (`/`, `/work`, `/store`, `/tools`, `/inquiry`):

| UI Slot | Hard Copy Limit | Visual Rule |
| :--- | :--- | :--- |
| **Hero 2-Line Split Headline** | `6 to 8 words` total | Short punchy Line 1 + italic violet Line 2 |
| **Hero Supporting Line** | `<= 14 words` (1 sentence max) | Never stack 2-3 paragraph lines in the hero |
| **Section Heading** | `4 to 7 words` | Optional kicker `<= 12 words` |
| **Work / Store / Tool Grid Card** | Title `<= 5 words`, caption `<= 12 words`, max `2` metadata pills | Visual preview dominates (`>= 65%` of card height); zero multi-sentence copy |
| **Proof Metric Tile** | 1 number (`Sliding` odometer) + `2 to 4 words` label | Let big typography carry the authority |
| **Vertical Band Rhythm** | `96px` to `144px` (`py-24 lg:py-36`) desktop; `64px` mobile | Generous Warm Alabaster / Warm Paper negative space |
| **Card Spacing** | `24px` (`gap-6`) to `32px` (`gap-8`) | Never crowd cards or stack competing CTA buttons |
