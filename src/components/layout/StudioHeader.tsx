'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { StudioDrawer } from '@/components/studio/StudioDrawer';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { useCart } from '@/components/store/CartProvider';
import {
  ArrowRightIcon,
  MenuIcon,
  MessageCircleIcon,
  ShoppingBagIcon,
  UserIcon,
} from '@/components/icons';
import { BRAND } from '@/lib/brand';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/work', label: 'Work' },
  { href: '/store', label: 'Store' },
  { href: '/tools', label: 'Tools' },
  { href: '/blogs', label: 'Blogs' },
] as const;

export function StudioHeader({ userEmail }: { userEmail?: string | null }) {
  const pathname = usePathname();
  const { count, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-hairline bg-[rgba(250,248,245,0.84)] backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
          <Link
            href="/"
            data-cursor="interactive"
            className="inline-flex shrink-0 items-center py-2"
            aria-label="SoWeBuild Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logos/sowebuild-logo-light.svg"
              alt="SoWeBuild"
              width={142}
              height={24}
              className="h-6 w-auto"
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-cursor="interactive"
                  className={cn(
                    'relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200',
                    active ? 'text-ink font-semibold' : 'text-charcoal hover:text-ink'
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-brand"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open cart (${count} items)`}
              data-cursor="interactive"
              className="group relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-hairline bg-pure text-ink transition-colors hover:border-brand/50 hover:bg-lilac"
            >
              <ShoppingBagIcon size={16} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-bold text-pure">
                  {count}
                </span>
              )}
            </button>

            <Link
              href={userEmail ? '/account' : '/auth/signin'}
              aria-label={userEmail ? 'Open Account Library' : 'Sign In'}
              data-cursor="interactive"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-hairline bg-pure px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/50 hover:bg-lilac sm:inline-flex"
            >
              <UserIcon size={14} className="text-brand-deep" />
              <span>{userEmail ? 'Library' : 'Sign in'}</span>
            </Link>

            <div className="hidden md:block">
              <MagneticButton href="/inquiry" variant="ink" size="sm">
                Start a Project
                <ArrowRightIcon size={14} />
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-hairline bg-pure text-ink md:hidden"
            >
              <MenuIcon size={18} />
            </button>
          </div>
        </div>
      </header>

      <StudioDrawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title="Navigation"
        description={BRAND.tagline}
        widthClassName="max-w-sm"
      >
        <div className="flex flex-col gap-2">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center justify-between rounded-[14px] border px-4 py-3.5 text-base font-semibold transition-colors',
                  active
                    ? 'border-brand/40 bg-lilac text-ink'
                    : 'border-hairline bg-pure text-ink hover:bg-lilac/50'
                )}
              >
                <span>{item.label}</span>
                <ArrowRightIcon size={16} className="text-brand-deep" />
              </Link>
            );
          })}
          <Link
            href={userEmail ? '/account' : '/auth/signin'}
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-[14px] border border-hairline bg-pure px-4 py-3.5 text-base font-semibold text-ink"
          >
            <span>{userEmail ? 'My Library' : 'Sign In / Account'}</span>
            <UserIcon size={16} className="text-brand-deep" />
          </Link>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-hairline pt-6">
          <StudioButton
            href="/inquiry"
            variant="ink"
            className="w-full"
            onClick={() => setMobileOpen(false)}
          >
            Start a Project
            <ArrowRightIcon size={16} />
          </StudioButton>
          <StudioButton
            href={BRAND.whatsappHref}
            external
            variant="whatsapp"
            className="w-full"
          >
            <MessageCircleIcon size={16} />
            WhatsApp {BRAND.whatsappDisplay}
          </StudioButton>
        </div>
      </StudioDrawer>
    </>
  );
}
