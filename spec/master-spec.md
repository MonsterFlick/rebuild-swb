# SoWeBuild - Master Specification

- **Status:** `APPROVED_FOR_PHASE_1`
- **Last Updated:** 2026-11-28
- **Owner:** Solo Developer (SoWeBuild - Om Thakur)
- **Workspace Root:** `d:\om\single-swb`
- **Design System:** **SoWeBuild Brand System v2.0** (Electric Royal Violet on Warm Alabaster)

---

## 0. Canonical Reference Specs & External Sources

Every Phase 1 module inherits from these two mandatory top-level specifications:

| Document / Repo | Role |
| :--- | :--- |
| [brand-assets.md](./brand-assets.md) | Canonical `SoWeBuild-assets` GitHub URL, deterministic asset sync script, Brand System v2.0 colors, 3-font typography, outlined logos, voice rules. |
| [motion-and-performance.md](./motion-and-performance.md) | Bespoke Studio UI + `@base-ui/react` overlays, Animate UI Icons boundary, optimized fluid violet ribbon trail + GSAP `quickTo()` cursor, Lenis + GSAP + Motion stack, locked 60fps & low-text caps. |
| `https://github.com/MonsterFlick/SoWeBuild-assets` | Canonical Brand Assets repository (pinned commit `e5f3bc2e917dac4ee19653d6bdfa338b02b499e6`). |
| `https://animate-ui.com` (`https://github.com/imskyleen/animate-ui`) | **Icons source ONLY** (`Hugeicons` + `Lucide` animated icons) + low-text tactile landing UX benchmark. |

---

## 1. Vision & Business Model

**SoWeBuild** is a builder-led **Digital Product, Engineering & Growth Studio** combining three engines under one cohesive, Apple-clean editorial web experience:
1. **Agency & Custom Engineering (`/`, `/work`, `/inquiry`):** Showcases production software, web platforms, and AI automations through large visual case studies and converts founders via a crisp, low-friction project inquiry flow.
2. **Digital Product Store (`/store`):** Distributes SoWeBuild's own software applications, desktop installers (`.exe`), Android builds (`.apk`), and engineering playbooks/ebooks - both **free** and **paid** - with account-gated signed Cloudflare R2 downloads.
3. **Organic Discovery Engine (`/tools`, `/blogs`):** Instant, zero-login browser utilities (e.g., QR Code Maker) and weekly SEO-focused technical blogs/guides featuring custom interactive MDX components.

---

## 2. Core Architectural Decisions

| Area | Decision | Rationale |
| :--- | :--- | :--- |
| **Framework & Hosting** | Next.js (App Router, TypeScript strict) on **Cloudflare Workers & Pages** via `@opennextjs/cloudflare` | Unified SSR/SSG + API Route Handlers running on Cloudflare's free global edge (`nodejs_compat`). |
| **Brand System & Surface Cadence** | **Brand System v2.0** synced from `https://github.com/MonsterFlick/SoWeBuild-assets` | Light-first Warm Alabaster (`#FAF8F5`) + Warm Paper (`#F4F1EA`) + deliberate Deep Aubergine Ink (`#140E24`) contrast bands + Electric Royal Violet (`#7C3AED` / `#6D28D9`). Zero theme toggle, zero pure black. |
| **Typography** | `Plus Jakarta Sans` + `Instrument Serif Italic` + `JetBrains Mono` (`next/font/google`) | Calibrated 3-font studio identity shared across website, books, PDFs, and social graphics, featuring the signature 2-line split headline rule. |
| **UI Components & Icons** | **Bespoke Custom Studio UI** (`Tailwind CSS v4`) + thin headless **`@base-ui/react`** (overlays/tabs/accordions only) + **Animate UI Icons** (`Hugeicons` primary, `Lucide` fallback) | Maximum visual originality and smallest JS payload without heavy UI library bloat, while keeping dialogs, drawers, and keyboard navigation bulletproof. |
| **Motion & 60fps Engine** | **Lenis** (synced to `gsap.ticker`) + **GSAP ScrollTrigger** + bespoke **Fluid Violet Ribbon Trail + GSAP `quickTo()` Precision Cursor** + **Motion (`LazyMotion`)** | Strictly GPU-composited (`transform`, `opacity`, `clip-path`) + single-pass `O(N)` auto-sleeping ribbon canvas (`dpr <= 1.5`), zero blocking preloader, locked `60fps`. |
| **Content Authoring** | Code-first (Git + build-time bundled MDX + typed TypeScript registries), **no Admin CMS** | Build-time compiled (`@content-collections/next` / `@next/mdx`) so runtime Workers never call `fs`; enables interactive React components inside blogs & case studies. |
| **Tools vs. Store** | Strictly separated (`/tools` vs `/store`) | `/tools` = instant, free, no-login browser utilities; `/store` = SoWeBuild software/ebooks (free & paid, account-gated R2 downloads). |
| **Database & Auth** | Supabase Free Tier (PostgreSQL + Supabase Auth via `@supabase/ssr`) + **Drizzle ORM** | Lightweight pure-JS ORM (`drizzle-orm` + `postgres` over Transaction Pooler) - zero native binaries, 100% Cloudflare Workers compatible. |
| **Large File Storage** | Cloudflare R2 Free Tier (10 GB storage, `$0` egress) via `aws4fetch` | Zero egress fees for `.exe`, `.apk`, ZIPs, and PDFs using lightweight Web Crypto pre-signed URLs. |
| **Payments** | Razorpay REST API (`₹0` monthly fee) via native `fetch` + Web Crypto `crypto.subtle` | 100% Workers-native HMAC-SHA256 verification; clean payment adapter allows adding Stripe in Phase 2. |
| **Spam & Notifications** | Cloudflare Turnstile (Free) + Telegram/Discord Webhook (Free) + Resend REST API | Bot defense and instant founder alerts at `$0/mo` using standard `fetch`. |

