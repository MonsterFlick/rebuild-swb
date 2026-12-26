import type { MetadataRoute } from 'next';
import { publicEnv } from '@/env';
import { getPublishedBlogs, getWorkCases } from '@/lib/content';
import { SERVICE_PACKAGES } from '@/content/services/packages';
import { STORE_PRODUCTS } from '@/content/store/products';
import { getVisibleTools } from '@/tools/registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/services',
    '/work',
    '/founder',
    '/blogs',
    ...(STORE_PRODUCTS.length > 0 ? ['/store'] : []),
    '/tools',
    '/inquiry',
    '/legal/privacy',
    '/legal/terms',
    '/legal/refund',
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/blogs' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/founder' || path === '/services' ? 0.9 : 0.8,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = SERVICE_PACKAGES.map((pkg) => ({
    url: `${baseUrl}/services/${pkg.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.95,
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

  const toolRoutes: MetadataRoute.Sitemap = getVisibleTools().map((tool) => ({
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

  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...workRoutes,
    ...storeRoutes,
    ...toolRoutes,
    ...blogRoutes,
  ];
}
