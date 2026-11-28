import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `Privacy Policy for ${BRAND.name} (${BRAND.website}).`,
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 lg:py-28">
      <EyebrowPill>LEGAL · LAST UPDATED NOV 2026</EyebrowPill>
      <SplitHeadline
        as="h1"
        size="compact"
        line1="Privacy Policy"
        line2="and data stewardship."
        className="mt-4"
      />
      <div className="prose mt-10 max-w-none text-charcoal prose-headings:font-sans prose-headings:font-bold prose-headings:text-ink prose-a:text-brand-deep">
        <p>
          {BRAND.name}, operated by {BRAND.founder} in {BRAND.location}, respects your privacy.
          This policy describes what information we collect when you use {BRAND.website}, submit a
          project inquiry, use our browser tools, or download products from the SoWeBuild Store.
        </p>
        <h2>1. Information We Collect</h2>
        <ul>
          <li>
            <strong>Account &amp; Store Purchases:</strong> Email address, display name, order
            metadata, and product entitlements stored in Supabase PostgreSQL so you can access
            your library and future software updates.
          </li>
          <li>
            <strong>Project Inquiries:</strong> Contact details and project briefs you voluntarily
            submit through <code>/inquiry</code>.
          </li>
          <li>
            <strong>Payment Processing:</strong> Paid transactions are processed securely by
            Razorpay. {BRAND.name} never stores card numbers, CVVs, or UPI PINs on our servers.
          </li>
          <li>
            <strong>Browser Tools (/tools):</strong> Utilities such as the QR Code Maker run 100%
            locally in your browser. Inputs entered into browser tools are not transmitted to or
            stored on our servers.
          </li>
        </ul>
        <h2>2. Security &amp; Download Logs</h2>
        <p>
          We record a non-reversible SHA-256 hash of request IP addresses for rate limiting
          inquiries and auditing signed Cloudflare R2 release downloads.
        </p>
        <h2>3. Contact &amp; Data Deletion</h2>
        <p>
          To request access, correction, or deletion of your account or inquiry records, email{' '}
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> or contact us via WhatsApp at{' '}
          {BRAND.whatsappDisplay}.
        </p>
      </div>
    </article>
  );
}
