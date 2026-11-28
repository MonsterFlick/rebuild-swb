# SoWeBuild - Brand System v2.0 & Assets Integration Spec

- **Status:** `CANONICAL_SOURCE`
- **Last Updated:** 2026-11-28
- **Brand Version:** `2.0.0` (Electric Royal Violet on Warm Alabaster)
- **Canonical Assets Repository:** `https://github.com/MonsterFlick/SoWeBuild-assets`
- **Pinned Verified Commit:** `e5f3bc2e917dac4ee19653d6bdfa338b02b499e6` (`main`)

---

## 1. Purpose

This document is the single source of truth linking `D:\om\single-swb` to the canonical **SoWeBuild Brand System v2.0** repository (`https://github.com/MonsterFlick/SoWeBuild-assets`). Any developer or AI agent implementing the SoWeBuild website must follow this file strictly for colors, fonts, logos, voice, icons, and deterministic asset synchronization.

---

## 2. Canonical Assets Repository & Sync Architecture

Cloudflare Workers builds must be **100% deterministic and offline-safe**. Never fetch logos, SVGs, or CSS tokens from GitHub at request runtime. Instead, maintain a vendored snapshot inside `src/brand/` and `public/brand/` updated via a single build-time sync script.

### 2.1 Repository Coordinates

| Key | Value |
| :--- | :--- |
| **GitHub Repository** | `https://github.com/MonsterFlick/SoWeBuild-assets` |
| **Git Clone URL** | `https://github.com/MonsterFlick/SoWeBuild-assets.git` |
| **Raw Base URL (`main`)** | `https://raw.githubusercontent.com/MonsterFlick/SoWeBuild-assets/main/` |
| **Pinned Raw Base URL** | `https://raw.githubusercontent.com/MonsterFlick/SoWeBuild-assets/e5f3bc2e917dac4ee19653d6bdfa338b02b499e6/` |
| **Master Brand Book** | `BRAND-GUIDELINES.md` (in repo root) |
| **Local Sibling Fallback** | `../swb-system/SoWeBuild-assets` (optional local dev override via `SWB_ASSETS_LOCAL_DIR`) |

### 2.2 Asset Manifest (Source -> Site Destination)

| Source Path in `SoWeBuild-assets` | Destination in `single-swb` | Usage |
| :--- | :--- | :--- |
| `tokens/brand.tokens.css` | `src/brand/brand.tokens.css` | Canonical CSS variables imported by `src/app/globals.css` |
| `tokens/brand.tokens.json` | `src/brand/brand.tokens.json` | Structured tokens for OG image generation & tooling |
| `tokens/motion.tokens.ts` | `src/brand/motion.tokens.ts` | Canonical Lenis, GSAP, and Motion spring physics |
| `logos/sowebuild-logo-light.svg` | `public/brand/logos/sowebuild-logo-light.svg` | Primary horizontal outlined lockup on light Alabaster header |
| `logos/sowebuild-logo-dark.svg` | `public/brand/logos/sowebuild-logo-dark.svg` | Horizontal outlined lockup on Deep Aubergine footer/dark bands |
| `logos/sowebuild-symbol.svg` | `public/brand/logos/sowebuild-symbol.svg` | Elevated Precision Emblem (`64x64`) for light CTAs & badges |
| `logos/sowebuild-symbol-dark.svg` | `public/brand/logos/sowebuild-symbol-dark.svg` | Luminous emblem for dark Aubergine surfaces |
| `logos/sowebuild-symbol-badge.svg` | `public/brand/logos/sowebuild-symbol-badge.svg` | Self-contained app icon squircle badge (`128x128`) |
| `logos/sowebuild-icon.svg` | `public/brand/logos/sowebuild-icon.svg` | Scalable SVG browser favicon |
| `logos/sowebuild-icon.png` | `public/brand/logos/sowebuild-icon.png` | 512x512 PWA / manifest icon |
| `logos/sowebuild-favicon.ico` | `public/favicon.ico` | Multi-resolution ICO (`16/32/48px`) |
| `avatars/sowebuild-apple-icon.png` | `public/apple-touch-icon.png` | 180x180 Apple touch icon |
| `banners/sowebuild-og-image.png` | `public/brand/og-default.png` | Default `1200x630` Open Graph card fallback |

### 2.3 Sync Script Blueprint (`scripts/sync-brand-assets.mjs`)

Register `"sync:brand": "node scripts/sync-brand-assets.mjs"` in `package.json`:

