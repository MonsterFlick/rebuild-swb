import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

if (process.env.NODE_ENV === 'development') {
  initOpenNextCloudflareForDev();
}

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [
      'remark-gfm',
      'remark-frontmatter',
      ['remark-mdx-frontmatter', { name: 'frontmatter' }],
    ],
    rehypePlugins: [
      'rehype-slug',
      [
        'rehype-pretty-code',
        {
          theme: 'catppuccin-mocha',
          keepBackground: false,
        },
      ],
    ],
  },
});

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  poweredByHeader: false,
  compress: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['@base-ui/react', 'motion', 'lucide-react'],
  },
  async headers() {
    const securityHeaders = [
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      },
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
    ];
    const publicCache = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=60, s-maxage=86400, stale-while-revalidate=604800',
      },
    ];
    return [
      { source: '/(.*)', headers: securityHeaders },
      { source: '/', headers: publicCache },
      { source: '/services', headers: publicCache },
      { source: '/services/:path*', headers: publicCache },
      { source: '/blogs', headers: publicCache },
      { source: '/blogs/:path*', headers: publicCache },
      { source: '/founder', headers: publicCache },
      { source: '/work', headers: publicCache },
      { source: '/work/:path*', headers: publicCache },
      { source: '/tools', headers: publicCache },
      { source: '/tools/:path*', headers: publicCache },
      { source: '/legal/:path*', headers: publicCache },
    ];
  },
};

export default withMDX(nextConfig);
