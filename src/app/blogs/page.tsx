import type { Metadata } from 'next';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { BlogsHub } from '@/components/blogs/BlogsHub';
import { getPublishedBlogs } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Blogs & Guides',
  description:
    'Engineering notes, interactive technical guides, and architecture deep dives written by the builders at SoWeBuild.',
};

export default function BlogsPage() {
  const posts = getPublishedBlogs(false);

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <EyebrowPill>BLOGS &amp; GUIDES · WEEKLY ENGINEERING</EyebrowPill>
          <SplitHeadline
            as="h1"
            size="section"
            line1="Engineering notes."
            line2="Written by the builders."
            className="mt-4"
          />
        </div>

        <BlogsHub posts={posts} />
      </div>
    </section>
  );
}
