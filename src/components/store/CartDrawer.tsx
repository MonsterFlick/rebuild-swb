'use client';

import Link from 'next/link';
import { StudioDrawer } from '@/components/studio/StudioDrawer';
import { StudioButton } from '@/components/studio/StudioButton';
import { useCart } from '@/components/store/CartProvider';
import { ArrowRightIcon, ShoppingBagIcon, TrashIcon } from '@/components/icons';
import { formatInr } from '@/lib/utils';

export function CartDrawer() {
  const { items, totalInr, drawerOpen, setDrawerOpen, removeItem, clearCart } = useCart();

  return (
    <StudioDrawer
      open={drawerOpen}
      onOpenChange={setDrawerOpen}
      title="Your Cart"
      description={
        items.length > 0
          ? `${items.length} release${items.length === 1 ? '' : 's'} ready for checkout`
          : 'No paid releases added yet'
      }
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-charcoal">Subtotal (INR)</span>
              <span className="font-mono text-base font-bold text-ink">{formatInr(totalInr)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <StudioButton
                href="/checkout"
                variant="ink"
                className="flex-1"
                onClick={() => setDrawerOpen(false)}
              >
                Checkout
                <ArrowRightIcon size={16} />
              </StudioButton>
              <StudioButton
                href="/cart"
                variant="outline"
                onClick={() => setDrawerOpen(false)}
              >
                View Cart
              </StudioButton>
            </div>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-hairline bg-lilac text-brand-deep">
            <ShoppingBagIcon size={20} />
          </div>
          <p className="mt-4 font-sans text-base font-bold text-ink">Your cart is empty</p>
          <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-charcoal">
            Explore SoWeBuild desktop apps, Android builds, and playbooks.
          </p>
          <StudioButton
            href="/store"
            variant="outline"
            size="sm"
            className="mt-5"
            onClick={() => setDrawerOpen(false)}
          >
            Browse Store
          </StudioButton>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((product) => (
            <div
              key={product.slug}
              className="flex items-start justify-between gap-3 rounded-[16px] border border-hairline bg-pure p-4"
            >
              <div className="min-w-0">
                <Link
                  href={`/store/${product.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="block truncate font-sans text-sm font-bold text-ink hover:text-brand-deep"
                >
                  {product.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
                  <span>{product.version}</span>
                  <span>·</span>
                  <span>{product.platforms.join(', ')}</span>
                  <span>·</span>
                  <span>{product.fileSizeLabel}</span>
                </div>
                <div className="mt-2 font-mono text-xs font-bold text-ink">
                  {formatInr(product.priceInr)}
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${product.title}`}
                data-cursor="interactive"
                onClick={() => removeItem(product.slug)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-[var(--swb-danger)]/40 hover:bg-[var(--swb-danger-bg)] hover:text-[var(--swb-danger)]"
              >
                <TrashIcon size={14} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={clearCart}
            className="mt-2 cursor-pointer font-mono text-[11px] font-semibold tracking-[0.06em] text-muted uppercase hover:text-ink"
          >
            Clear all items
          </button>
        </div>
      )}
    </StudioDrawer>
  );
}
