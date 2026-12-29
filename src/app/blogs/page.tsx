import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRightIcon } from '@/components/icons';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { BentoCard } from '@/components/studio/Surfaces';
import { getPublishedBlogs } from '@/lib/content';
import { publicEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Service Guides & Engineering Blogs',
  description:
    'Plain-English guides on website pricing in India, SEO, AEO, GEO, PageSpeed optimization, and lead generation systems from SoWeBuild.',
  alternates: {
    canonical: '/blogs',
  },
};

export default function BlogsPage() {
  const posts = getPublishedBlogs(false);
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'SoWeBuild Service Guides & Blogs',
    url: `${baseUrl}/blogs`,
    description: metadata.description,
  };

  return (
    <SectionPageShell
      eyebrow="GUIDES & BLOGS · SEO, AEO & GEO"
      brandWords={['Practical', 'guides']}
      highlightWords={['plain', 'English']}
      description="Clear breakdowns on website pricing, search visibility, AI recommendations, and fast lead-generating builds."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blogs/${post.slug}`} className="group block">
            <BentoCard className="flex h-full flex-col justify-between overflow-hidden p-0">
              <div>
                {post.coverImage && (
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-hairline bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="p-6 pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
                      {post.type}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-muted">
                      {post.readingTime}
                    </span>
                  </div>
                  <h2 className="mt-4 font-sans text-lg font-extrabold tracking-[-0.02em] text-ink group-hover:text-brand-deep">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal">{post.description}</p>
                </div>
              </div>

              <div className="mx-6 mt-6 mb-6 flex items-center justify-between border-t border-hairline pt-4 font-mono text-xs font-bold text-brand-deep">
                <span>READ GUIDE</span>
                <ArrowRightIcon size={16} />
              </div>
            </BentoCard>
          </Link>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[22px] border border-hairline bg-paper p-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-brand-deep uppercase">
            FEATURED SERVICE PACKAGE
          </span>
          <p className="mt-1 font-sans text-base font-bold text-ink">
            Website Development Package: ₹40,000 for 3 Full Years (SEO + AEO + GEO + CRM included)
          </p>
        </div>
        <Link
          href="/services/website-development"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-mono text-xs font-bold text-alabaster transition-colors hover:bg-brand-deep"
        >
          View Package
          <ArrowRightIcon size={14} />
        </Link>
      </div>
    </SectionPageShell>
  );
}
