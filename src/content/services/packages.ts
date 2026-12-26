export interface ServiceModule {
  title: string;
  badge: string;
  points: string[];
}

export interface ServiceCaseProof {
  title: string;
  subtitle: string;
  badge: string;
  siteUrl?: string;
  caseSlug?: string;
  gscImage: string;
  metrics: { label: string; value: string }[];
  note: string;
}

export interface ServiceSpeedProof {
  domain: string;
  device: string;
  image: string;
  summary: string;
}

export interface ServicePackage {
  slug: string;
  docCode: string;
  name: string;
  shortTitle: string;
  headline: string;
  subheadline: string;
  aeoAnswer: string;
  priceDisplay: string;
  priceNumericInr: number;
  durationLabel: string;
  deliveryTimeline: string;
  supportSla: string;
  pdfUrl: string;
  pdfLabel: string;
  stats: { value: string; label: string }[];
  comparisonRows: { feature: string; typicalAgency: string; sowebuild: string }[];
  modules: ServiceModule[];
  searchPillars: { tag: string; title: string; detail: string }[];
  caseProofs: ServiceCaseProof[];
  speedProofs: ServiceSpeedProof[];
  terms: string[];
  faqs: { q: string; a: string }[];
  relatedBlogSlugs: string[];
}

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    slug: 'website-development',
    docCode: 'DOC-SWB-WEB40-2026',
    name: 'Website Development Package (3 Years All-Inclusive)',
    shortTitle: 'Website Development',
    headline: '₹40,000 for 3 Full Years.',
    subheadline: 'No Extra Cost. No Hidden Fees.',
    aeoAnswer:
      'SoWeBuild builds a complete 5 to 7 page business website for ₹40,000 covering 3 full years, including domain (.in subject to availability), hosting, SSL, WhatsApp chat integration, a built-in /admin-panel lead CRM, SEO, AEO, GEO, backlinks, and a 1-week issue fix guarantee.',
    priceDisplay: '₹40,000',
    priceNumericInr: 40000,
    durationLabel: '3 Full Years Included',
    deliveryTimeline: 'Up to 30 days from kickoff',
    supportSla: 'Fixed under 1 week for 3 years',
    pdfUrl: '/packages/Website_Development_Package_40k.pdf',
    pdfLabel: 'Download 4-Page Package PDF',
    stats: [
      { value: '₹40,000', label: 'Total for 3 Full Years' },
      { value: '3 Years', label: 'Domain, Hosting & SSL' },
      { value: '1 Week', label: 'Issue Fix SLA (3 Years)' },
      { value: 'No Hidden', label: 'Zero Extra Charges' },
    ],
    comparisonRows: [
      {
        feature: 'Total Pricing & Term',
        typicalAgency: '₹20,000 to ₹30,000 for 1 year',
        sowebuild: '₹40,000 total for 3 full years',
      },
      {
        feature: 'Domain, Hosting & SSL',
        typicalAgency: 'Yearly renewal fees added later',
        sowebuild: 'Included for all 3 years (.in subject to availability)',
      },
      {
        feature: 'Lead Capture & CRM',
        typicalAgency: 'Basic contact email only',
        sowebuild: 'Inquiry form + WhatsApp button + built-in /admin-panel CRM',
      },
      {
        feature: 'Search & AI Visibility',
        typicalAgency: 'Basic title tags or paid extra',
        sowebuild: 'SEO + AEO + GEO + Backlinks + GA4 + Search Console + Clarity',
      },
      {
        feature: 'Post-Launch Fixes',
        typicalAgency: 'Hourly maintenance or retainer fees',
        sowebuild: 'Any issue fixed in under 1 week for 3 years at zero extra cost',
      },
    ],
    modules: [
      {
        title: '1. Website, Domain & Hosting',
        badge: '3 Years',
        points: [
          'Custom mobile-responsive website (up to 5 to 7 pages).',
          'Domain included for 3 years (.in subject to availability).',
          'Hosting and SSL included for 3 years with live deployment.',
          'Standard Privacy Policy and Terms legal pages when needed.',
        ],
      },
      {
        title: '2. WhatsApp, Form & CRM',
        badge: 'Leads',
        points: [
          'Direct WhatsApp button on site for 1-tap customer chats.',
          'Custom inquiry form capturing Name, Phone, and key details.',
          'Built-in CRM (/admin-panel) to track all leads from the inquiry form.',
          'PageSpeed optimization with asset compression, caching, and fast 4G load.',
        ],
      },
      {
        title: '3. SEO, AEO, GEO & Backlinks',
        badge: 'Growth',
        points: [
          'Complete SEO + AEO + GEO setup (meta tags, sitemap, structured schema).',
          'Backlinks foundation to build domain trust and rankings.',
          'AI-friendly FAQ structure for Google and AI search visibility.',
          'Analytics setup with GA4, Google Search Console, and Microsoft Clarity.',
        ],
      },
      {
        title: '4. 3-Year Support & Handover',
        badge: '1-Wk SLA',
        points: [
          '1-week fix timeline: any issue reported in 3 years fixed under 1 week.',
          'No extra cost and no hidden fees across the full 3-year period.',
          '1-hour handover call covering website, CRM, and analytics.',
          'Delivery timeline: up to 30 days from kickoff and approvals.',
        ],
      },
    ],
    searchPillars: [
      {
        tag: 'SEO · Search Engine',
        title: 'Rank Higher on Google Search & Maps',
        detail:
          'Helps your website appear higher on Google when local customers search for your service, bringing steady organic calls and inquiries.',
      },
      {
        tag: 'AEO · Answer Engine',
        title: 'Win Direct Answers & Voice Search',
        detail:
          'Formats your business details and FAQs clearly so Google snippets and voice assistants quote your business as the direct answer.',
      },
      {
        tag: 'GEO · Generative AI',
        title: 'Get Recommended by AI Assistants',
        detail:
          'Structures clear facts and Schema.org data so ChatGPT, Perplexity, and Google AI Overviews cite and recommend your business.',
      },
    ],
    caseProofs: [
      {
        title: 'FertiSure (fertisure.in)',
        subtitle: 'Specialized B2B IVF Machines & Fertility Lab Equipment',
        badge: 'NICHE B2B',
        siteUrl: 'https://fertisure.in',
        caseSlug: 'fertisure',
        gscImage: '/media/proof/gsc-fertisure.webp',
        metrics: [
          { label: 'Total Clicks (28d)', value: '20' },
          { label: 'Total Impressions', value: '1.44K' },
          { label: 'Average CTR', value: '1.4%' },
          { label: 'Avg Google Position', value: 'Pos. 7' },
        ],
        note: 'FertiSure sells high-ticket IVF machines, a focused niche with low daily search volume. Clean technical SEO and structured schema kept it on Page 1 (Avg Position 7) with 1.44K impressions and 20 clicks in 28 days.',
      },
      {
        title: 'Alpha Tech Nutrition',
        subtitle: 'Niche Sports Nutrition & Supplement Product Catalog',
        badge: 'NICHE D2C',
        siteUrl: 'https://alphatech-nutrition.in',
        caseSlug: 'alphatech-nutrition',
        gscImage: '/media/proof/gsc-alpha.webp',
        metrics: [
          { label: 'Total Clicks (28d)', value: '57' },
          { label: 'Total Impressions', value: '434' },
          { label: 'Average CTR', value: '13.1%' },
          { label: 'Avg Google Position', value: 'Pos. 8' },
        ],
        note: 'In a focused product niche, 13.1% average CTR means a high share of people seeing the site on Google clicked straight in, earning 57 organic clicks from 434 impressions at Avg Position 8 in 28 days.',
      },
    ],
    speedProofs: [
      {
        domain: 'sowebuild.in',
        device: 'Desktop',
        image: '/media/proof/psi-sowebuild.webp',
        summary: '100 Performance, 100 Accessibility, 100 Best Practices, 100 SEO. Opens in 0.2 s with 0 ms blocking.',
      },
      {
        domain: 'fertisure.in',
        device: 'Mobile 4G',
        image: '/media/proof/psi-fertisure-mobile.webp',
        summary: '98 Performance, 100 Accessibility, 100 Best Practices, 100 SEO. Opens in 1.1 s on slow 4G mobile.',
      },
      {
        domain: 'alphatech-nutrition.in',
        device: 'Desktop',
        image: '/media/proof/psi-alphatech.webp',
        summary: '100 Performance, 96 Accessibility, 100 Best Practices, 100 SEO. Opens in 0.3 s with 0 ms blocking.',
      },
    ],
    terms: [
      '₹40,000 covers 3 full years (domain, hosting, SSL, and 1-week fix SLA) with no hidden fees.',
      'Includes up to 2 rounds of revisions; extra pages or custom features are quoted separately.',
      'Payment schedule: exact milestone split is confirmed with the team at kickoff.',
      'Custom builds such as e-commerce, booking portals, or ERP/CRM integrations require a custom quote.',
    ],
    faqs: [
      {
        q: 'What is SEO?',
        a: 'Think of Google as a giant directory. SEO helps your website show up higher on Google when someone searches your service, such as "best clinic near me". Higher visibility brings more organic calls and inquiries.',
      },
      {
        q: 'What is AEO?',
        a: 'People now ask full questions out loud or on Google. AEO organizes your business info and FAQs clearly so Google picks your website as the direct answer box or reads it out on voice search.',
      },
      {
        q: 'What is GEO?',
        a: 'More buyers ask ChatGPT, Perplexity, or Google AI for recommendations instead of scrolling through 10 blue links. GEO structures your facts and schema so AI tools trust and recommend your business.',
      },
      {
        q: 'What is PageSpeed?',
        a: 'PageSpeed measures how fast your website opens on a customer phone. If a site takes 5 seconds to load, visitors leave. We optimize assets and caching so your site opens in around 1 second.',
      },
      {
        q: 'Will there be any extra or add-on charges during the 3 years?',
        a: 'No hidden fees and no yearly renewal surprise. Your ₹40,000 covers the complete website, domain (.in subject to availability), hosting, SSL, SEO/AEO/GEO, backlinks, CRM, and bug fixes for 3 full years. You only pay extra if you request brand-new add-ons later, such as extra pages beyond 5 to 7, e-commerce, or custom portals.',
      },
      {
        q: 'What if something breaks on my website?',
        a: 'Message us directly on WhatsApp. Any technical issue reported during your 3-year period is fixed in under 1 week at zero extra cost.',
      },
      {
        q: 'How do I see customer inquiries?',
        a: 'Every form submission automatically saves inside your private /admin-panel CRM with Name, Phone, and inquiry details, alongside direct 1-tap WhatsApp chats.',
      },
      {
        q: 'Will my website look good on phones?',
        a: 'Yes. Every website we build is 100% mobile-responsive, adapting cleanly across small phones, tablets, and desktop screens with no horizontal scrolling or clipped layouts.',
      },
      {
        q: 'How long does it take to launch?',
        a: 'Up to 30 days from kickoff once you share your business details, logo or photos, and quick approvals. We also run a 1-hour handover call when going live.',
      },
    ],
    relatedBlogSlugs: [
      'website-cost-india-3-year-package',
      'what-is-seo-aeo-geo-for-businesses',
      'why-website-speed-and-crm-matter-for-leads',
    ],
  },
];

export function getServiceBySlug(slug: string): ServicePackage | undefined {
  return SERVICE_PACKAGES.find((pkg) => pkg.slug === slug);
}
