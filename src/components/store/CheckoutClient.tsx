'use client';

import * as React from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/store/CartProvider';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { ArrowRightIcon, CheckIcon, ShieldCheckIcon } from '@/components/icons';
import { BRAND } from '@/lib/brand';
import { formatInr } from '@/lib/utils';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutClient({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const { items, totalInr, clearCart } = useCart();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [completed, setCompleted] = React.useState(false);

  const handlePayWithRazorpay = async () => {
    if (items.length === 0) return;
    setError(null);
    setLoading(true);

    try {
      const createRes = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlugs: items.map((i) => i.slug) }),
      });

      const orderData = (await createRes.json()) as {
        orderId?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!createRes.ok || !orderData.razorpayOrderId || !orderData.keyId) {
        throw new Error(orderData.error || 'Unable to start Razorpay checkout.');
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay checkout script is still loading. Please try again.');
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || 'INR',
        name: BRAND.name,
        description: items.map((i) => i.title).join(', '),
        order_id: orderData.razorpayOrderId,
        prefill: { email: userEmail },
        theme: { color: '#6D28D9' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch('/api/checkout/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json()) as { ok?: boolean; error?: string };
            if (!verifyRes.ok || !verifyData.ok) {
              setError(verifyData.error || 'Payment verification failed.');
              setLoading(false);
              return;
            }
            clearCart();
            setCompleted(true);
            setLoading(false);
            window.setTimeout(() => {
              router.push('/account');
              router.refresh();
            }, 900);
          } catch {
            setError('Could not confirm payment immediately. Check your /account library shortly.');
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
      setLoading(false);
    }
  };

  if (completed) {
    return (
      <div className="rounded-[24px] border border-[var(--swb-mint-border)] bg-pure p-10 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--swb-mint-bg)] text-[var(--swb-mint)]">
          <CheckIcon size={24} />
        </div>
        <h2 className="mt-4 font-sans text-2xl font-extrabold text-ink">Payment confirmed.</h2>
        <p className="mt-2 text-sm text-charcoal">
          Your releases are unlocked. Redirecting to your Library...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[24px] border border-hairline bg-pure p-10 text-center shadow-[var(--shadow-subtle)]">
        <h2 className="font-sans text-lg font-bold text-ink">Your cart is empty</h2>
        <p className="mt-1 text-sm text-charcoal">Add a paid product from the Store to check out.</p>
        <StudioButton href="/store" variant="ink" className="mt-6">
          Browse Store
          <ArrowRightIcon size={16} />
        </StudioButton>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-card)] sm:p-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <span className="font-mono text-xs font-bold tracking-[0.08em] text-brand-deep uppercase">
          Itemized Summary
        </span>
        <span className="font-mono text-xs text-muted">{userEmail}</span>
      </div>

      <ul className="divide-y divide-hairline py-2">
        {items.map((item) => (
          <li key={item.slug} className="flex items-center justify-between gap-4 py-4">
            <div>
              <div className="font-sans text-sm font-bold text-ink">{item.title}</div>
              <div className="font-mono text-[11px] text-muted">
                {item.version} · {item.platforms.join(', ')} · {item.fileSizeLabel}
              </div>
            </div>
            <span className="font-mono text-sm font-bold text-ink">
              {formatInr(item.priceInr)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-between border-t border-hairline pt-5">
        <span className="text-base font-bold text-ink">Total Payable (INR)</span>
        <span className="font-mono text-2xl font-bold text-ink">{formatInr(totalInr)}</span>
      </div>

      {error && (
        <div className="mt-5 rounded-[12px] border border-[#FECACA] bg-[var(--swb-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--swb-danger)]">
          {error}
        </div>
      )}

      <div className="mt-6">
        <MagneticButton
          type="button"
          variant="violet"
          size="lg"
          className="w-full"
          disabled={loading}
          onClick={handlePayWithRazorpay}
        >
          {loading ? 'Opening Razorpay...' : `Pay ${formatInr(totalInr)} with Razorpay`}
          <ArrowRightIcon size={16} />
        </MagneticButton>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] text-muted">
        <ShieldCheckIcon size={14} className="text-[var(--swb-mint)]" />
        <span>UPI, Cards &amp; Netbanking · Instant Signed R2 Delivery</span>
      </div>
    </div>
  );
}
