'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface WorkArtworkProps {
  variant: string;
  className?: string;
}

function isElementTreeVisible(el: HTMLElement): boolean {
  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.25) {
      return false;
    }
    node = node.parentElement;
  }
  return true;
}

function LazyWorkVideo({
  src,
  poster,
  className,
}: {
  src: string;
  poster: string;
  className?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = React.useState(false);

  const tryActivateVideo = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (isElementTreeVisible(el)) {
      setShouldLoad(true);
    }
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    let inView = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView && isElementTreeVisible(el)) {
          setShouldLoad(true);
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      },
      { rootMargin: '120px 0px', threshold: 0.1 }
    );

    const onScrollCheck = () => {
      if (inView && isElementTreeVisible(el)) {
        setShouldLoad(true);
      }
    };

    observer.observe(el);
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollCheck);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerEnter={tryActivateVideo}
      className={cn('relative h-full w-full overflow-hidden', className)}
    >
      {shouldLoad ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover object-top"
        >
          <track
            kind="captions"
            src="data:text/vtt;charset=utf-8,WEBVTT"
            label="Silent UI preview"
            default
          />
        </video>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={poster}
          alt=""
          width={760}
          height={425}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
      )}
    </div>
  );
}

/**
 * Crisp Brand System v2.0 UI-product mockups rendered natively in vector/DOM
 * so showcase frames load instantaneously with zero layout shift (CLS = 0).
 */
