import type { Metadata } from 'next';
import { AwwwardsLanding } from '@/components/home/AwwwardsLanding';
import { SelectedWorkBand } from '@/components/home/SelectedWorkBand';
import { AboutStudioBand } from '@/components/home/AboutStudioBand';
import { EcosystemBentoBand } from '@/components/home/EcosystemBentoBand';
import { FinalCtaBand } from '@/components/home/FinalCtaBand';
import { getFeaturedWorkCases } from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  const featuredWork = getFeaturedWorkCases();
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: BRAND.name,
        url: baseUrl,
        logo: `${baseUrl}/brand/logos/sowebuild-icon.svg`,
        email: BRAND.email,
        telephone: BRAND.callingDisplay,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Mumbai',
          addressRegion: 'Maharashtra',
          addressCountry: 'IN',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: BRAND.callingDisplay,
          email: BRAND.email,
          contactType: 'sales',
          areaServed: ['IN', 'Worldwide'],
          availableLanguage: ['English', 'Hindi'],
        },
        founder: {
          '@type': 'Person',
          '@id': `${baseUrl}/founder#person`,
          name: BRAND.founder,
          url: `${baseUrl}/founder`,
          sameAs: [
            'https://omthakur.in',
            'https://omthakur.in/resume',
            'https://github.com/MonsterFlick',
            'https://linkedin.com/in/omthakur2366',
            'https://twitter.com/omthakur2366',
          ],
        },
        sameAs: [BRAND.instagramHref, BRAND.linkedinHref],
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: BRAND.name,
        publisher: { '@id': `${baseUrl}/#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <AwwwardsLanding>
        <SelectedWorkBand cases={featuredWork} />
      </AwwwardsLanding>
      <AboutStudioBand />
      <EcosystemBentoBand />
      <FinalCtaBand />
    </>
  );
}
