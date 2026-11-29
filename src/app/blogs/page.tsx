import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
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
    <SectionPageShell
      eyebrow="BLOGS & GUIDES · WEEKLY ENGINEERING"
      brandWords={['Engineering', 'guides']}
      highlightWords={['written', 'by', 'builders']}
      description="Architecture blueprints, production notes, and edge-native deep dives."
    >
      <Suspense fallback={<div className="h-64 rounded-[20px] border border-hairline bg-pure" />}>
        <BlogsHub posts={posts} />
      </Suspense>
    </SectionPageShell>
  );
}
