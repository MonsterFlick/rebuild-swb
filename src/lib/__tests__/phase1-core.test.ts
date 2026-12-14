import { describe, expect, it } from 'vitest';
import { resolveAuthoritativeCheckout } from '@/content/store/products';
import { constantTimeEqual, hmacSha256Hex } from '@/lib/payments/crypto';
import { inquirySchema } from '@/lib/validation/inquiry';
import {
  formatEmailSmsPayload,
  formatGoogleReviewPayload,
  formatLocationPayload,
  formatVCardPayload,
  formatWifiPayload,
  getContrastRatio,
} from '@/tools/qr-utils';
import { renderQrCardToSvg } from '@/tools/qr-renderer';
import {
  applyWhatsAppFormatting,
  buildWhatsAppLink,
  normalizeWhatsAppPhone,
} from '@/tools/whatsapp-utils';
import {
  getPlacementsForPlatform,
  PLACEMENT_SPECS,
  PLATFORM_SPECS,
  resolveSafeZonesForFormat,
} from '@/tools/social-preview-config';
import { filterPublishedBlogs, getFeaturedWorkCases, getWorkCases, type BlogPostMeta } from '@/lib/content';

describe('Storefront Authoritative Pricing', () => {
  it('strips unknown or unavailable slugs cleanly when store catalog has no active paid releases', () => {
    const owned = new Set(['fieldops-android-companion']);
    const result = resolveAuthoritativeCheckout(
      ['hotel-management-system', 'non-existent-slug'],
      owned
    );

    expect(result.items).toHaveLength(0);
    expect(result.totalPaise).toBe(0);
  });
});

describe('Workers Web Crypto HMAC Verification', () => {
  it('computes deterministic HMAC-SHA256 hex signatures and checks constant-time equality', async () => {
    const sig = await hmacSha256Hex('order_123|pay_456', 'test_secret');
    expect(sig).toHaveLength(64);
    expect(constantTimeEqual(sig, sig)).toBe(true);
    expect(constantTimeEqual(sig, `${sig.slice(0, 63)}0` === sig ? `${sig.slice(0, 63)}1` : `${sig.slice(0, 63)}0`)).toBe(false);
  });
});

describe('Inquiry Validation Schema', () => {
  it('accepts valid structured project inquiry payloads without requiring budget', () => {
    const res = inquirySchema.safeParse({
      name: 'Om Thakur',
      email: 'omthakur2366@gmail.com',
      phone: '+91 75886 66776',
      projectType: 'Web App / SaaS',
      timeline: '1-3 months',
      brief: 'We need a production Next.js SaaS platform running on Cloudflare Workers.',
      turnstileToken: 'test-token',
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.budgetRange).toBe('Not sure yet');
    }
  });

  it('orders FertiSure IVF Systems first in work cases', () => {
    const cases = getWorkCases();
    const featured = getFeaturedWorkCases();
    expect(cases[0]?.slug).toBe('fertisure');
    expect(featured[0]?.slug).toBe('fertisure');
  });

  it('rejects empty briefs and invalid emails', () => {
    const res = inquirySchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      projectType: 'Web App / SaaS',
      budgetRange: 'Not sure yet',
      timeline: 'Flexible',
      brief: '   ',
    });
    expect(res.success).toBe(false);
  });
});

describe('QR Code Maker Utilities', () => {
  it('escapes Wi-Fi SSID and password characters cleanly', () => {
    expect(
      formatWifiPayload({
        ssid: 'Studio;WiFi',
        password: 'pass:word,1',
        encryption: 'WPA',
      })
    ).toBe('WIFI:T:WPA;S:Studio\\;WiFi;P:pass\\:word\\,1;;');
  });

  it('formats vCard and Email/SMS payloads properly', () => {
    const vcard = formatVCardPayload({
      fullName: 'Om Thakur',
      organization: 'SoWeBuild',
      phone: '+917588666776',
      email: 'sowebuild.in@gmail.com',
      website: 'https://sowebuild.in',
    });
    expect(vcard).toContain('BEGIN:VCARD');
    expect(vcard).toContain('FN:Om Thakur');
    expect(vcard).toContain('END:VCARD');

    expect(
      formatEmailSmsPayload({
        kind: 'sms',
        recipient: '+917588666776',
        body: 'Hello SoWeBuild',
      })
    ).toBe('SMSTO:+917588666776:Hello SoWeBuild');
  });

  it('calculates WCAG 2.1 contrast ratios accurately', () => {
    expect(getContrastRatio('#140E24', '#FFFFFF')).toBeGreaterThan(15);
    expect(getContrastRatio('#6D28D9', '#FAF8F5')).toBeGreaterThan(6);
    expect(getContrastRatio('#E6DDF5', '#FAF8F5')).toBeLessThan(2);
  });

  it('formats Google Review and Location payloads and renders SVG cards with attribution', () => {
    expect(formatGoogleReviewPayload('ChIJ12345')).toBe(
      'https://search.google.com/local/writereview?placeid=ChIJ12345'
    );
    expect(formatLocationPayload('Bandra West, Mumbai')).toBe(
      'https://maps.google.com/?q=Bandra%20West%2C%20Mumbai'
    );

    const svg = renderQrCardToSvg({
      payload: 'https://sowebuild.in',
      templateId: 'google-review',
      cardTitle: 'Review us on Google',
      cardSubtitle: 'Scan to leave a 5-star rating',
      fgColor: '#1A73E8',
      fgColorEnd: '#174EA6',
      useGradient: true,
      bgColor: '#FFFFFF',
      moduleShape: 'dots',
      eyeShape: 'rounded',
      ecc: 'H',
      quietZone: true,
      badgeType: 'icon',
      badgeIconId: 'star',
      badgeEmoji: '⭐',
      badgeImageUrl: null,
      showAttribution: true,
    });

    expect(svg).toContain('<svg');
    expect(svg).toContain('Review us on Google');
    expect(svg).toContain('made with sowebuild.in');
    expect(svg).toContain('linearGradient');
  });
});

