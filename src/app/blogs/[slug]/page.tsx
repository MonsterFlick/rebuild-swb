import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRightIcon, DownloadIcon } from '@/components/icons';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { MagneticButton } from '@/components/studio/StudioButton';
import { getBlogBySlug, getPublishedBlogs, loadBlogMdx } from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';

export function generateStaticParams() {
  return getPublishedBlogs(false).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug, false);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blogs/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      url: `/blogs/${post.slug}`,
      ...(post.coverImage ? { images: [{ url: post.coverImage, alt: post.title }] } : {}),
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug, false);
  if (!post) notFound();

  const MdxContent = await loadBlogMdx(post.slug);
  if (!MdxContent) notFound();

  const allBlogs = getPublishedBlogs(false);
  const relatedBlogs = allBlogs
    .filter((b) => b.slug !== post.slug)
    .map((b) => ({
      post: b,
      overlap: b.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap || Number(b.post.featured) - Number(a.post.featured))
    .slice(0, 3)
    .map((entry) => entry.post);

  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const articleUrl = `${baseUrl}/blogs/${post.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        image: `${baseUrl}${post.coverImage || '/brand/og-default.png'}`,
        url: articleUrl,
        mainEntityOfPage: articleUrl,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt || post.publishedAt,
        author: {
          '@type': 'Person',
          '@id': `${baseUrl}/founder#person`,
          name: BRAND.founder,
          url: `${baseUrl}/founder`,
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${baseUrl}/#organization`,
          name: BRAND.name,
          url: baseUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${baseUrl}/blogs` },
          { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
        ],
      },
    ],
  };

  return (
    <SectionPageShell
      eyebrow={`${post.type.toUpperCase()} · ${post.readingTime.toUpperCase()}`}
      brandWords={[post.title]}
      highlightWords={[]}
      description={post.description}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4 font-mono text-xs text-muted">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 font-bold text-brand-deep hover:underline"
          >
            <ArrowRightIcon size={14} className="rotate-180" />
            All Guides
          </Link>
          <span>
            By{' '}
            <Link href="/founder" className="font-bold text-ink hover:underline">
              {BRAND.founder}
            </Link>{' '}
            · {post.publishedAt}
          </span>
        </div>

        <article className="prose prose-slate max-w-none rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)] prose-headings:font-sans prose-headings:font-extrabold prose-headings:tracking-[-0.02em] prose-headings:text-ink prose-p:text-charcoal prose-a:text-brand-deep prose-strong:text-ink sm:p-10">
          {post.coverImage && (
            <div className="not-prose mb-8 overflow-hidden rounded-[18px] border border-hairline bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImage}
                alt={post.title}
                width={1200}
                height={675}
                className="h-auto w-full object-cover"
              />
            </div>
          )}
          <MdxContent />
        </article>

        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[22px] border border-hairline bg-paper p-6 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              WEBSITE DEVELOPMENT PACKAGE
            </span>
            <h2 className="mt-1 font-sans text-lg font-extrabold text-ink">
              ₹40,000 for 3 Full Years (Domain, Hosting, CRM, SEO, AEO &amp; GEO)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton href="/services/website-development" variant="ink" size="sm">
              View Package
              <ArrowRightIcon size={14} />
            </MagneticButton>
            <a
              href="/packages/Website_Development_Package_40k.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-pure px-4 font-mono text-xs font-bold text-ink hover:border-brand/50"
            >
              <DownloadIcon size={14} />
              PDF
            </a>
          </div>
        </div>

        {relatedBlogs.length > 0 && (
          <section className="mt-12 border-t border-hairline pt-10">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                  KEEP READING
                </span>
                <h2 className="mt-1 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Related Guides
                </h2>
              </div>
              <Link
                href="/work/fertisure"
                className="font-mono text-xs font-bold text-brand-deep hover:underline"
              >
                See Case Study: FertiSure -&gt;
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {relatedBlogs.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blogs/${item.slug}`}
                  className="group flex flex-col justify-between rounded-[18px] border border-hairline bg-pure p-5 shadow-[var(--shadow-subtle)] transition-colors hover:border-brand/50"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold text-muted uppercase">
                      {item.readingTime}
                    </span>
                    <h3 className="mt-2 font-sans text-sm font-extrabold leading-snug text-ink group-hover:text-brand-deep">
                      {item.title}
                    </h3>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-brand-deep">
                    Read
                    <ArrowRightIcon size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </SectionPageShell>
  );
}
