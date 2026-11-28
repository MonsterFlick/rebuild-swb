import {
  ALL_BLOG_POSTS,
  ALL_WORK_CASES,
  BLOG_MDX_LOADERS,
  STORE_NOTE_MDX_LOADERS,
  WORK_MDX_LOADERS,
  type BlogPostMeta,
  type WorkCaseMeta,
} from '@/content/_generated/manifest';

export type { BlogPostMeta, WorkCaseMeta };

export function getWorkCases(): WorkCaseMeta[] {
  return ALL_WORK_CASES;
}

export function getFeaturedWorkCases(): WorkCaseMeta[] {
  return ALL_WORK_CASES.filter((item) => item.featured).slice(0, 3);
}

export function getWorkCaseBySlug(slug: string): WorkCaseMeta | undefined {
  return ALL_WORK_CASES.find((item) => item.slug === slug);
}

export async function loadWorkMdx(slug: string) {
  const loader = WORK_MDX_LOADERS[slug];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}

export function filterPublishedBlogs(
  posts: BlogPostMeta[],
  includeDrafts = false
): BlogPostMeta[] {
  return posts.filter((post) => includeDrafts || !post.draft);
}

export function getPublishedBlogs(includeDrafts = false): BlogPostMeta[] {
  return filterPublishedBlogs(ALL_BLOG_POSTS, includeDrafts);
}

export function getBlogBySlug(slug: string, includeDrafts = false): BlogPostMeta | undefined {
  return getPublishedBlogs(includeDrafts).find((post) => post.slug === slug);
}

export async function loadBlogMdx(slug: string) {
  const loader = BLOG_MDX_LOADERS[slug];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}

export async function loadStoreNoteMdx(slug: string) {
  const loader = STORE_NOTE_MDX_LOADERS[slug];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}
