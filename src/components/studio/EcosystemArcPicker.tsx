'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArcPicker,
  type ArcPickerOption,
} from '@/components/podie/beui--arc-picker/motion/arc-picker';

const ECOSYSTEM_OPTIONS: readonly (ArcPickerOption & { href: string })[] = [
  { value: '/work', label: 'Work', href: '/work' },
  { value: '/store', label: 'Store', href: '/store' },
  { value: '/tools', label: 'Tools', href: '/tools' },
  { value: '/blogs', label: 'Guides', href: '/blogs' },
  { value: '/inquiry', label: 'Inquiry', href: '/inquiry' },
  { value: '/', label: 'Home', href: '/' },
];

function resolveOptionForPath(pathname: string): string {
  const exact = ECOSYSTEM_OPTIONS.find((opt) => opt.value === pathname);
  if (exact) return exact.value;
  const prefix = ECOSYSTEM_OPTIONS.find(
    (opt) => opt.value !== '/' && pathname.startsWith(`${opt.value}/`)
  );
  return prefix?.value ?? '/tools';
}

export function EcosystemArcPicker() {
  const pathname = usePathname();
  const router = useRouter();
  const routeValue = resolveOptionForPath(pathname);
  const [selected, setSelected] = React.useState(routeValue);
  const [prevRouteValue, setPrevRouteValue] = React.useState(routeValue);
  const navTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  if (prevRouteValue !== routeValue) {
    setPrevRouteValue(routeValue);
    setSelected(routeValue);
  }

  React.useEffect(() => {
    if (pathname === '/') return;
    for (const opt of ECOSYSTEM_OPTIONS) {
      router.prefetch(opt.href);
    }
  }, [pathname, router]);

  React.useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  // Only show on dedicated ecosystem & section pages (keep `/` pure Agency scroll)
  if (pathname === '/') return null;

  const handleValueChange = (nextValue: string) => {
    setSelected(nextValue);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);

    const target = ECOSYSTEM_OPTIONS.find((opt) => opt.value === nextValue);
    if (!target || target.href === pathname) return;

    navTimerRef.current = setTimeout(() => {
      router.push(target.href);
    }, 260);
  };

  return (
    <aside
      aria-label="Quick section arc switcher"
      className="fixed top-1/2 left-0 z-30 hidden w-[230px] -translate-y-1/2 xl:block"
    >
      <ArcPicker
        options={ECOSYSTEM_OPTIONS}
        value={selected}
        onValueChange={handleValueChange}
        side="right"
        radius={250}
        itemHeight={50}
        visibleCount={5}
        aria-label="Switch SoWeBuild sections"
        className="[&_[data-slot=arc-picker-option]]:text-xl [&_[data-slot=arc-picker-option]]:font-semibold [&_[data-slot=arc-picker-selection-frame]]:text-xl"
      />
    </aside>
  );
}
