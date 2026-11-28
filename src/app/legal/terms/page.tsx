import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: `Terms and Conditions governing services and digital software on ${BRAND.name}.`,
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 lg:py-28">
      <EyebrowPill>LEGAL · LAST UPDATED NOV 2026</EyebrowPill>
      <SplitHeadline
        as="h1"
        size="compact"
        line1="Terms &amp; Conditions"
        line2="for studio &amp; store."
        className="mt-4"
      />
      <div className="prose mt-10 max-w-none text-charcoal prose-headings:font-sans prose-headings:font-bold prose-headings:text-ink prose-a:text-brand-deep">
        <p>
          By accessing {BRAND.website}, purchasing software or playbooks from the SoWeBuild Store,
          or engaging {BRAND.name} for custom engineering services, you agree to these terms.
        </p>
        <h2>1. Digital Store Licenses</h2>
        <p>
          Each paid or free product claimed on <code>/store</code> grants a non-exclusive license
          for your personal or single-business deployment unless a multi-seat commercial agreement
          is executed in writing. Redistribution, resale, or public re-hosting of paid installers
          (<code>.exe</code>, <code>.apk</code>) or playbooks is prohibited.
        </p>
        <h2>2. Account Access &amp; Signed Downloads</h2>
        <p>
          Downloads are delivered via short-lived authenticated Cloudflare R2 links linked to your
          account library. Sharing download URLs or account credentials may result in suspended
          access.
        </p>
        <h2>3. Custom Engineering Services</h2>
        <p>
          Custom software, web apps, and AI engagements initiated through <code>/inquiry</code>{' '}
          are governed by a dedicated written Statement of Work (SOW), milestone schedule, and
          invoice agreement confirming 100% client IP ownership upon full settlement.
        </p>
        <h2>4. Governing Law</h2>
        <p>
          These terms are governed by the laws of India, with exclusive jurisdiction in Mumbai,
          Maharashtra. Questions may be directed to{' '}
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.
        </p>
      </div>
    </article>
  );
}