```js
// scripts/sync-brand-assets.mjs
import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_REF = process.env.SWB_ASSETS_REF || 'e5f3bc2e917dac4ee19653d6bdfa338b02b499e6';
const LOCAL_DIR = process.env.SWB_ASSETS_LOCAL_DIR; // e.g. ../swb-system/SoWeBuild-assets
const RAW_BASE = `https://raw.githubusercontent.com/MonsterFlick/SoWeBuild-assets/${DEFAULT_REF}`;

const ASSET_MAP = [
  ['tokens/brand.tokens.css', 'src/brand/brand.tokens.css'],
  ['tokens/brand.tokens.json', 'src/brand/brand.tokens.json'],
  ['tokens/motion.tokens.ts', 'src/brand/motion.tokens.ts'],
  ['logos/sowebuild-logo-light.svg', 'public/brand/logos/sowebuild-logo-light.svg'],
  ['logos/sowebuild-logo-dark.svg', 'public/brand/logos/sowebuild-logo-dark.svg'],
  ['logos/sowebuild-symbol.svg', 'public/brand/logos/sowebuild-symbol.svg'],
  ['logos/sowebuild-symbol-dark.svg', 'public/brand/logos/sowebuild-symbol-dark.svg'],
  ['logos/sowebuild-symbol-badge.svg', 'public/brand/logos/sowebuild-symbol-badge.svg'],
  ['logos/sowebuild-icon.svg', 'public/brand/logos/sowebuild-icon.svg'],
  ['logos/sowebuild-icon.png', 'public/brand/logos/sowebuild-icon.png'],
  ['logos/sowebuild-favicon.ico', 'public/favicon.ico'],
  ['avatars/sowebuild-apple-icon.png', 'public/apple-touch-icon.png'],
  ['banners/sowebuild-og-image.png', 'public/brand/og-default.png'],
];

async function sync() {
  for (const [srcRel, destRel] of ASSET_MAP) {
    const destAbs = path.resolve(process.cwd(), destRel);
    await fs.mkdir(path.dirname(destAbs), { recursive: true });
    let data;
    if (LOCAL_DIR) {
      data = await fs.readFile(path.resolve(LOCAL_DIR, srcRel));
    } else {
      const res = await fetch(`${RAW_BASE}/${srcRel}`);
      if (!res.ok) throw new Error(`Failed to fetch ${srcRel}: HTTP ${res.status}`);
      data = Buffer.from(await res.arrayBuffer());
    }
    await fs.writeFile(destAbs, data);
    console.log(`[SYNC] ${srcRel} -> ${destRel}`);
  }
}

sync().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

---

## 3. Color System: Electric Royal Violet on Warm Alabaster

**Strict Surface Rule:** The site is **Light-First Editorial** with deliberate, art-directed **Deep Aubergine Ink (`#140E24`)** contrast bands (showcase proof band, code blocks, footer). **Do not add a Dark/Light mode toggle.** Never use pure black anywhere on the site.

### 3.1 Core Surface, Ink & Border Tokens

| Token | CSS Variable | Hex | OKLCH | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Warm Alabaster** | `--swb-alabaster` | `#FAF8F5` | `oklch(0.980 0.007 80)` | Primary page canvas across all routes |
| **Warm Paper** | `--swb-paper` | `#F4F1EA` | `oklch(0.958 0.011 82)` | Alternating editorial bands & secondary surfaces |
| **Pure Surface** | `--swb-white` | `#FFFFFF` | `oklch(1.000 0 0)` | Elevated showcase frames, cards, modals, inputs |
| **Soft Lilac** | `--swb-lilac` | `#F3EEFF` | `oklch(0.955 0.028 295)` | Eyebrow pills, icon wells, callout tints, subtle fills |
| **Lilac Hover** | `--swb-lilac-hover` | `#E9DFFF` | `oklch(0.922 0.052 294)` | Active pill / chip hover surface |
| **Deep Aubergine Ink** | `--swb-ink` | `#140E24` | `oklch(0.168 0.044 295)` | Headings, primary buttons, dark contrast bands & footer |
| **Ink Elevated** | `--swb-ink-elevated` | `#1F1736` | `oklch(0.220 0.055 294)` | Cards on dark bands & syntax-highlighted code blocks |
| **Charcoal Violet** | `--swb-charcoal` | `#554B66` | `oklch(0.435 0.036 296)` | Primary body copy (WCAG AAA on Alabaster) |
| **Muted Violet** | `--swb-muted` | `#8A7FA0` | `oklch(0.610 0.040 296)` | Captions, metadata, timestamps, placeholders |
| **Hairline Violet** | `--swb-hairline` | `#E6DDF5` | `oklch(0.905 0.030 298)` | Card borders, rules, sticky header bottom hairline |
| **Subtle Divider** | `--swb-hairline-light` | `#F0EAF9` | `oklch(0.942 0.018 298)` | Inner table separators & subtle micro-dividers |
| **Dark Hairline** | `--swb-hairline-dark` | `#2F244D` | `oklch(0.290 0.072 294)` | Card & structural borders on `#140E24` bands |