describe('WhatsApp Link & Formatter Utilities', () => {
  it('normalizes country code + phone and builds encoded wa.me URLs', () => {
    expect(normalizeWhatsAppPhone('91', '098765 43210')).toBe('919876543210');
    expect(normalizeWhatsAppPhone('91', '+1 415 555 2671')).toBe('14155552671');
    expect(
      buildWhatsAppLink({
        countryCode: '91',
        phone: '75886 66776',
        message: 'Hi *Team*!',
      })
    ).toBe('https://wa.me/917588666776?text=Hi%20*Team*!');
  });

  it('applies inline and block WhatsApp formatting cleanly', () => {
    const bolded = applyWhatsAppFormatting('hello world', 6, 11, 'bold');
    expect(bolded.nextText).toBe('hello *world*');

    const listed = applyWhatsAppFormatting('Items:', 6, 6, 'bullet');
    expect(listed.nextText).toBe('Items:\n- List item');
  });
});

describe('MDX Blog Draft Filtering', () => {
  it('excludes draft posts when includeDrafts is false', () => {
    const sample: BlogPostMeta[] = [
      {
        title: 'Published Guide',
        slug: 'published-guide',
        description: 'Published engineering guide description.',
        type: 'guide',
        publishedAt: '2026-11-24',
        tags: ['Next.js'],
        draft: false,
        featured: true,
        readingTime: '4 min read',
        wordCount: 700,
        headings: [],
      },
      {
        title: 'Internal Draft',
        slug: 'internal-draft',
        description: 'Hidden draft article description.',
        type: 'blog',
        publishedAt: '2026-12-01',
        tags: ['Internal'],
        draft: true,
        featured: false,
        readingTime: '1 min read',
        wordCount: 100,
        headings: [],
      },
    ];

    const pub = filterPublishedBlogs(sample, false);
    expect(pub).toHaveLength(1);
    expect(pub[0]?.slug).toBe('published-guide');
  });
});

describe('Social Media Preview & Safe Area Config', () => {
  it('defines all 7 platforms with valid dimensions and normalized safe-zone bounds', () => {
    expect(PLATFORM_SPECS).toHaveLength(7);
    for (const platform of PLATFORM_SPECS) {
      const placements = getPlacementsForPlatform(platform.id);
      expect(placements.length).toBeGreaterThanOrEqual(2);
    }

    for (const pl of PLACEMENT_SPECS) {
      expect(pl.formats.length).toBeGreaterThanOrEqual(1);
      for (const fmt of pl.formats) {
        expect(fmt.width).toBeGreaterThan(0);
        expect(fmt.height).toBeGreaterThan(0);

        const resolved = resolveSafeZonesForFormat(pl, fmt);
        expect(resolved.length).toBeGreaterThanOrEqual(1);

        const primary = resolved[0]!;
        expect(primary.px.w).toBeGreaterThan(0);
        expect(primary.px.h).toBeGreaterThan(0);
        expect(primary.px.left + primary.px.w + primary.px.right).toBe(fmt.width);
        expect(primary.px.top + primary.px.h + primary.px.bottom).toBe(fmt.height);

        for (const zone of resolved) {
          expect(zone.x).toBeGreaterThanOrEqual(0);
          expect(zone.y).toBeGreaterThanOrEqual(0);
          expect(zone.x + zone.w).toBeLessThanOrEqual(1.001);
          expect(zone.y + zone.h).toBeLessThanOrEqual(1.001);
          expect(zone.px.left + zone.px.w + zone.px.right).toBe(fmt.width);
          expect(zone.px.top + zone.px.h + zone.px.bottom).toBe(fmt.height);
        }
      }
    }
  });
});
