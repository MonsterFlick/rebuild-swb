import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { ShowcaseFrame } from '@/components/studio/Surfaces';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { WorkArtwork } from '@/components/work/WorkArtwork';
import { ArrowRightIcon, ArrowUpRightIcon } from '@/components/icons';
import { getWorkCaseBySlug, getWorkCases, loadWorkMdx } from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';

export function generateStaticParams() {
  return getWorkCases().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkCaseBySlug(slug);
  if (!item) return { title: 'Case Study Not Found' };
  return {
    title: item.title,
    description: item.summary,
    alternates: {
      canonical: `/work/${item.slug}`,
    },
  };
}

export default async function WorkCaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getWorkCaseBySlug(slug);
  const MdxBody = await loadWorkMdx(slug);

  if (!item || !MdxBody) notFound();

  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const workUrl = `${baseUrl}/work/${item.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        name: item.title,
        description: item.summary,
        url: workUrl,
        datePublished: String(item.year),
        creator: {
          '@type': 'Organization',
          '@id': `${baseUrl}/#organization`,
          name: BRAND.name,
          url: baseUrl,
        },
        keywords: item.stack.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Work', item: `${baseUrl}/work` },
          { '@type': 'ListItem', position: 3, name: item.title, item: workUrl },
        ],
      },
    ],
  };

  const words = item.title.split(' ');
  const splitPoint = Math.max(1, Math.ceil(words.length / 2));
  const line1 = words.slice(0, splitPoint).join(' ');
  const line2 = words.slice(splitPoint).join(' ') || item.category;

  return (
    <article className="py-16 lg:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <Link
          href="/work"
          className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.08em] text-brand-deep uppercase hover:underline"
        >
          &larr; Back to Work
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <EyebrowPill>
            {item.category} · {item.year}
          </EyebrowPill>
          <span className="font-mono text-xs text-muted">{item.client}</span>
        </div>

        <SplitHeadline as="h1" size="section" line1={line1} line2={line2} className="mt-4" />
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-charcoal">{item.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {item.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-hairline bg-pure px-3 py-1 font-mono text-xs font-medium text-charcoal"
            >
              {tech}
            </span>
          ))}
          {item.liveUrl && (
            <StudioButton href={item.liveUrl} external variant="outline" size="sm">
              Live Preview
              <ArrowUpRightIcon size={14} />
            </StudioButton>
          )}
        </div>

        {item.metrics.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {item.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[18px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)]"
              >
                <div className="font-mono text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
                  {metric.value}
                </div>
                <div className="mt-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <ShowcaseFrame elevated className="mt-10">
          <div className="aspect-[16/9] w-full">
            <WorkArtwork variant={item.coverImage} />
          </div>
        </ShowcaseFrame>

        <div className="prose prose-lg mx-auto mt-14 max-w-[68ch] text-charcoal prose-headings:font-sans prose-headings:font-bold prose-headings:tracking-[-0.025em] prose-headings:text-ink prose-a:text-brand-deep prose-strong:text-ink">
          <MdxBody />
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[24px] border border-hairline bg-paper p-8 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              CUSTOM ENGINEERING
            </span>
            <h2 className="mt-1.5 font-sans text-2xl font-extrabold tracking-[-0.03em] text-ink">
              Want something similar built?
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              Share your target scope and get a direct response within 24 hours.
            </p>
          </div>
          <MagneticButton href={`/inquiry?ref=${encodeURIComponent(item.slug)}`} variant="ink">
            Start an Inquiry
            <ArrowRightIcon size={16} />
          </MagneticButton>
        </div>
      </div>
    </article>
  );
}