### 3.2 Electric Royal Violet Ramp

| Step | CSS Variable | Hex | Role |
| :--- | :--- | :--- | :--- |
| `50` | `--swb-purple-50` | `#F8F5FF` | Subtle tinted card wash |
| `100` | `--swb-purple-100` | `#F3EEFF` | Eyebrow pills, icon containers |
| `200` | `--swb-purple-200` | `#E4D7FE` | Highlighted borders, focus rings |
| `300` | `--swb-purple-300` | `#CEB5FD` | Syntax highlights & subtle dark-band accents |
| `400` | `--swb-purple-400` | `#A78BFA` | Italic serif accents & links on `#140E24` dark surfaces |
| `500` | `--swb-purple-500` | `#8B5CF6` | Interactive glow midpoints |
| **`600`** | `--swb-royal-violet` | **`#7C3AED`** | **Signature accent, italic serif headlines on light, logo period, cursor** |
| **`700`** | `--swb-deep-violet` | **`#6D28D9`** | **Primary accessible violet CTA fill & small violet text on light (WCAG AA+)** |
| `800` | `--swb-purple-800` | `#5B21B6` | Violet button hover state |
| `900` | `--swb-purple-900` | `#4C1D95` | High-contrast violet callout titles |
| `950` | `--swb-deep-plum` | `#2E1065` | Shadow grounding & plum accent |
| `flare` | `--swb-electric-flare` | `#9333EA` | Top-right ambient radial aura highlight |

### 3.3 Semantic Utility Tokens

| State / Channel | Foreground | Background | Border | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **WhatsApp** | `#059669` | `#ECFDF5` | `#A7F3D0` | Direct WhatsApp links & badges |
| **Live / Free** | `#10B981` | `#DCFCE7` | `#86EFAC` | "Available for new projects" pulse dot, Free price badge |
| **Warning** | `#D97706` | `#FFFBEB` | `#FDE68A` | Pending order state, contrast warnings in QR tool |
| **Danger** | `#DC2626` | `#FEF2F2` | `#FECACA` | Form validation errors, failed orders |

### 3.4 Contrast Safety Rules
- Never place `#7C3AED` text directly on `#140E24` dark surfaces. Always use `#A78BFA` (`--swb-purple-400`) or `#FAF8F5` on dark bands.
- Mark every Deep Aubergine dark section with `data-surface="dark"` so the custom precision cursor automatically inverts to Warm Alabaster + Soft Violet.

---

## 4. Typography System & Tailwind v4 Bridge

SoWeBuild uses a three-family Google Fonts lockup loaded via `next/font/google` with `display: 'swap'`:

| Family | Role | Weights / Styles | CSS Variable |
| :--- | :--- | :--- | :--- |
| **Plus Jakarta Sans** | Display, Headings, UI, Body Copy | `400`, `500`, `600`, `700`, `800` | `--font-sans` |
| **Instrument Serif** | Editorial Payoff Line, Pull-Quotes | `400 Italic` ONLY | `--font-serif` |
| **JetBrains Mono** | Eyebrows, Metrics, Prices, Code, Cursor Labels | `400`, `500`, `600`, `700` | `--font-mono` |

### 4.1 The Signature 2-Line Split Headline Rule
Every hero and major section opener uses the two-line contrast lockup:
- **Line 1:** `Plus Jakarta Sans ExtraBold (800)`, Deep Aubergine Ink (`#140E24`), tight tracking (`-0.04em`), line-height `1.02`.
- **Line 2:** `Instrument Serif Italic (400)`, Electric Royal Violet (`#7C3AED` on light, `#A78BFA` on dark), optically `~1.08x` larger than Line 1, line-height `1.00`.
- **Strict Serif Rules:** Never set Instrument Serif in all-caps, bold, upright, or multi-sentence body paragraphs.

### 4.2 Web Responsive Type Scale

