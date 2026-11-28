'use client';

import Link from 'next/link';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { useCart } from '@/components/store/CartProvider';
import { ArrowRightIcon, ShoppingBagIcon, TrashIcon } from '@/components/icons';
import { formatInr } from '@/lib/utils';

export default function CartPage() {
  const { items, totalInr, removeItem, clearCart } = useCart();

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-6">
        <EyebrowPill>SOWEBUILD STORE</EyebrowPill>
        <SplitHeadline
          as="h1"
          size="compact"
          line1="Your cart"
          line2="ready for checkout."
          className="mt-4"
        />

        {items.length === 0 ? (
          <div className="mt-10 rounded-[24px] border border-hairline bg-pure p-12 text-center shadow-[var(--shadow-subtle)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] border border-hairline bg-lilac text-brand-deep">
              <ShoppingBagIcon size={20} />
            </div>
            <h2 className="mt-4 font-sans text-lg font-bold text-ink">No items in your cart</h2>
            <p className="mt-1 text-sm text-charcoal">
              Browse desktop installers, Android APKs, and engineering playbooks.
            </p>
            <StudioButton href="/store" variant="ink" className="mt-6">
              Explore Store
              <ArrowRightIcon size={16} />
            </StudioButton>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-3 lg:col-span-7">
              {items.map((product) => (
                <div
                  key={product.slug}
                  className="flex items-start justify-between gap-4 rounded-[18px] border border-hairline bg-pure p-5"
                >
                  <div>
                    <Link
                      href={`/store/${product.slug}`}
                      className="font-sans text-base font-bold text-ink hover:text-brand-deep"
                    >
                      {product.title}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal">{product.tagline}</p>
                    <div className="mt-2 font-mono text-[11px] text-muted">
                      {product.version} · {product.platforms.join(', ')} · {product.fileSizeLabel}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <span className="font-mono text-sm font-bold text-ink">
                      {formatInr(product.priceInr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(product.slug)}
                      aria-label={`Remove ${product.title}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-hairline text-muted hover:border-[var(--swb-danger)]/40 hover:text-[var(--swb-danger)]"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={clearCart}
                className="cursor-pointer font-mono text-xs font-semibold text-muted uppercase hover:text-ink"
              >
                Clear Cart
              </button>
            </div>

            <div className="rounded-[22px] border border-hairline bg-pure p-6 shadow-[var(--shadow-card)] lg:col-span-5">
              <div className="font-mono text-[11px] font-bold tracking-[0.1em] text-muted uppercase">
                Order Summary
              </div>
              <div className="mt-4 flex items-center justify-between border-b border-hairline pb-4">
                <span className="text-sm text-charcoal">Total (INR)</span>
                <span className="font-mono text-xl font-bold text-ink">{formatInr(totalInr)}</span>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-charcoal">
                Final totals are verified server-side before opening Razorpay Checkout.
              </p>
              <MagneticButton href="/checkout" variant="ink" className="mt-6 w-full">
                Proceed to Checkout
                <ArrowRightIcon size={16} />
              </MagneticButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
