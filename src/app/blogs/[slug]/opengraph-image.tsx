import { ImageResponse } from 'next/og';
import { getBlogBySlug } from '@/lib/content';
import { BRAND } from '@/lib/brand';

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function BlogOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug, false);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF8F5',
          padding: '56px 64px',
          border: '14px solid #E6DDF5',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#F3EEFF',
              border: '1px solid #E6DDF5',
              borderRadius: '999px',
              padding: '8px 20px',
              color: '#6D28D9',
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            {post ? `${post.type} · ${post.readingTime}` : 'SOWEBUILD ENGINEERING'}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              fontSize: '28px',
              fontWeight: 800,
              color: '#140E24',
              letterSpacing: '-0.03em',
            }}
          >
            <span>SoWeBuild</span>
            <span style={{ color: '#7C3AED' }}>.</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '960px' }}>
          <div
            style={{
              fontSize: '54px',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#140E24',
              letterSpacing: '-0.03em',
            }}
          >
            {post?.title || BRAND.tagline}
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#554B66',
              lineHeight: 1.4,
            }}
          >
            {post?.description || 'Engineering guides and product notes by SoWeBuild.'}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid #E6DDF5',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#6D28D9',
            fontWeight: 600,
          }}
        >
          <span>sowebuild.in/blogs</span>
          <span style={{ color: '#8A7FA0' }}>By {BRAND.founder} · Mumbai</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
