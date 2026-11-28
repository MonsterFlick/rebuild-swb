'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { ShowcaseFrame } from '@/components/studio/Surfaces';
import { WorkArtwork } from '@/components/work/WorkArtwork';
import { useCart } from '@/components/store/CartProvider';
import {
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  LockIcon,
  ShoppingBagIcon,
} from '@/components/icons';
import type { StoreProduct } from '@/content/store/products';
import { cn, formatInr } from '@/lib/utils';

interface ProductDetailClientProps {
  product: StoreProduct;
  isSignedIn: boolean;
  initiallyOwned: boolean;
}

export function ProductDetailClient({
  product,
  isSignedIn,
  initiallyOwned,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem, hasItem, setDrawerOpen } = useCart();
  const [activeShot, setActiveShot] = React.useState(0);
  const [owned, setOwned] = React.useState(initiallyOwned);
  const [claiming, setClaiming] = React.useState(false);
  const [claimError, setClaimError] = React.useState<string | null>(null);
  const [checksumCopied, setChecksumCopied] = React.useState(false);

  const inCart = hasItem(product.slug);

  const handleCopyChecksum = async () => {
    try {
      await navigator.clipboard.writeText(product.checksumSha256);
      setChecksumCopied(true);
      window.setTimeout(() => setChecksumCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleClaimFree = async () => {
    setClaimError(null);
    setClaiming(true);
    try {
      const res = await fetch('/api/store/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug: product.slug }),
      });
      const data = (await res.json()) as { downloadUrl?: string; error?: string };
      if (!res.ok) {
        setClaimError(data.error || 'Unable to claim free release right now.');
        return;
      }
      setOwned(true);
      if (data.downloadUrl) {
        window.location.href = data.downloadUrl;
      }
    } catch {
      setClaimError('Network error while claiming release.');
    } finally {
      setClaiming(false);
    }
  };

  const handleBuyNow = () => {
    addItem(product.slug, false);
    router.push('/checkout');
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Visual Screenshot Gallery */}
      <div className="lg:col-span-7">
        <ShowcaseFrame elevated>
          <div className="aspect-[16/10] w-full">
            <WorkArtwork variant={product.slug} />
          </div>
          <div className="flex items-center justify-between border-t border-hairline bg-alabaster px-5 py-3 font-mono text-[11px] text-charcoal">
            <span>VIEW · {product.screenshots[activeShot] || 'Overview'}</span>
            <span>
              0{activeShot + 1} / 0{product.screenshots.length}
            </span>
          </div>
        </ShowcaseFrame>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {product.screenshots.map((label, idx) => (
            <button
              key={label}
              type="button"
              data-cursor="interactive"
              onClick={() => setActiveShot(idx)}
              className={cn(
                'cursor-pointer rounded-[14px] border px-3 py-2.5 text-left font-mono text-[11px] font-semibold transition-colors',
                activeShot === idx
                  ? 'border-brand bg-lilac text-brand-deep'
                  : 'border-hairline bg-pure text-charcoal hover:border-brand/40'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Purchase / Claim & Verification Panel */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-card)] sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-[10px] font-bold tracking-[0.1em] text-brand-deep uppercase">
              {product.category}
            </span>
            <span
              className={cn(
                'rounded-full px-3.5 py-1 font-mono text-sm font-bold',
                product.pricingType === 'free'
                  ? 'bg-[var(--swb-live-bg)] text-[var(--swb-mint)]'
                  : 'bg-ink text-alabaster'
              )}
            >
              {formatInr(product.priceInr)}
            </span>
          </div>

          <h1 className="mt-4 font-sans text-3xl font-extrabold tracking-[-0.03em] text-ink">
            {product.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal">{product.tagline}</p>

          {/* Compact Spec Strip */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-[16px] border border-hairline bg-alabaster p-3.5 font-mono text-[11px]">
            <div>
              <div className="text-muted">VERSION</div>
              <div className="mt-0.5 font-bold text-ink">{product.version}</div>
            </div>
            <div>
              <div className="text-muted">PLATFORM</div>
              <div className="mt-0.5 font-bold text-ink">{product.platforms.join(', ')}</div>
            </div>
            <div>
              <div className="text-muted">SIZE</div>
              <div className="mt-0.5 font-bold text-ink">{product.fileSizeLabel}</div>
            </div>
          </div>

          {/* Copyable SHA-256 Chip */}
          <button
            type="button"
            onClick={handleCopyChecksum}
            data-cursor="interactive"
            className="mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] border border-hairline bg-pure px-3.5 py-2.5 text-left font-mono text-[11px] transition-colors hover:border-brand/50 hover:bg-lilac/40"
          >
            <span className="truncate text-charcoal">
              <strong className="text-ink">SHA-256:</strong> {product.checksumSha256}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-bold text-brand-deep">
              {checksumCopied ? (
                <>
                  <CheckIcon size={14} className="text-[var(--swb-mint)]" />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon size={14} />
                  Copy
                </>
              )}
            </span>
          </button>

          {claimError && (
            <div className="mt-4 rounded-[12px] border border-[#FECACA] bg-[var(--swb-danger-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--swb-danger)]">
              {claimError}
            </div>
          )}

          {/* Auth-Aware Primary CTA */}
          <div className="mt-6 space-y-2.5">
            {owned ? (
              <MagneticButton
                href={`/api/downloads/${encodeURIComponent(product.slug)}`}
                variant="ink"
                size="lg"
                className="w-full"
              >
                <DownloadIcon size={16} />
                Download Now ({product.version})
              </MagneticButton>
            ) : product.pricingType === 'free' ? (
              isSignedIn ? (
                <MagneticButton
                  type="button"
                  variant="ink"
                  size="lg"
                  className="w-full"
                  disabled={claiming}
                  onClick={handleClaimFree}
                >
                  <DownloadIcon size={16} />
                  {claiming ? 'Unlocking download...' : 'Claim Free Download'}
                </MagneticButton>
              ) : (
                <MagneticButton
                  href={`/auth/signin?callbackUrl=${encodeURIComponent(`/store/${product.slug}`)}`}
                  variant="ink"
                  size="lg"
                  className="w-full"
                >
                  <LockIcon size={16} />
                  Sign in to Download (Free)
                </MagneticButton>
              )
            ) : (
              <>
                <MagneticButton
                  type="button"
                  variant="ink"
                  size="lg"
                  className="w-full"
                  onClick={handleBuyNow}
                >
                  Buy Now · {formatInr(product.priceInr)}
                  <ArrowRightIcon size={16} />
                </MagneticButton>
                <StudioButton
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => (inCart ? setDrawerOpen(true) : addItem(product.slug, true))}
                >
                  <ShoppingBagIcon size={16} />
                  {inCart ? 'In Cart — Open Drawer' : 'Add to Cart'}
                </StudioButton>
              </>
            )}

            <p className="text-center font-mono text-[10px] text-muted">
              ACCOUNT REQUIRED · LIFETIME UPDATES IN YOUR LIBRARY
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
