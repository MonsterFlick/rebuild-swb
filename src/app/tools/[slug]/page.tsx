import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRightIcon, ShieldCheckIcon, StudioIconByKey } from '@/components/icons';
import { StudioAccordion } from '@/components/studio/StudioAccordion';
import { MagneticButton } from '@/components/studio/StudioButton';
import { BentoCard } from '@/components/studio/Surfaces';
import { QrMakerTool } from '@/components/tools/qr-maker/QrMakerTool';
import { WhatsAppLinkTool } from '@/components/tools/whatsapp/WhatsAppLinkTool';
import { JsonFormatterTool } from '@/components/tools/json-formatter/JsonFormatterTool';
import { SocialPreviewStudio } from '@/components/tools/social-preview/SocialPreviewStudio';
import { getToolBySlug, getVisibleTools } from '@/tools/registry';
import { publicEnv } from '@/env';

export function generateStaticParams() {
  return getVisibleTools().map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.hidden) return { title: 'Tool Not Found' };
  return {
    title: `${tool.name} - Free Online Tool`,
    description: tool.shortDescription,
    keywords: tool.keywords,
    alternates: {
      canonical: `/tools/${tool.slug}`,
    },
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.hidden) notFound();

  const relatedTools = getVisibleTools().filter((t) => t.slug !== tool.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web Browser',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/tools/${tool.slug}`,
    description: tool.shortDescription,
  };

  return (
    <section className="pt-20 pb-24 lg:pt-24 lg:pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <nav className="font-mono text-xs text-muted">
              <Link href="/tools" className="text-brand-deep hover:underline">
                Tools
              </Link>
              <span className="mx-2">/</span>
              <span>{tool.name}</span>
            </nav>
            <h1 className="mt-2 font-sans text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              {tool.name}
            </h1>
            <p className="mt-1.5 text-base text-charcoal">{tool.shortDescription}</p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--swb-mint-border)] bg-[var(--swb-mint-bg)] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--swb-mint)]">
            <ShieldCheckIcon size={14} />
            <span>Runs 100% locally in your browser</span>
          </div>
        </div>

        {/* Studio Workspace */}
        {tool.slug === 'qr-maker' ? (
          <QrMakerTool />
        ) : tool.slug === 'whatsapp-link-generator' ? (
          <WhatsAppLinkTool />
        ) : tool.slug === 'social-preview' ? (
          <SocialPreviewStudio />
        ) : (
          <div className="rounded-[24px] border border-hairline bg-pure p-5 shadow-[var(--shadow-card)] sm:p-8">
            {tool.slug === 'json-formatter' && <JsonFormatterTool />}
          </div>
        )}

        {/* Below-the-Fold 3-Step Usage Strip */}
        <div className="mt-16 grid gap-4 sm:grid-cols-3">
          {tool.steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-[18px] border border-hairline bg-pure p-5"
            >
              <span className="font-mono text-xs font-bold text-brand-deep">
                STEP 0{index + 1}
              </span>
              <h2 className="mt-2 font-sans text-base font-bold text-ink">{step.title}</h2>
              <p className="mt-1 text-sm text-charcoal">{step.detail}</p>
            </div>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="mt-14">
          <h2 className="mb-4 font-sans text-xl font-bold tracking-[-0.02em] text-ink">
            Frequently Asked Questions
          </h2>
          <StudioAccordion
            items={tool.faq.map((entry, idx) => ({
              id: `faq-${idx}`,
              title: entry.q,
              content: entry.a,
            }))}
          />
        </div>

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-4 font-sans text-xl font-bold tracking-[-0.02em] text-ink">
              More Local Browser Tools
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/tools/${rel.slug}`}
                  data-cursor-label="Launch"
                  className="block"
                >
                  <BentoCard className="flex items-center gap-4 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-hairline bg-lilac text-brand-deep">
                      <StudioIconByKey iconKey={rel.iconKey} size={18} />
                    </div>
                    <div>
                      <div className="font-sans text-sm font-bold text-ink">{rel.name}</div>
                      <div className="text-xs text-charcoal">{rel.shortDescription}</div>
                    </div>
                  </BentoCard>
                </Link>
              ))}
            </div>
          </div>
        )}
        {/* Studio Conversion Strip for Tool Visitors */}
        <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[22px] border border-hairline bg-paper p-7 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              CUSTOM SOFTWARE STUDIO
            </span>
            <h2 className="mt-1 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
              Need a custom web tool or internal software built?
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              We build fast, tailored web apps, business systems, and automations directly for teams.
            </p>
          </div>
          <MagneticButton href={`/inquiry?ref=${encodeURIComponent(tool.slug)}`} variant="ink" size="sm">
            Start a Project
            <ArrowRightIcon size={14} />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
