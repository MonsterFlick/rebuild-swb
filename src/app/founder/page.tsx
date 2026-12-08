import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRightIcon, ArrowUpRightIcon } from '@/components/icons';
import { SectionPageShell } from '@/components/studio/SectionPageShell';
import { MagneticButton, StudioButton } from '@/components/studio/StudioButton';
import { BRAND } from '@/lib/brand';
import { publicEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Om Thakur, Software Engineer & Founder',
  description:
    'Meet Om Thakur (omthakur.in), Software Engineer at Krishora Technologies and Founder of SoWeBuild in Mumbai. Backend and distributed systems engineer building fast web and edge software.',
  alternates: {
    canonical: '/founder',
  },
  openGraph: {
    title: 'Om Thakur, Software Engineer & Founder | SoWeBuild',
    description:
      'Backend and distributed systems engineer based in Mumbai, India. Software Engineer at Krishora Technologies and Founder of SoWeBuild.',
    url: '/founder',
    type: 'profile',
  },
};

const HIGHLIGHTS = [
  { value: '< 10 ms', label: 'Stateless Edge APIs' },
  { value: '~700 ms', label: 'GPU WebSocket Pipelines' },
  { value: '15m → 4s', label: 'Queue Synchronization' },
] as const;

const CORE_STACK = [
  'TypeScript',
  'Python',
  'PostgreSQL',
  'Node.js / Deno',
  'Qdrant Vector DB',
  'WebSockets & CUDA',
  'Next.js',
  'Cloudflare Workers',
] as const;

const VERIFIED_PROFILES = [
  { label: 'Personal Portfolio', handle: 'omthakur.in', href: 'https://omthakur.in' },
  { label: 'Official Resume & CV', handle: 'omthakur.in/resume', href: 'https://omthakur.in/resume' },
  { label: 'GitHub', handle: 'github.com/MonsterFlick', href: 'https://github.com/MonsterFlick' },
  {
    label: 'LinkedIn',
    handle: 'linkedin.com/in/omthakur2366',
    href: 'https://linkedin.com/in/omthakur2366',
  },
  { label: 'Technical Blog', handle: 'blogs.omthakur.in', href: 'https://blogs.omthakur.in' },
] as const;

export default function FounderPage() {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const founderUrl = `${baseUrl}/founder`;

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: founderUrl,
    mainEntity: {
      '@type': 'Person',
      '@id': `${founderUrl}#person`,
      name: 'Om Thakur',
      alternateName: 'MonsterFlick',
      givenName: 'Om',
      familyName: 'Thakur',
      jobTitle: 'Software Engineer & Founder',
      description:
        'Software Engineer at Krishora Technologies and Founder of SoWeBuild in Mumbai, India. Specializes in backend infrastructure, distributed systems, ~700ms Python/CUDA WebSocket pipelines, and sub-10ms Edge APIs.',
      url: 'https://omthakur.in',
      mainEntityOfPage: founderUrl,
      email: 'mailto:omthakur2366@gmail.com',
      homeLocation: {
        '@type': 'Place',
        name: 'Mumbai, Maharashtra, India',
      },
      alumniOf: {
        '@type': 'EducationalOrganization',
        name: 'Sonubhau Baswant College, University of Mumbai',
      },
      worksFor: [
        {
          '@type': 'Organization',
          '@id': `${baseUrl}/#organization`,
          name: BRAND.name,
          url: baseUrl,
        },
        {
          '@type': 'Organization',
          name: 'Krishora Technologies',
        },
      ],
      knowsAbout: [
        'Software Engineering',
        'Backend Engineering',
        'Distributed Systems',
        'TypeScript',
        'Python',
        'PostgreSQL',
        'Qdrant Vector Database',
        'WebSockets',
        'Next.js',
        'Cloudflare Workers',
      ],
      sameAs: [
        'https://omthakur.in',
        'https://omthakur.in/resume',
        'https://github.com/MonsterFlick',
        'https://linkedin.com/in/omthakur2366',
        'https://twitter.com/omthakur2366',
        'https://blogs.omthakur.in',
      ],
    },
  };

  return (
    <SectionPageShell
      eyebrow="MEET THE FOUNDER · MUMBAI, INDIA"
      brandWords={['Om', 'Thakur']}
      highlightWords={['Software', 'Engineer']}
      description="Software Engineer at Krishora Technologies and Founder of SoWeBuild — building fast web apps, edge infrastructure, and resilient backend systems."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)] sm:p-8">
            <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
              About Om Thakur
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-charcoal sm:text-base">
              <p>
                I am a Software Engineer from Mumbai focused on distributed backend systems,
                low-latency APIs, and reliable database architecture. I founded{' '}
                <Link href="/" className="font-semibold text-brand-deep hover:underline">
                  SoWeBuild
                </Link>{' '}
                so founders and growing teams can work directly with the engineer architecting and
                shipping their product, without middlemen or slow handoffs.
              </p>
              <p>
                At Krishora Technologies, I engineer ~700 ms Python/CUDA WebSocket voice pipelines
                and Qdrant vector retrieval routers. Previously, I built encrypted offline-first
                Android services and citation-backed legal RAG systems at CIARL, and reduced queue
                synchronization from 15 minutes to 4 seconds (~99.5%) at Sumeru Technology
                Solutions. I graduated First Rank in B.Sc. IT from the University of Mumbai (CGPA
                8.55/10).
              </p>
              <p>
                Explore my full system blueprints, career chronology, and interactive portfolio on{' '}
                <a
                  href="https://omthakur.in"
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="font-semibold text-brand-deep hover:underline"
                >
                  omthakur.in
                </a>{' '}
                or view my{' '}
                <a
                  href="https://omthakur.in/resume"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-deep hover:underline"
                >
                  official Resume &amp; CV
                </a>
                .
              </p>
            </div>

            <div className="mt-7 grid gap-3 border-t border-hairline pt-6 sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[16px] border border-hairline bg-alabaster px-4 py-3.5"
                >
                  <div className="font-mono text-lg font-extrabold text-brand-deep">
                    {item.value}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-charcoal">{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)] sm:p-8">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              CORE STACK &amp; FOCUS
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {CORE_STACK.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-hairline bg-paper px-3.5 py-1.5 font-mono text-xs font-semibold text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[24px] border border-hairline bg-pure p-6 shadow-[var(--shadow-subtle)] sm:p-8">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              PROFILES &amp; LINKS
            </h2>
            <ul className="mt-4 divide-y divide-hairline-light">
              {VERIFIED_PROFILES.map((profile) => (
                <li key={profile.href} className="py-3 first:pt-0 last:pb-0">
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="group flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-muted">{profile.label}</div>
                      <div className="font-mono text-sm font-bold text-ink transition-colors group-hover:text-brand-deep">
                        {profile.handle}
                      </div>
                    </div>
                    <ArrowUpRightIcon
                      size={16}
                      className="shrink-0 text-muted transition-colors group-hover:text-brand-deep"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] border border-hairline bg-paper p-6 sm:p-8">
            <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
              Work directly with Om
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal">
              Need a fast website, custom software, or backend system? Send a quick brief or explore
              recent production work.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <MagneticButton href="/inquiry" variant="ink" size="sm">
                Start a Project
                <ArrowRightIcon size={14} />
              </MagneticButton>
              <StudioButton href="/work" variant="outline" size="sm">
                Selected Work
              </StudioButton>
            </div>
          </div>
        </div>
      </div>
    </SectionPageShell>
  );
}