### Free-Tier Tech & Library Stack (Cloudflare Workers Compatible, `$0/mo`)

| Layer | Tool / Package | Compatibility & Budget Notes |
| :--- | :--- | :--- |
| **Hosting & CI/CD** | Cloudflare Workers & Pages (`@opennextjs/cloudflare`, `wrangler`) + GitHub | Free tier: 100k Worker req/day + unlimited static asset bandwidth |
| **Brand Assets Sync** | `scripts/sync-brand-assets.mjs` -> `SoWeBuild-assets` GitHub repo | Build-time vendored tokens & outlined SVGs (zero runtime GitHub fetches) |
| **Styling & Bespoke UI** | `tailwindcss` v4 + `@base-ui/react` (Dialog, Tabs, Accordion, Tooltip) | Zero default CSS overhead; 100% styled to `src/brand/brand.tokens.css` |
| **Animated Icons** | Animate UI Icons (`Hugeicons` primary + `Lucide` fallback in `src/components/icons/`) | Installed individually via shadcn registry; `1.75px` rounded stroke, `animateOnHover` |
| **Motion & Smooth Scroll** | `lenis`, `gsap`, `@gsap/react`, `motion` (`LazyMotion` + `domAnimation`) | Frame-locked `gsap.ticker`, bespoke GPU `quickTo()` cursor, `< 150 KB` gzipped `/` JS budget |
| **Database & Auth** | Supabase (PostgreSQL Transaction Pooler + Auth + `@supabase/ssr`) | Free tier: 500 MB DB, 50,000 MAU |
| **ORM & Validation** | `drizzle-orm`, `drizzle-kit`, `postgres`, `zod` | Pure TypeScript/JS, Workers safe |
| **Large Binary Storage** | Cloudflare R2 + `aws4fetch` | Free tier: 10 GB storage, `$0` egress; ~5 KB Web Crypto presigner |
| **Payment Gateway** | Razorpay REST API (`fetch` + Web Crypto `crypto.subtle`) | `₹0` monthly fee; native Workers runtime |
| **MDX & Syntax** | `@content-collections/next` (or `@next/mdx`) + `rehype-pretty-code` + `shiki` | Build-time compiled; Deep Aubergine `#140E24` code block styling |
| **Browser Tools (`/tools`)** | `qrcode` (client-side PNG/SVG QR generation) | 100% local browser execution |
| **Bot Defense & Alerts** | Cloudflare Turnstile + Telegram/Discord Webhook + Resend REST API | Free unlimited webhooks; Resend 3,000 emails/mo |

---

## 3. Site Route Map

```text
/                       -> 5-Band Apple-Style Landing Page (Kinetic Hero + Interactive Stage + Work + Ecosystem Bento + Proof + CTA)
/work                   -> Our Work (Visual-first portfolio gallery with animated category tabs)
/work/[slug]            -> Case Study detail (Interactive MDX + Metrics strip + pre-filled inquiry CTA)
/inquiry                -> Tactile Project Inquiry Form (Pill selectors + Turnstile + instant alerts)
/tools                  -> Online Browser Tools Hub (Free, instant, zero-login utilities)
/tools/[slug]           -> Individual in-browser tool (Phase 1 launch: /tools/qr-maker)
/blogs                  -> Blogs & Guides Hub (Editorial filter tabs for All / Blogs / Guides)
/blogs/[slug]           -> Interactive MDX Article / Guide (Book-grade typography + TOC + Shiki code)
/store                  -> Digital Storefront (Apps, .exe, .apk, Playbooks/Ebooks)
/store/[slug]           -> Product Detail Page (Visual gallery, specs, SHA-256 checksum, buy/claim)
/cart                   -> Shopping Cart fallback page (mirrors slide-over Base UI Cart Drawer)
/checkout               -> Razorpay Checkout flow
/account                -> User Library (claimed/purchased products + signed R2 downloads + orders)
/auth/signin            -> Sign In / Sign Up (Supabase Auth)
/auth/callback          -> Supabase OAuth / Magic Link callback handler
/legal/privacy          -> Privacy Policy (Razorpay compliance)
/legal/terms            -> Terms & Conditions (Razorpay compliance)
/legal/refund           -> Refund & Cancellation Policy (Razorpay compliance)
/api/inquiries          -> Inquiry submission + Turnstile + PostgreSQL rate limit + webhook dispatch
/api/store/claim        -> Auth-verified free product entitlement claim
/api/checkout/*         -> Razorpay order creation, client HMAC verify & webhook source of truth
/api/downloads/[slug]   -> Auth & entitlement-verified 120s signed R2 URL redirect
/sitemap.xml            -> Dynamic XML sitemap
/rss.xml                -> Blogs & Guides RSS 2.0 feed
```