| Role | Family | Size | Line Height | Weight | Tracking |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Hero Display (Line 1)** | Plus Jakarta Sans | `clamp(2.5rem, 5.2vw, 4.5rem)` | `1.02` | `800` | `-0.04em` |
| **Hero Editorial (Line 2)** | Instrument Serif Italic | `clamp(2.75rem, 5.6vw, 4.85rem)` | `1.00` | `400i` | `-0.02em` |
| **Section H1 / H2** | Plus Jakarta Sans | `clamp(2rem, 3.6vw, 3.25rem)` | `1.10` | `800` | `-0.035em` |
| **Subsection H3** | Plus Jakarta Sans | `clamp(1.25rem, 1.6vw, 1.5rem)` | `1.30` | `700` | `-0.02em` |
| **Body Lead** | Plus Jakarta Sans | `1.125rem` (`18px`) | `1.65` | `400` | `0` |
| **Body Base** | Plus Jakarta Sans | `1rem` (`16px`) | `1.60` | `400` | `0` |
| **Eyebrow Pill** | JetBrains Mono | `0.6875rem` (`11px`) | `1.00` | `700` | `+0.12em` Uppercase |
| **Mono Meta / Price** | JetBrains Mono | `0.75rem` (`12px`) | `1.40` | `600` | `+0.04em` |

### 4.3 Tailwind CSS v4 Bridge (`src/app/globals.css`)

```css
@import "tailwindcss";
@import "../brand/brand.tokens.css";

@theme inline {
  --color-alabaster: var(--swb-alabaster);
  --color-paper: var(--swb-paper);
  --color-pure: var(--swb-white);
  --color-lilac: var(--swb-lilac);
  --color-lilac-hover: var(--swb-lilac-hover);
  --color-ink: var(--swb-ink);
  --color-ink-elevated: var(--swb-ink-elevated);
  --color-charcoal: var(--swb-charcoal);
  --color-muted: var(--swb-muted);
  --color-hairline: var(--swb-hairline);
  --color-hairline-light: var(--swb-hairline-light);
  --color-hairline-dark: var(--swb-hairline-dark);
  --color-brand: var(--swb-royal-violet);
  --color-brand-deep: var(--swb-deep-violet);
  --color-brand-soft: var(--swb-purple-400);
  --color-brand-flare: var(--swb-electric-flare);

  --font-sans: var(--font-sans);
  --font-serif: var(--font-serif);
  --font-mono: var(--font-mono);
}
```

---

## 5. Logo, Icon & Voice Standards

### 5.1 Outlined Vector Logos
- Always render the vendored outlined SVGs from `public/brand/logos/` (`sowebuild-logo-light.svg` on Alabaster/White, `sowebuild-logo-dark.svg` on `#140E24`). Zero live `<text>` nodes exist in these SVGs.
- Maintain clear space equal to at least `0.5x` the emblem height around all four sides. Minimum horizontal width: `120px`.

### 5.2 Icon Standard: Animate UI Icons ONLY
- **Animate UI (`https://animate-ui.com`) is used strictly for animated icons** (`Hugeicons` primary, `Lucide` fallback) installed individually into `src/components/icons/` via the shadcn registry (`@animate-ui/icons-hugeicons-*` and `@animate-ui/icons-lucide-*`).
- Standardized stroke: `strokeWidth={1.75}`, rounded caps/joins, animated strictly on parent hover (`animateOnHover`), never looping endlessly while idle.
- Feature icon wells: `40x40` rounded (`rounded-[10px]`), Soft Lilac fill (`#F3EEFF`), `1px solid #E6DDF5`, Royal Violet `#6D28D9` icon stroke.
- **Zero pictorial Unicode emojis** anywhere in UI, buttons, badges, blog templates, or product metadata.

### 5.3 Canonical Brand Data & Editorial Voice

| Field | Canonical Value |
| :--- | :--- |
| **Brand Name** | `SoWeBuild` (CamelCase, strictly one word in prose) |
| **Wordmark** | `SoWeBuild.` (signature Royal Violet period) |
| **Tagline** | `Engineered from zero to production.` |
| **Founder** | Om Thakur (`https://omthakur.in`) |
| **Website** | `https://sowebuild.in` |
| **Email** | `sowebuild.in@gmail.com` |
| **Calling Line** | `+91 77568 98550` (`tel:+917756898550`) |
| **WhatsApp Line** | `+91 75886 66776` (`https://wa.me/917588666776`) |
| **Instagram** | `@sowebuild.in` |
| **LinkedIn** | `linkedin.com/company/sowebuild-in` |
| **Location** | Mumbai, Maharashtra, India (Global remote delivery) |

- **Direct & Low-Text:** Write crisp, concrete engineering copy. Never use agency buzzwords or filler paragraphs.
- **Punctuation Rule:** Avoid em dashes and en dashes in body copy; use commas, colons, middots (`·`), standard hyphens (`-`), or full stops.
