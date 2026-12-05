'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import ExpandableDock, {
  useExpandableDock,
} from '@/components/podie/scrollxui--expandable-dock/components/ui/expandable-dock';
import {
  ReactionDock,
  type ReactionDockItem,
} from '@/components/podie/animbits--specials-reaction-dock/registry/new-york/animations/specials/reaction-dock';
import { useCart } from '@/components/store/CartProvider';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  LayersIcon,
  MessageCircleIcon,
  SearchIcon,
  ShoppingBagIcon,
  SlidersIcon,
  UserIcon,
} from '@/components/icons';
import { STORE_PRODUCTS } from '@/content/store/products';
import { TOOLS_REGISTRY } from '@/tools/registry';
import { ALL_BLOG_POSTS, ALL_WORK_CASES } from '@/content/_generated/manifest';
import { PROJECT_TYPES } from '@/lib/validation/inquiry';
import { BRAND } from '@/lib/brand';
import { cn, formatInr } from '@/lib/utils';

type DockPanelMode = 'search' | 'inquiry';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  group: 'hire' | 'products' | 'resources';
  href: string;
  keywords: string;
}

const TOP_NAV_LINKS = [
  { label: 'Work', href: '/work' },
  { label: 'Store', href: '/store' },
  { label: 'Tools', href: '/tools' },
  { label: 'Guides', href: '/blogs' },
] as const;

const STATIC_SEARCH_ENTRIES: SearchEntry[] = [
  {
    id: 'page-work',
    title: 'Our Work',
    subtitle: 'Shipped web platforms, business systems & AI builds',
    badge: 'AGENCY',
    group: 'hire',
    href: '/work',
    keywords: 'work portfolio agency websites saas projects case studies',
  },
  {
    id: 'page-inquiry',
    title: 'Start a Project',
    subtitle: 'Send your brief directly to Om Thakur (24h reply)',
    badge: 'HIRE',
    group: 'hire',
    href: '/inquiry',
    keywords: 'inquiry contact hire quote project custom build whatsapp',
  },
  {
    id: 'page-store',
    title: 'SoWeBuild Store',
    subtitle: 'Desktop apps, Android apps & engineering playbooks',
    badge: 'STORE',
    group: 'products',
    href: '/store',
    keywords: 'store software download desktop android apps books playbook',
  },
  {
    id: 'page-books',
    title: 'Books & Playbooks',
    subtitle: 'Typeset engineering handbooks & system design PDFs',
    badge: 'BOOKS',
    group: 'products',
    href: '/store?category=Books+%26+Playbooks',
    keywords: 'books playbook ebook pdf manual handbook',
  },
  {
    id: 'page-tools',
    title: 'Browser Tools',
    subtitle: 'Free, instant, 100% local browser utilities',
    badge: 'TOOLS',
    group: 'resources',
    href: '/tools',
    keywords: 'tools utilities free browser local qr json',
  },
  {
    id: 'page-guides',
    title: 'Blogs & Guides',
    subtitle: 'Engineering deep dives & architecture blueprints',
    badge: 'GUIDES',
    group: 'resources',
    href: '/blogs',
    keywords: 'blogs guides articles nextjs cloudflare workers supabase',
  },
];

const ALL_SEARCH_ENTRIES: SearchEntry[] = [
  ...STATIC_SEARCH_ENTRIES,
  ...ALL_WORK_CASES.map((w) => ({
    id: `work-${w.slug}`,
    title: w.title,
    subtitle: w.summary,
    badge: 'CASE',
    group: 'hire' as const,
    href: `/work/${w.slug}`,
    keywords: `${w.title} ${w.summary} ${w.category} ${w.stack.join(' ')}`.toLowerCase(),
  })),
  ...STORE_PRODUCTS.map((p) => ({
    id: `store-${p.slug}`,
    title: p.title,
    subtitle: `${p.tagline} · ${formatInr(p.priceInr)}`,
    badge: p.category === 'Books & Playbooks' ? 'BOOK' : 'APP',
    group: 'products' as const,
    href: `/store/${p.slug}`,
    keywords: `${p.title} ${p.tagline} ${p.category} ${p.platforms.join(' ')} ${p.accentLabel}`.toLowerCase(),
  })),
  ...TOOLS_REGISTRY.map((t) => ({
    id: `tool-${t.slug}`,
    title: t.name,
    subtitle: t.shortDescription,
    badge: 'TOOL',
    group: 'resources' as const,
    href: `/tools/${t.slug}`,
    keywords: `${t.name} ${t.shortDescription} ${t.category} ${t.keywords.join(' ')}`.toLowerCase(),
  })),
  ...ALL_BLOG_POSTS.filter((post) => !post.draft).map((post) => ({
    id: `blog-${post.slug}`,
    title: post.title,
    subtitle: `${post.readingTime} · ${post.description}`,
    badge: post.type === 'guide' ? 'GUIDE' : 'BLOG',
    group: 'resources' as const,
    href: `/blogs/${post.slug}`,
    keywords: `${post.title} ${post.description} ${post.tags.join(' ')}`.toLowerCase(),
  })),
];

