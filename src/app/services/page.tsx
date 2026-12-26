import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRightIcon, CheckIcon, DownloadIcon } from '@/components/icons';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { BentoCard } from '@/components/studio/Surfaces';
import { StudioButton } from '@/components/studio/StudioButton';
import { SERVICE_PACKAGES } from '@/content/services/packages';
import { publicEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Services & Packages',
  description:
    'Transparent 3-year website development, SEO, AEO, GEO, lead CRM, and custom software packages engineered by SoWeBuild in Mumbai.',
  alternates: {
    canonical: '/services',
  },
};

export default function ServicesPage() {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'SoWeBuild Services & Packages',
        url: `${baseUrl}/services`,
        description: metadata.description,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${baseUrl}/services` },
        ],
      },
    ],
  };

  return (
    <SectionPageShell
      eyebrow="SERVICES & PACKAGES · DIRECT TO ENGINEERING"
      backHref="/"
      backLabel="Back to Home"
      brandWords={['Built', 'to', 'rank']}
      highlightWords={['zero', 'hidden', 'fees']}
      description="Clear, all-inclusive engineering packages built for speed, search visibility, and real customer inquiries."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {SERVICE_PACKAGES.map((pkg) => (
          <BentoCard key={pkg.slug} className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-hairline bg-lilac px-3 py-1 font-mono text-[10px] font-bold tracking-[0.08em] text-brand-deep uppercase">
                  {pkg.durationLabel}
                </span>
                <span className="font-mono text-lg font-extrabold text-ink">
                  {pkg.priceDisplay}
                </span>
              </div>

              <h2 className="mt-5 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
                {pkg.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal">{pkg.aeoAnswer}</p>

              <ul className="mt-6 space-y-2.5 border-t border-hairline pt-5 text-sm text-ink">
                {pkg.modules.map((mod) => (
                  <li key={mod.title} className="flex items-start gap-2.5">
                    <CheckIcon size={16} className="mt-0.5 shrink-0 text-[var(--swb-mint)]" />
                    <span>
                      <strong>{mod.title}:</strong> {mod.points[0]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
              <StudioButton href={`/services/${pkg.slug}`} variant="ink" size="sm">
                View Full Package
                <ArrowRightIcon size={14} />
              </StudioButton>
              <a
                href={pkg.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-paper px-4 font-mono text-xs font-bold text-ink transition-colors hover:border-brand/50 hover:bg-lilac"
              >
                <DownloadIcon size={14} />
                Package PDF
              </a>
            </div>
          </BentoCard>
        ))}

        <BentoCard className="flex flex-col justify-between bg-paper/75 p-6 sm:p-8">
          <div>
            <span className="rounded-full border border-hairline bg-pure px-3 py-1 font-mono text-[10px] font-bold tracking-[0.08em] text-charcoal uppercase">
              CUSTOM ENGINEERING
            </span>
            <h2 className="mt-5 font-sans text-2xl font-extrabold tracking-[-0.02em] text-ink">
              Need Custom Software, SaaS, or AI Automation?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal">
              For multi-vendor portals, e-commerce platforms, desktop GST/inventory apps, or custom
              AI and WhatsApp workflows, share your brief directly with our engineering team.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
            <StudioButton href="/inquiry" variant="violet" size="sm">
              Request Custom Quote
              <ArrowRightIcon size={14} />
            </StudioButton>
            <Link
              href="/blogs"
              className="font-mono text-xs font-bold text-brand-deep hover:underline"
            >
              Read Service Guides &rarr;
            </Link>
          </div>
        </BentoCard>
      </div>
    </SectionPageShell>
  );
}
