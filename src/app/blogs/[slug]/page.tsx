import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { MagneticButton } from '@/components/studio/StudioButton';
import { TableOfContents } from '@/components/blogs/TableOfContents';
import { ProductCard, ToolEmbed } from '@/components/mdx/MdxComponents';
import { ArrowRightIcon } from '@/components/icons';
import { getBlogBySlug, getPublishedBlogs, loadBlogMdx } from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';
import { formatDate } from '@/lib/utils';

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
  if (!post) return { title: 'Post Not Found' };

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [BRAND.founder],
      tags: post.tags,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = getPublishedBlogs(false);
  const currentIndex = posts.findIndex((p) => p.slug === slug);
  const post = currentIndex >= 0 ? posts[currentIndex] : undefined;
  const MdxBody = await loadBlogMdx(slug);

  if (!post || !MdxBody) notFound();

  const prevPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : undefined;
  const nextPost = currentIndex > 0 ? posts[currentIndex - 1] : undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': post.type === 'guide' ? 'TechArticle' : 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      '@type': 'Person',
      name: BRAND.founder,
      url: BRAND.founderUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: BRAND.name,
      url: publicEnv.NEXT_PUBLIC_SITE_URL,
    },
    mainEntityOfPage: `${publicEnv.NEXT_PUBLIC_SITE_URL}/blogs/${post.slug}`,
  };

  return (
    <article className="py-16 lg:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.08em] text-brand-deep uppercase hover:underline"
            >
              &larr; All Blogs &amp; Guides
            </Link>

            <header className="mt-6 border-b border-hairline pb-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <EyebrowPill>{post.type}</EyebrowPill>
                <span className="font-mono text-xs text-muted">
                  {formatDate(post.publishedAt)}
                </span>
                <span className="font-mono text-xs text-muted">·</span>
                <span className="font-mono text-xs text-muted">{post.readingTime}</span>
              </div>

              <h1 className="mt-5 font-sans text-[clamp(2rem,3.6vw,3rem)] leading-[1.1] font-extrabold tracking-[-0.035em] text-ink">
                {post.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-charcoal">{post.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-hairline bg-pure px-3 py-1 font-mono text-[11px] font-medium text-charcoal"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </header>

            <div className="prose prose-lg mt-10 max-w-[68ch] text-[18px] leading-[1.7] text-charcoal prose-headings:scroll-mt-24 prose-headings:font-sans prose-headings:font-bold prose-headings:tracking-[-0.025em] prose-headings:text-ink prose-a:text-brand-deep prose-strong:text-ink">
              <MdxBody />
            </div>

            {post.relatedToolSlug && (
              <div className="mt-10 max-w-[68ch]">
                <ToolEmbed slug={post.relatedToolSlug} />
              </div>
            )}

            {post.relatedProductSlug && (
              <div className="mt-6 max-w-[68ch]">
                <ProductCard slug={post.relatedProductSlug} />
              </div>
            )}

            {/* Quiet Bottom Inquiry CTA */}
            <div className="mt-14 flex max-w-[68ch] flex-col items-start justify-between gap-5 rounded-[22px] border border-hairline bg-paper p-7 sm:flex-row sm:items-center">
              <div>
                <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
                  WORK WITH SOWEBUILD
                </span>
                <h2 className="mt-1 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Need help shipping this in production?
                </h2>
              </div>
              <MagneticButton href="/inquiry" variant="ink" size="sm">
                Start an Inquiry
                <ArrowRightIcon size={14} />
              </MagneticButton>
            </div>

            {/* Previous / Next Navigation */}
            {(prevPost || nextPost) && (
              <nav className="mt-12 grid max-w-[68ch] gap-4 border-t border-hairline pt-8 sm:grid-cols-2">
                {prevPost ? (
                  <Link
                    href={`/blogs/${prevPost.slug}`}
                    className="rounded-[16px] border border-hairline bg-pure p-4 transition-colors hover:border-brand/50"
                  >
                    <span className="font-mono text-[10px] font-bold text-muted uppercase">
                      &larr; Previous
                    </span>
                    <div className="mt-1 font-sans text-sm font-bold text-ink">
                      {prevPost.title}
                    </div>
                  </Link>
                ) : (
                  <div />
                )}
                {nextPost && (
                  <Link
                    href={`/blogs/${nextPost.slug}`}
                    className="rounded-[16px] border border-hairline bg-pure p-4 text-right transition-colors hover:border-brand/50"
                  >
                    <span className="font-mono text-[10px] font-bold text-muted uppercase">
                      Next &rarr;
                    </span>
                    <div className="mt-1 font-sans text-sm font-bold text-ink">
                      {nextPost.title}
                    </div>
                  </Link>
                )}
              </nav>
            )}
          </div>

          <TableOfContents headings={post.headings} />
        </div>
      </div>
    </article>
  );
}
