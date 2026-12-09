import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import { LazyMotion, domAnimation } from 'motion/react';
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
    default: `${BRAND.name} - Digital Product, Engineering & Growth Studio`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    'Custom web apps, business software, AI systems, downloadable studio releases, and instant browser tools built in Mumbai.',
  openGraph: {
    type: 'website',
    siteName: BRAND.name,
    url: publicEnv.NEXT_PUBLIC_SITE_URL,
    title: `${BRAND.name} - ${BRAND.tagline}`,
    description:
      'Custom web apps, business software, AI systems, studio releases, and free browser utilities.',
    images: [{ url: '/brand/og-default.png', width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.name} - ${BRAND.tagline}`,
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
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5BBB49CV');`,
          }}
        />
        <Script
          id="ms-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zq780uowbf");`,
          }}
        />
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