export function WorkArtwork({ variant, className }: WorkArtworkProps) {
  if (variant === 'fertisure') {
    return (
      <LazyWorkVideo
        src="/media/work/fertisure-scroll.mp4"
        poster="/media/work/fertisure-poster.webp"
        className={cn('bg-alabaster', className)}
      />
    );
  }

  if (variant === 'alphatech-nutrition') {
    return (
      <LazyWorkVideo
        src="/media/work/alphatech-nutrition-scroll.mp4"
        poster="/media/work/alphatech-nutrition-poster.webp"
        className={cn('bg-ink', className)}
      />
    );
  }

  if (variant === 'hotel-ms' || variant === 'hotel-management-system') {
    return (
      <div
        className={cn(
          'relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F8F5FF] via-pure to-paper p-5 sm:p-6',
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
            <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
            <span className="h-2.5 w-2.5 rounded-full bg-brand/50" />
          </div>
          <span className="rounded-full border border-hairline bg-pure px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep">
            FLOOR 02 · LIVE DESK
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2.5">
          {[
            { room: '201', state: 'Occupied', tone: 'bg-ink text-alabaster' },
            { room: '202', state: 'Ready', tone: 'bg-[var(--swb-mint-bg)] text-[var(--swb-mint)] border-[var(--swb-mint-border)]' },
            { room: '203', state: 'Check-out', tone: 'bg-lilac text-brand-deep border-hairline' },
            { room: '204', state: 'Ready', tone: 'bg-[var(--swb-mint-bg)] text-[var(--swb-mint)] border-[var(--swb-mint-border)]' },
            { room: '205', state: 'Occupied', tone: 'bg-ink text-alabaster' },
            { room: '206', state: 'Cleaning', tone: 'bg-[var(--swb-warning-bg)] text-[var(--swb-warning)] border-[#FDE68A]' },
          ].map((tile) => (
            <div
              key={tile.room}
              className={cn(
                'rounded-[12px] border border-transparent px-3 py-2.5 transition-transform duration-300',
                tile.tone
              )}
            >
              <div className="font-mono text-xs font-bold">RM {tile.room}</div>
              <div className="mt-0.5 text-[10px] opacity-80">{tile.state}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-[12px] border border-hairline bg-pure px-3.5 py-2 font-mono text-[11px]">
          <span className="text-charcoal">GST FOLIO #INV-2094</span>
          <span className="font-bold text-ink">₹14,850 · PAID</span>
        </div>
      </div>
    );
  }

  if (variant === 'velox-saas') {
    return (
      <div
        className={cn(
          'relative flex h-full w-full flex-col justify-between overflow-hidden bg-ink p-5 text-alabaster sm:p-6',
          className
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-brand/25 blur-2xl"
        />
        <div className="relative flex items-center justify-between font-mono text-[10px] text-alabaster/70">
          <span>VELOX EDGE · BOM-01</span>
          <span className="text-[var(--swb-live)]">42ms P95</span>
        </div>

        <div className="relative my-4 flex h-28 items-end gap-2">
          {[36, 52, 44, 68, 61, 84, 72, 92, 78, 96, 86, 100].map((height, idx) => (
            <div
              key={idx}
              style={{ height: `${height}%` }}
              className={cn(
                'flex-1 rounded-t-[6px]',
                idx >= 9 ? 'bg-brand-soft' : 'bg-hairline-dark'
              )}
            />
          ))}
        </div>

        <div className="relative grid grid-cols-3 gap-2 border-t border-hairline-dark pt-3 font-mono text-[10px]">
          <div>
            <div className="text-alabaster/50">REQ/S</div>
            <div className="mt-0.5 font-bold text-alabaster">18.4k</div>
          </div>
          <div>
            <div className="text-alabaster/50">ERRORS</div>
            <div className="mt-0.5 font-bold text-[var(--swb-live)]">0.01%</div>
          </div>
          <div>
            <div className="text-alabaster/50">REGIONS</div>
            <div className="mt-0.5 font-bold text-brand-soft">310 POPs</div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'nova-ai') {
    return (
      <div
        className={cn(
          'relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-lilac via-pure to-alabaster p-5 sm:p-6',
          className
        )}
      >
        <div className="flex items-center justify-between font-mono text-[10px] font-bold text-brand-deep">
          <span>NOVA WORKFLOW PIPELINE</span>
          <span className="rounded-full bg-[var(--swb-mint-bg)] px-2 py-0.5 text-[var(--swb-mint)]">
            99.2% MATCH
          </span>
        </div>

        <div className="my-4 space-y-2.5">
          {[
            { step: '01', label: 'WhatsApp PO Parsed', status: 'ZOD VALID' },
            { step: '02', label: 'SKU Catalog Matched', status: '14 ITEMS' },
            { step: '03', label: 'ERP Dispatch Created', status: '4.1s' },
          ].map((row) => (
            <div
              key={row.step}
              className="flex items-center justify-between rounded-[12px] border border-hairline bg-pure px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-bold text-brand">{row.step}</span>
                <span className="text-xs font-semibold text-ink">{row.label}</span>
              </div>
              <span className="rounded-full bg-lilac px-2 py-0.5 font-mono text-[10px] font-bold text-brand-deep">
                {row.status}
              </span>
            </div>
          ))}
        </div>

        <div className="font-mono text-[10px] text-muted">
          DETERMINISTIC SCHEMA · ZERO MANUAL ENTRY
        </div>
      </div>
    );
  }

  if (variant === 'swb-engineering-playbook') {
    return (
      <div
        className={cn(
          'relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-paper via-alabaster to-lilac p-6',
          className
        )}
      >
        <div className="flex h-full max-h-[210px] w-[160px] flex-col justify-between rounded-[14px] border border-hairline bg-ink p-4 text-alabaster shadow-[var(--shadow-elevated)]">
          <div className="font-mono text-[9px] font-bold tracking-[0.14em] text-brand-soft uppercase">
            SOWEBUILD · V2.0
          </div>
          <div>
            <div className="font-sans text-sm leading-tight font-extrabold">Engineering</div>
            <div className="font-serif text-lg leading-tight text-brand-soft italic">
              Playbook.
            </div>
          </div>
          <div className="border-t border-hairline-dark pt-2 font-mono text-[9px] text-alabaster/65">
            140 PAGES · PDF
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-alabaster via-pure to-lilac/80 p-5 sm:p-6',
        className
      )}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-bold text-brand-deep">
        <span>SOWEBUILD STUDIO RELEASE</span>
        <span>SIGNED BINARY</span>
      </div>
      <div className="my-4 grid grid-cols-2 gap-3">
        <div className="rounded-[14px] border border-hairline bg-pure p-3.5">
          <div className="font-mono text-[10px] text-muted">OFFLINE SYNC</div>
          <div className="mt-1 font-mono text-lg font-bold text-ink">100%</div>
        </div>
        <div className="rounded-[14px] border border-hairline bg-pure p-3.5">
          <div className="font-mono text-[10px] text-muted">LATENCY</div>
          <div className="mt-1 font-mono text-lg font-bold text-brand-deep">180ms</div>
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-lilac">
        <div className="h-full w-4/5 rounded-full bg-brand" />
      </div>
    </div>
  );
}