---

## 4. Phase Index & Tracking

Each phase consists of numbered specification files (`X.0`, `X.1`, ...) and concludes with an `X.summary.md` file marking the phase complete once all sub-specs pass functional, visual, and 60fps verification.

### Phase 1 - Foundation, Brand v2.0, Tactile Landing, Tools, Blogs & Storefront MVP
Folder: `spec/phase-1/`
- [1.0 - Foundation, Brand System v2.0, Motion & Database Schema](./phase-1/1.0-foundation-design.md) - `IMPLEMENTED`
- [1.1 - 5-Band Apple-Style Landing Page, Our Work & Inquiry Form](./phase-1/1.1-landing-our-work-inquiry.md) - `IMPLEMENTED`
- [1.2 - Online Browser Tools Hub (`/tools`)](./phase-1/1.2-tools-hub.md) - `DONE`
- [1.3 - Blogs, Guides & Weekly SEO Engine](./phase-1/1.3-blogs-guides-seo.md) - `DONE`
- [1.4 - Built-in Storefront, Auth, R2 & Razorpay](./phase-1/1.4-storefront-auth-r2-razorpay.md) - `IMPLEMENTED`
- [1.summary - Phase 1 Completion Summary](./phase-1/1.summary.md) - `IN_PROGRESS` *(Awaiting live `.env.local` E2E & Chrome 60fps sign-off)*

### Phase 2 - Growth, Global Payments & Scale (Planned)
Folder: `spec/phase-2/` (to be detailed after Phase 1 completion)
- **2.0 - Dual Payment Gateway (Stripe USD/EUR):** Plug Stripe into `src/lib/payments/provider.ts` with multi-currency pricing.
- **2.1 - Software Licensing & Auto-Update API:** License key generation/validation endpoint for desktop/business applications (e.g., Hotel Management System).
- **2.2 - Lightweight Owner Ops View:** Protected read-only `/admin` view for inquiries, revenue, and download telemetry.
- **2.3 - Expanded Browser Tools Suite:** High-intent client-side SEO tools (JSON Formatter, Image WebP Compressor, PDF tools).

---

## 5. Non-Functional, Performance & Security Standards

- **Locked 60fps & Core Web Vitals:** Desktop `LCP < 1.5s`, Mobile 4G `LCP < 2.4s`, `CLS < 0.05`, `INP < 100ms`, zero blocking preloader, initial `/` JS `< 150 KB` gzipped, GPU-only animations (`transform`, `opacity`, `clip-path`), static generation (`SSG`) for `/`, `/work`, `/blogs`, `/tools`, and `/store` catalogs.
- **Motion Accessibility & Device Ergonomics:** Lenis and the custom GSAP `quickTo()` cursor run exclusively on desktop fine pointers with `prefers-reduced-motion: no-preference`. Mobile devices keep 100% native touch scroll and native tap feedback.
- **Brand System Consistency:** Zero hard-coded legacy colors, zero pictorial emojis, zero live `<text>` nodes in brand logo SVGs, strict adherence to the low-text word budgets in [motion-and-performance.md](./motion-and-performance.md).
- **Security:**
  - Never expose raw Cloudflare R2 bucket URLs; enforce Supabase Auth + PostgreSQL entitlement verification before minting `120s` signed GET URLs.
  - Never trust client-submitted cart prices; always compute authoritative `amountPaise` server-side from `src/content/store/products.ts`.
  - Verify Razorpay payment and webhook signatures using Web Crypto `crypto.subtle` HMAC-SHA256 constant-time comparison before granting entitlements.
  - Protect `/inquiry` with Cloudflare Turnstile + PostgreSQL/Cloudflare IP rate limiting.
- **Solo-Developer Workflow:** Sync brand updates via `pnpm run sync:brand`; add new blogs, case studies, tools, or store products by editing typed files under `src/content/` or `src/tools/` (plus uploading release binaries to R2), followed by `git push`.
