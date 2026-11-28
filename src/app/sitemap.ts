import type { MetadataRoute } from 'next';
import { publicEnv } from '@/env';
import { getPublishedBlogs, getWorkCases } from '@/lib/content';
import { STORE_PRODUCTS } from '@/content/store/products';
import { TOOLS_REGISTRY } from '@/tools/registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/work',
    '/store',
    '/tools',
    '/blogs',
    '/inquiry',
    '/legal/privacy',
    '/legal/terms',
    '/legal/refund',
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/blogs' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.8,
  }));

  const workRoutes: MetadataRoute.Sitemap = getWorkCases().map((item) => ({
    url: `${baseUrl}/work/${item.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const storeRoutes: MetadataRoute.Sitemap = STORE_PRODUCTS.map((product) => ({
    url: `${baseUrl}/store/${product.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const toolRoutes: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = getPublishedBlogs(false).map((post) => ({
    url: `${baseUrl}/blogs/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...workRoutes, ...storeRoutes, ...toolRoutes, ...blogRoutes];
}
