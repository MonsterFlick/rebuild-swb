import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  MessageCircleIcon,
} from '@/components/icons';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { StudioAccordion } from '@/components/studio/StudioAccordion';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { getServiceBySlug, SERVICE_PACKAGES } from '@/content/services/packages';
import { getPublishedBlogs } from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';

export function generateStaticParams() {
  return SERVICE_PACKAGES.map((pkg) => ({ slug: pkg.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = getServiceBySlug(slug);
  if (!pkg) return { title: 'Service Not Found' };

  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const pageUrl = `${baseUrl}/services/${pkg.slug}`;
  const ogImageUrl =
    pkg.slug === 'website-development'
      ? `${baseUrl}/brand/og-website-development.jpg`
      : `${baseUrl}/brand/og-default.png`;
  const ogImageType =
    pkg.slug === 'website-development' ? 'image/jpeg' : 'image/png';
  const title = `${pkg.name} | ${BRAND.name}`;

  return {
    title: `${pkg.shortTitle} Package (${pkg.priceDisplay} for 3 Years)`,
    description: pkg.aeoAnswer,
    alternates: {
      canonical: `/services/${pkg.slug}`,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: BRAND.name,
      title,
      description: pkg.aeoAnswer,
      url: pageUrl,
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: ogImageType,
          alt: `${pkg.name} — ${BRAND.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: pkg.aeoAnswer,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${pkg.name} — ${BRAND.name}`,
        },
      ],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = getServiceBySlug(slug);
  if (!pkg) notFound();

  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const pageUrl = `${baseUrl}/services/${pkg.slug}`;
  const allPosts = getPublishedBlogs(false);
  const relatedPosts = allPosts.filter((p) => pkg.relatedBlogSlugs.includes(p.slug));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        name: pkg.name,
        serviceType: 'Website Development, SEO, AEO & GEO',
        provider: {
          '@type': 'Organization',
          '@id': `${baseUrl}/#organization`,
          name: BRAND.name,
          url: baseUrl,
        },
        areaServed: ['India', 'Worldwide'],
        description: pkg.aeoAnswer,
        offers: {
          '@type': 'Offer',
          price: String(pkg.priceNumericInr),
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
          url: pageUrl,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: pkg.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${baseUrl}/services` },
          { '@type': 'ListItem', position: 3, name: pkg.shortTitle, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <SectionPageShell
      eyebrow={`SERVICE PACKAGE · ${pkg.docCode}`}
      backHref="/services"
      backLabel="All Services"
      brandWords={['Website', 'Package']}
      highlightWords={[pkg.priceDisplay, 'for', '3', 'years']}
      description={pkg.aeoAnswer}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="space-y-12">
        {/* Top Action & Stats Bar */}
        <div className="rounded-[24px] border border-hairline bg-ink p-6 text-alabaster shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-soft uppercase">
                WHY ₹40,000 FOR 3 YEARS?
              </span>
              <h2 className="mt-2 font-sans text-2xl font-extrabold tracking-[-0.02em] text-pure sm:text-3xl">
                {pkg.headline} {pkg.subheadline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-alabaster/80">
                Most agencies charge ₹20,000 to ₹30,000 for just 1 year. Here you get 3 full years
                of domain, hosting, SSL, CRM, SEO/AEO/GEO, backlinks, and a 1-week fix guarantee.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={pkg.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`${pkg.pdfLabel} (opens in a new tab)`}
                aria-label={`${pkg.pdfLabel} (opens in a new tab)`}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-pure px-5 font-sans text-sm font-bold text-ink transition-transform hover:-translate-y-0.5"
              >
                <DownloadIcon size={16} />
                {pkg.pdfLabel}
              </a>
              <StudioButton href={BRAND.whatsappHref} external variant="whatsapp" size="md">
                <MessageCircleIcon size={16} />
                WhatsApp Us
              </StudioButton>
            </div>
          </div>

          <div className="mt-7 grid gap-3 border-t border-hairline-dark pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {pkg.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[16px] border border-hairline-dark bg-ink-elevated px-4 py-3.5"
              >
                <div className="font-mono text-xl font-extrabold text-brand-soft">{stat.value}</div>
                <div className="mt-0.5 text-xs text-alabaster/75">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 1-Year vs 3-Year Comparison Table */}
        <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)] sm:p-8">
          <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            TRANSPARENT COMPARISON
          </span>
          <h2 className="mt-1 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
            Typical 1-Year Agency vs SoWeBuild 3-Year Package
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-hairline font-mono text-[11px] font-bold text-muted uppercase">
                  <th className="py-3 pr-4">Included Item</th>
                  <th className="py-3 pr-4">Typical Agency</th>
                  <th className="py-3 text-brand-deep">SoWeBuild (₹40,000 / 3 Years)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline-light">
                {pkg.comparisonRows.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-3.5 pr-4 font-semibold text-ink">{row.feature}</td>
                    <td className="py-3.5 pr-4 text-charcoal">{row.typicalAgency}</td>
                    <td className="py-3.5 font-semibold text-[var(--swb-mint)]">{row.sowebuild}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4 Included Modules */}
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            COMPLETE DELIVERABLES
          </span>
          <h2 className="mt-1 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
            Everything Included in Your ₹40,000 Package
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {pkg.modules.map((mod) => (
              <div
                key={mod.title}
                className="rounded-[22px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-sans text-lg font-extrabold text-ink">{mod.title}</h3>
                  <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
                    {mod.badge}
                  </span>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-charcoal">
                  {mod.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckIcon size={16} className="mt-0.5 shrink-0 text-[var(--swb-mint)]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* SEO / AEO / GEO Plain-English Explainer */}
        <div className="rounded-[24px] border border-hairline bg-paper p-6 sm:p-8">
          <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            BUILT FOR MODERN SEARCH
          </span>
          <h2 className="mt-1 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
            What Are SEO, AEO &amp; GEO?
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {pkg.searchPillars.map((pillar) => (
              <div key={pillar.tag} className="rounded-[18px] border border-hairline bg-pure p-5">
                <span className="font-mono text-[11px] font-bold text-brand-deep uppercase">
                  {pillar.tag}
                </span>
                <h3 className="mt-2 font-sans text-base font-bold text-ink">{pillar.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Real Client Search Console Proof */}
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            GOOGLE SEARCH CONSOLE PROOF (28 DAYS)
          </span>
          <h2 className="mt-1 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
            Real Client Websites Earning Page-1 Google Visibility
          </h2>

          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {pkg.caseProofs.map((proof) => (
              <div
                key={proof.title}
                className="rounded-[22px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-sans text-lg font-extrabold text-ink">{proof.title}</h3>
                    <p className="text-xs text-muted">{proof.subtitle}</p>
                  </div>
                  <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
                    {proof.badge}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {proof.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-[12px] border border-hairline bg-alabaster px-3 py-2"
                    >
                      <div className="font-mono text-base font-extrabold text-brand-deep">
                        {m.value}
                      </div>
                      <div className="font-mono text-[9px] font-bold text-muted uppercase">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex aspect-[16/6] items-center justify-center overflow-hidden rounded-[12px] border border-hairline bg-alabaster p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proof.gscImage}
                    alt={`${proof.title} Google Search Console 28-day report`}
                    width={1200}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>

                <p className="mt-4 text-xs leading-relaxed text-charcoal">{proof.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* PageSpeed Proof */}
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            GOOGLE PAGESPEED INSIGHTS PROOF
          </span>
          <h2 className="mt-1 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
            98 to 100 Speed &amp; 100 SEO Across Live Production Sites
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {pkg.speedProofs.map((sp) => (
              <div
                key={sp.domain}
                className="rounded-[20px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-sans text-sm font-extrabold text-ink">{sp.domain}</span>
                  <span className="rounded-full border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--swb-mint)] uppercase">
                    {sp.device}
                  </span>
                </div>
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[12px] border border-hairline bg-alabaster p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sp.image}
                    alt={`${sp.domain} PageSpeed Insights report`}
                    width={900}
                    height={1000}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-charcoal">{sp.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Terms & Related Guides */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-[22px] border border-hairline bg-pure p-6 lg:col-span-6">
            <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              TERMS &amp; SCOPE BOUNDARIES
            </span>
            <ul className="mt-4 space-y-2.5 text-sm text-charcoal">
              {pkg.terms.map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          {relatedPosts.length > 0 && (
            <div className="rounded-[22px] border border-hairline bg-paper p-6 lg:col-span-6">
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                RELATED GUIDES
              </span>
              <div className="mt-4 space-y-3">
                {relatedPosts.map((post) => (
                  <Link
                    key={post.slug}
                    href={`/blogs/${post.slug}`}
                    className="block rounded-[14px] border border-hairline bg-pure p-4 transition-colors hover:border-brand/50"
                  >
                    <div className="font-sans text-sm font-bold text-ink">{post.title}</div>
                    <p className="mt-1 text-xs text-charcoal">{post.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* FAQ */}
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            PLAIN-ENGLISH FAQ
          </span>
          <h2 className="mt-1 mb-5 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
            Simple Answers Before You Start
          </h2>
          <StudioAccordion
            items={pkg.faqs.map((item, idx) => ({
              id: `svc-faq-${idx}`,
              title: item.q,
              content: item.a,
            }))}
          />
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col items-start justify-between gap-5 rounded-[24px] border border-hairline bg-paper p-7 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              READY TO LAUNCH?
            </span>
            <h2 className="mt-1 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
              Start your 3-year website build with zero hidden fees.
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              Direct engineering reply within 24 hours on WhatsApp or via project brief.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton href="/inquiry?ref=website-development" variant="ink" size="sm">
              Start a Project
              <ArrowRightIcon size={14} />
            </MagneticButton>
            <a
              href={pkg.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Download Package PDF (opens in a new tab)"
              aria-label="Download Package PDF (opens in a new tab)"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-hairline bg-pure px-4 font-mono text-xs font-bold text-ink transition-colors hover:border-brand/50"
            >
              <DownloadIcon size={14} />
              Package PDF
            </a>
          </div>
        </div>
      </div>
    </SectionPageShell>
  );
}
