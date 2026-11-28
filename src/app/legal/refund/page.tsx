import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: `Refund and Cancellation Policy for digital products and services at ${BRAND.name}.`,
};

export default function RefundPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 lg:py-28">
      <EyebrowPill>LEGAL · LAST UPDATED NOV 2026</EyebrowPill>
      <SplitHeadline
        as="h1"
        size="compact"
        line1="Refund &amp; Cancellation"
        line2="transparent policy."
        className="mt-4"
      />
      <div className="prose mt-10 max-w-none text-charcoal prose-headings:font-sans prose-headings:font-bold prose-headings:text-ink prose-a:text-brand-deep">
        <h2>1. Digital Software &amp; Ebooks (/store)</h2>
        <p>
          Because software installers (<code>.exe</code>, <code>.apk</code>) and digital playbooks
          are unlocked immediately upon payment confirmation, purchases are generally
          non-refundable once the binary has been downloaded.
        </p>
        <p>
          However, we gladly issue a <strong>full refund within 7 days of purchase</strong> if:
        </p>
        <ul>
          <li>You experienced a duplicate charge or Razorpay payment capture error.</li>
          <li>
            The product has not been downloaded yet and you request cancellation within 48 hours.
          </li>
          <li>
            A reproducible critical defect prevents the software from running on a supported
            operating system listed on its product page and our team cannot resolve it within 5
            business days.
          </li>
        </ul>
        <h2>2. Processing Time</h2>
        <p>
          Approved refunds are initiated back to your original Razorpay payment method within 3
          business days and typically settle in 5 to 7 business days depending on your bank or UPI
          provider.
        </p>
        <h2>3. Requesting Support or a Refund</h2>
        <p>
          Email your Order ID and account email to{' '}
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> or message {BRAND.whatsappDisplay}.
        </p>
      </div>
    </article>
  );
}
