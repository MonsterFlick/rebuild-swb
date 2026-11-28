'use client';

import * as React from 'react';
import Link from 'next/link';
import { Tabs } from '@base-ui/react/tabs';
import { m } from 'motion/react';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from '@/components/icons';
import { getStoreProductBySlug } from '@/content/store/products';
import { cn, formatInr } from '@/lib/utils';

export function Callout({
  type = 'info',
  title,
  children,
}: {
  type?: 'info' | 'tip' | 'warn' | 'note';
  title?: string;
  children: React.ReactNode;
}) {
  const isWarn = type === 'warn';
  return (
    <div
      className={cn(
        'my-6 rounded-[14px] border border-l-[3px] px-5 py-4 text-sm leading-relaxed',
        isWarn
          ? 'border-[#FDE68A] border-l-[var(--swb-warning)] bg-[var(--swb-warning-bg)] text-ink'
          : 'border-hairline border-l-brand bg-lilac/80 text-ink'
      )}
    >
      <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.1em] uppercase">
        {isWarn ? (
          <AlertTriangleIcon size={14} className="text-[var(--swb-warning)]" />
        ) : type === 'tip' ? (
          <SparklesIcon size={14} className="text-brand-deep" />
        ) : (
          <ShieldCheckIcon size={14} className="text-brand-deep" />
        )}
        <span className={isWarn ? 'text-[var(--swb-warning)]' : 'text-brand-deep'}>
          {title || type.toUpperCase()}
        </span>
      </div>
      <div className="text-charcoal [&>p]:m-0">{children}</div>
    </div>
  );
}

export function CodeBlock({
  title,
  language,
  children,
}: {
  title?: string;
  language?: string;
  children: React.ReactNode;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const codeText = containerRef.current?.innerText ?? '';
    if (!codeText) return;
    try {
      await navigator.clipboard.writeText(codeText.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      data-surface="dark"
      data-cursor="native"
      className="my-6 overflow-hidden rounded-[14px] border border-hairline-dark bg-ink text-alabaster shadow-[var(--shadow-card)]"
    >
      <div className="flex items-center justify-between border-b border-hairline-dark bg-ink-elevated/80 px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-alabaster/75">
          <span className="h-2 w-2 rounded-full bg-brand-soft/80" />
          <span>{title || language || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          data-cursor="interactive"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline-dark bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-alabaster/80 uppercase transition-colors hover:border-brand-soft/60 hover:text-alabaster"
        >
          {copied ? (
            <>
              <CheckIcon size={14} className="text-[var(--swb-live)]" />
              Copied
            </>
          ) : (
            <>
              <CopyIcon size={14} />
              Copy
            </>
          )}
        </button>
      </div>
      <div ref={containerRef} className="overflow-x-auto text-sm">
        {children}
      </div>
    </div>
  );
}

export function InteractiveTabs({
  tabs,
}: {
  tabs: { label: string; content: React.ReactNode }[];
}) {
  const [active, setActive] = React.useState(tabs[0]?.label || '');
  const id = React.useId();

  return (
    <div className="my-6 rounded-[18px] border border-hairline bg-pure p-4 shadow-[var(--shadow-subtle)]">
      <Tabs.Root value={active} onValueChange={(v) => typeof v === 'string' && setActive(v)}>
        <Tabs.List className="mb-4 inline-flex flex-wrap gap-1 rounded-full border border-hairline bg-alabaster p-1">
          {tabs.map((tab) => {
            const isSelected = tab.label === active;
            return (
              <Tabs.Tab
                key={tab.label}
                value={tab.label}
                data-cursor="interactive"
                className={cn(
                  'relative cursor-pointer rounded-full px-3 py-1 font-mono text-xs font-semibold transition-colors',
                  isSelected ? 'text-alabaster' : 'text-charcoal hover:text-ink'
                )}
              >
                {isSelected && (
                  <m.span
                    layoutId={`mdx-tabs-${id}`}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Panel key={tab.label} value={tab.label} className="text-sm text-charcoal">
            {tab.content}
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </div>
  );
}

export function Steps({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-7 space-y-5 border-l border-hairline pl-6">{children}</div>
  );
}

export function Step({
  number,
  title,
  children,
}: {
  number: string | number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <span className="absolute -left-[37px] top-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-hairline bg-lilac font-mono text-[11px] font-bold text-brand-deep">
        {number}
      </span>
      <h4 className="font-sans text-base font-bold text-ink">{title}</h4>
      <div className="mt-1.5 text-sm leading-relaxed text-charcoal">{children}</div>
    </div>
  );
}

export function ToolEmbed({ slug }: { slug: string }) {
  return (
    <Link
      href={`/tools/${slug}`}
      data-cursor-label="Launch"
      className="group my-6 flex items-center justify-between gap-4 rounded-[18px] border border-hairline bg-pure p-5 no-underline shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-hairline bg-lilac text-brand-deep">
          <QrCodeIcon size={20} />
        </div>
        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            FREE BROWSER TOOL
          </span>
          <p className="m-0 font-sans text-base font-bold text-ink">
            Launch {slug === 'qr-maker' ? 'QR Code Maker' : slug}
          </p>
          <p className="m-0 text-xs text-charcoal">Runs 100% locally in your browser.</p>
        </div>
      </div>
      <ArrowRightIcon size={18} className="text-brand-deep" />
    </Link>
  );
}

export function ProductCard({ slug }: { slug: string }) {
  const product = getStoreProductBySlug(slug);
  if (!product) return null;

  return (
    <Link
      href={`/store/${product.slug}`}
      data-cursor-label="Inspect"
      className="group my-6 flex flex-col justify-between gap-4 rounded-[18px] border border-hairline bg-pure p-5 no-underline shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50 sm:flex-row sm:items-center"
    >
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-brand-deep uppercase">
            {product.category}
          </span>
          <span className="font-mono text-[11px] text-muted">{product.version}</span>
        </div>
        <p className="mt-2 mb-0 font-sans text-base font-bold text-ink">{product.title}</p>
        <p className="mt-0.5 mb-0 text-xs text-charcoal">{product.tagline}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-ink px-3.5 py-1.5 font-mono text-xs font-bold text-alabaster">
          {formatInr(product.priceInr)}
        </span>
        <ArrowRightIcon size={18} className="text-brand-deep" />
      </div>
    </Link>
  );
}