const DIRECTORY_GROUPS = [
  {
    title: 'Hire Us (Agency)',
    items: STATIC_SEARCH_ENTRIES.filter((e) => e.group === 'hire'),
  },
  {
    title: 'Apps & Books',
    items: STATIC_SEARCH_ENTRIES.filter((e) => e.group === 'products'),
  },
  {
    title: 'Free Tools & Guides',
    items: STATIC_SEARCH_ENTRIES.filter((e) => e.group === 'resources'),
  },
] as const;

const QUICK_PROJECT_TYPES = PROJECT_TYPES.slice(0, 5);

function DockBridge({
  openSearchRef,
  onOpenSearchMode,
}: {
  openSearchRef: React.MutableRefObject<(() => void) | null>;
  onOpenSearchMode: () => void;
}) {
  const { isExpanded, expand, collapse } = useExpandableDock();

  React.useEffect(() => {
    openSearchRef.current = () => {
      onOpenSearchMode();
      expand();
    };
    return () => {
      openSearchRef.current = null;
    };
  }, [openSearchRef, onOpenSearchMode, expand]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        if (isExpanded) {
          collapse();
        } else {
          onOpenSearchMode();
          expand();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isExpanded, expand, collapse, onOpenSearchMode]);

  return null;
}

function DockBarContent({
  count,
  panelMode,
  onOpenPanel,
}: {
  count: number;
  panelMode: DockPanelMode;
  onOpenPanel: (mode: DockPanelMode) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isExpanded, expand, collapse } = useExpandableDock();

  const isRouteActive = React.useCallback(
    (href: string) => {
      if (href === '/') return pathname === '/';
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  const handlePanelClick = (mode: DockPanelMode) => {
    if (isExpanded && panelMode === mode) {
      collapse();
    } else {
      onOpenPanel(mode);
      expand();
    }
  };

  const dockItems: ReactionDockItem[] = [
    {
      label: 'Work',
      active: !isExpanded && isRouteActive('/work'),
      onClick: () => {
        collapse();
        router.push('/work');
      },
      icon: <LayersIcon size={16} />,
    },
    {
      label: 'Store',
      active: !isExpanded && isRouteActive('/store'),
      badge: count > 0 ? count : undefined,
      onClick: () => {
        collapse();
        router.push('/store');
      },
      icon: <ShoppingBagIcon size={16} />,
    },
    {
      label: 'Tools',
      active: !isExpanded && isRouteActive('/tools'),
      onClick: () => {
        collapse();
        router.push('/tools');
      },
      icon: <SlidersIcon size={16} />,
    },
    {
      label: 'Home',
      active: !isExpanded && isRouteActive('/'),
      onClick: () => {
        collapse();
        router.push('/');
      },
      icon: (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/brand/logos/sowebuild-symbol.svg"
          alt=""
          width={18}
          height={18}
          className={cn(
            'h-[18px] w-[18px] transition-transform duration-200',
            !isExpanded && isRouteActive('/') && 'brightness-0 invert'
          )}
        />
      ),
    },
    {
      label: 'Guides',
      active: !isExpanded && isRouteActive('/blogs'),
      onClick: () => {
        collapse();
        router.push('/blogs');
      },
      icon: <BookOpenIcon size={16} />,
    },
    {
      label: 'Search',
      active: isExpanded && panelMode === 'search',
      onClick: () => handlePanelClick('search'),
      icon: <SearchIcon size={16} />,
    },
    {
      label: 'Inquiry',
      active: (isExpanded && panelMode === 'inquiry') || (!isExpanded && isRouteActive('/inquiry')),
      onClick: () => handlePanelClick('inquiry'),
      icon: <MessageCircleIcon size={16} />,
    },
  ];

  return <ReactionDock items={dockItems} />;
}

function DockExpandedPanel({
  userEmail,
  count,
  panelMode,
  onModeChange,
  onOpenCart,
}: {
  userEmail?: string | null;
  count: number;
  panelMode: DockPanelMode;
  onModeChange: (mode: DockPanelMode) => void;
  onOpenCart: () => void;
}) {
  const router = useRouter();
  const { isExpanded, collapse } = useExpandableDock();

  // Search state
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState('');

  // Quick Inquiry state
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [projectType, setProjectType] = React.useState<(typeof PROJECT_TYPES)[number]>(
    PROJECT_TYPES[0]
  );
  const [brief, setBrief] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [inquiryError, setInquiryError] = React.useState<string | null>(null);
  const [inquirySuccess, setInquirySuccess] = React.useState(false);

  React.useEffect(() => {
    if (isExpanded && panelMode === 'search') {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [isExpanded, panelMode]);

  const trimmedQuery = query.trim().toLowerCase();
  const searchResults = React.useMemo(() => {
    if (!trimmedQuery) return [];
    return ALL_SEARCH_ENTRIES.filter(
      (entry) =>
        entry.title.toLowerCase().includes(trimmedQuery) ||
        entry.subtitle.toLowerCase().includes(trimmedQuery) ||
        entry.keywords.includes(trimmedQuery)
    ).slice(0, 7);
  }, [trimmedQuery]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchResults[0]) {
      e.preventDefault();
      collapse();
      router.push(searchResults[0].href);
    }
  };

  const handleQuickInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);
    if (name.trim().length < 2) {
      setInquiryError('Please enter your name.');
      return;
    }
    if (!email.includes('@')) {
      setInquiryError('Please enter a valid email.');
      return;
    }
    if (brief.trim().length < 20) {
      setInquiryError('Please share at least 20 characters about your project.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          projectType,
          budgetRange: 'Not sure yet',
          timeline: 'Flexible',
          brief: brief.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setInquiryError(data.error || 'Could not send inquiry. Please try again.');
        return;
      }
      setInquirySuccess(true);
      setName('');
      setEmail('');
      setBrief('');
    } catch {
      setInquiryError('Network error. Try WhatsApp or the full inquiry page.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3.5">
      {/* Top Bar: Mode Switcher + Cart / Library */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
        <div className="inline-flex rounded-full border border-hairline bg-paper p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('search')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors',
              panelMode === 'search'
                ? 'bg-brand text-pure shadow-xs'
                : 'text-charcoal hover:text-ink'
            )}
          >
            <SearchIcon size={14} />
            Explore
          </button>
          <button
            type="button"
            onClick={() => {
              setInquirySuccess(false);
              setInquiryError(null);
              onModeChange('inquiry');
            }}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors',
              panelMode === 'inquiry'
                ? 'bg-brand text-pure shadow-xs'
                : 'text-charcoal hover:text-ink'
            )}
          >
            <MessageCircleIcon size={14} />
            Quick Inquiry
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              collapse();
              onOpenCart();
            }}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-pure px-2.5 font-mono text-[10px] font-bold text-ink transition-colors hover:border-brand/50 hover:bg-lilac"
          >
            <ShoppingBagIcon size={14} className="text-brand-deep" />
            <span>Cart</span>
            {count > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] text-pure">
                {count}
              </span>
            )}
          </button>

          <Link
            href={userEmail ? '/account' : '/auth/signin'}
            onClick={collapse}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-hairline bg-pure px-2.5 font-mono text-[10px] font-bold text-ink transition-colors hover:border-brand/50 hover:bg-lilac"
          >
            <UserIcon size={14} className="text-brand-deep" />
            <span>{userEmail ? 'Library' : 'Sign in'}</span>
          </Link>
        </div>
      </div>

      {/* SEARCH & GLOBAL DIRECTORY PANEL */}
      {panelMode === 'search' && (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="relative">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Jump to work, apps, books, tools, guides..."
              className="h-10 w-full rounded-[14px] border border-hairline bg-pure pr-12 pl-10 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-hairline bg-alabaster px-1.5 py-0.5 font-mono text-[9px] font-bold text-muted">
              ESC
            </span>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
            {!trimmedQuery ? (
              DIRECTORY_GROUPS.map((group) => (
                <div key={group.title} className="space-y-1">
                  <div className="px-1 font-mono text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                    {group.title}
                  </div>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={collapse}
                        className="group flex items-center justify-between gap-2 rounded-[12px] border border-transparent bg-pure/80 px-3 py-2 transition-colors hover:border-brand/35 hover:bg-lilac/65"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full border border-hairline bg-lilac px-1.5 py-0.5 font-mono text-[8px] font-bold text-brand-deep">
                              {item.badge}
                            </span>
                            <span className="truncate font-sans text-xs font-bold text-ink">
                              {item.title}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-charcoal">{item.subtitle}</p>
                        </div>
                        <ArrowRightIcon
                          size={14}
                          className="shrink-0 text-muted transition-colors group-hover:text-brand-deep"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            ) : searchResults.length === 0 ? (
              <div className="rounded-[14px] border border-hairline bg-pure p-6 text-center">
                <p className="text-sm font-semibold text-ink">No matching results</p>
                <p className="mt-1 text-xs text-muted">
                  Try searching for &ldquo;QR&rdquo;, &ldquo;Hotel&rdquo;, &ldquo;Playbook&rdquo;,
                  &ldquo;Work&rdquo;, or &ldquo;Guide&rdquo;.
                </p>
              </div>
            ) : (
              searchResults.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={collapse}
                  className="group flex items-center justify-between gap-3 rounded-[14px] border border-transparent bg-pure/80 px-3.5 py-2.5 transition-colors hover:border-brand/35 hover:bg-lilac/65"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-hairline bg-lilac px-2 py-0.5 font-mono text-[9px] font-bold text-brand-deep">
                        {item.badge}
                      </span>
                      <span className="truncate font-sans text-sm font-bold text-ink">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-charcoal">{item.subtitle}</p>
                  </div>
                  <ArrowRightIcon
                    size={14}
                    className="shrink-0 text-muted transition-colors group-hover:text-brand-deep"
                  />
                </Link>
              ))
            )}
          </div>
        </div>
      )}

      {/* QUICK INQUIRY PANEL */}
      {panelMode === 'inquiry' && (
        <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto pr-0.5">
          {inquirySuccess ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-[16px] border border-hairline bg-pure p-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--swb-live-bg)] text-[var(--swb-mint)]">
                <CheckIcon size={18} />
              </div>
              <p className="mt-3 font-sans text-base font-bold text-ink">Inquiry Sent</p>
              <p className="mt-1 max-w-xs text-xs text-charcoal">
                {BRAND.founder} will reply directly within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setInquirySuccess(false)}
                className="mt-4 cursor-pointer rounded-full border border-hairline bg-alabaster px-4 py-1.5 font-mono text-[11px] font-bold text-ink hover:border-brand/40"
              >
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleQuickInquiry} className="flex flex-1 flex-col gap-2.5">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROJECT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setProjectType(type)}
                    className={cn(
                      'cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors',
                      projectType === type
                        ? 'border-brand bg-lilac text-brand-deep'
                        : 'border-hairline bg-pure text-charcoal hover:border-brand/40'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-9 rounded-[12px] border border-hairline bg-pure px-3 text-xs text-ink placeholder:text-muted focus:border-brand focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="h-9 rounded-[12px] border border-hairline bg-pure px-3 text-xs text-ink placeholder:text-muted focus:border-brand focus:outline-none"
                />
              </div>

              <textarea
                rows={3}
                required
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Tell us what you want to build (min. 20 chars)..."
                className="w-full resize-none rounded-[12px] border border-hairline bg-pure p-3 text-xs text-ink placeholder:text-muted focus:border-brand focus:outline-none"
              />

              {inquiryError && (
                <p className="font-mono text-[11px] font-semibold text-[var(--swb-danger)]">
                  {inquiryError}
                </p>
              )}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <a
                    href={BRAND.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] px-3 font-mono text-[10px] font-bold text-[var(--swb-mint)] hover:bg-[#DCFCE7]"
                  >
                    <MessageCircleIcon size={14} />
                    WhatsApp
                  </a>
                  <Link
                    href="/inquiry"
                    onClick={collapse}
                    className="font-mono text-[10px] font-bold text-muted underline-offset-4 hover:text-brand-deep hover:underline"
                  >
                    Full form &rarr;
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 font-mono text-[11px] font-bold text-alabaster transition-colors hover:bg-brand-deep disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Inquiry'}
                  <ArrowRightIcon size={14} />
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export function StudioHeader({ userEmail: initialUserEmail }: { userEmail?: string | null }) {
  const pathname = usePathname();
  const { count, setDrawerOpen } = useCart();
  const [panelMode, setPanelMode] = React.useState<DockPanelMode>('search');
  const [userEmail, setUserEmail] = React.useState<string | null>(initialUserEmail ?? null);
  const openSearchRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (mounted) setUserEmail(data.user?.email ?? null);
      })
      .catch(() => {
        // Ignore transient browser auth read errors
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUserEmail(session?.user?.email ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const isRouteActive = React.useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname]
  );

  return (
    <>
      {/* Quiet Persistent Top Bar for Immediate Orientation */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-hairline bg-[rgba(250,248,245,0.86)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label="SoWeBuild Home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logos/sowebuild-logo-light.svg"
              alt="SoWeBuild"
              width={132}
              height={22}
              className="h-[22px] w-auto"
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {TOP_NAV_LINKS.map((link) => {
              const active = isRouteActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-cursor="interactive"
                  className={cn(
                    'inline-flex items-center gap-1.5 font-sans text-sm font-medium transition-colors',
                    active ? 'font-semibold text-ink' : 'text-charcoal hover:text-ink'
                  )}
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openSearchRef.current?.()}
              data-cursor="interactive"
              aria-label="Open Search and Studio Directory"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-pure px-2.5 font-mono text-[11px] font-semibold text-charcoal transition-colors hover:border-brand/50 hover:text-ink"
            >
              <SearchIcon size={14} className="text-brand-deep" />
              <span className="hidden sm:inline">Explore</span>
              <kbd className="hidden rounded border border-hairline bg-alabaster px-1 py-0.5 text-[9px] text-muted lg:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-cursor="interactive"
              aria-label="Open Cart"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-pure px-2.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:border-brand/50"
            >
              <ShoppingBagIcon size={14} className="text-brand-deep" />
              {count > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-pure">
                  {count}
                </span>
              )}
            </button>

            <Link
              href={userEmail ? '/account' : '/auth/signin'}
              data-cursor="interactive"
              className="hidden h-8 items-center gap-1 rounded-full border border-hairline bg-pure px-2.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:border-brand/50 sm:inline-flex"
            >
              <UserIcon size={14} className="text-brand-deep" />
              <span>{userEmail ? 'Library' : 'Sign in'}</span>
            </Link>

            <Link
              href="/inquiry"
              data-cursor="interactive"
              className="group inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3.5 font-sans text-xs font-semibold text-alabaster transition-colors hover:bg-brand-deep"
            >
              <span>Start a Project</span>
              <ArrowRightIcon size={14} className="hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* Bottom Floating Dock (5-Way Wayfinder + Explore & Quick Inquiry Drawer) */}
      <nav aria-label="Primary studio dock">
        <ExpandableDock
          collapsedWidth="min(92vw, 356px)"
          expandedWidth="min(92vw, 600px)"
          expandedHeight="min(78vh, 450px)"
          headerClickToggles={false}
          headerContent={
            <DockBarContent
              count={count}
              panelMode={panelMode}
              onOpenPanel={setPanelMode}
            />
          }
        >
          <DockBridge
            openSearchRef={openSearchRef}
            onOpenSearchMode={() => setPanelMode('search')}
          />
          <DockExpandedPanel
            userEmail={userEmail}
            count={count}
            panelMode={panelMode}
            onModeChange={setPanelMode}
            onOpenCart={() => setDrawerOpen(true)}
          />
        </ExpandableDock>
      </nav>
    </>
  );
}
