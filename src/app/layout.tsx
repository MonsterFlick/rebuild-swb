import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import { LazyMotion, domAnimation } from 'motion/react';
import { DeferredAnalytics } from '@/components/analytics/DeferredAnalytics';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { PrecisionCursor } from '@/components/motion/PrecisionCursor';
import { CartProvider } from '@/components/store/CartProvider';
import { CartDrawer } from '@/components/store/CartDrawer';
import { StudioHeader } from '@/components/layout/StudioHeader';
import { StudioFooter } from '@/components/layout/StudioFooter';
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-swb-sans',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['italic'],
  display: 'swap',
  variable: '--font-swb-serif',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-swb-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${BRAND.name} | Premium Digital Agency for Websites, Software & Growth`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    'Premium Digital Agency in Mumbai. Custom websites, business software, social media marketing, AI automation, and instant browser tools.',
  openGraph: {
    type: 'website',
    siteName: BRAND.name,
    url: publicEnv.NEXT_PUBLIC_SITE_URL,
    title: `${BRAND.name} | Premium Digital Agency for Websites, Software & Growth`,
    description:
      'Premium Digital Agency for websites, custom software, social media marketing, AI systems, and free browser utilities.',
    images: [{ url: '/brand/og-default.png', width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.name} | Premium Digital Agency for Websites, Software & Growth`,
    images: ['/brand/og-default.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/brand/logos/sowebuild-icon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#FAF8F5',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-alabaster font-sans text-ink antialiased"
      >
        <DeferredAnalytics />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5BBB49CV"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <LazyMotion features={domAnimation}>
          <SmoothScrollProvider>
            <PrecisionCursor />
            <CartProvider>
              <StudioHeader />
              <main className="flex-1">{children}</main>
              <StudioFooter />
              <WhatsAppFloat />
              <CartDrawer />
            </CartProvider>
          </SmoothScrollProvider>
        </LazyMotion>
      </body>
    </html>
  );
}
