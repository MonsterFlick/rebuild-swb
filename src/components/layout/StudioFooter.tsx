import Link from 'next/link';
import { BRAND } from '@/lib/brand';

export function StudioFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      data-surface="dark"
      className="border-t border-hairline-dark bg-ink text-alabaster"
    >
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-28 sm:px-6 lg:pt-20 lg:pb-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center" aria-label="SoWeBuild Home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logos/sowebuild-logo-dark.svg"
                alt="SoWeBuild"
                width={150}
                height={26}
                className="h-6 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-alabaster/70">
              {BRAND.tagline}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-hairline-dark bg-ink-elevated px-3 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-alabaster/90 uppercase">
              <span className="h-2 w-2 rounded-full bg-[var(--swb-live)]" />
              Available for Q4 builds
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#C4B5FD] uppercase">
                Studio
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/75">
                <li>
                  <Link href="/services" className="transition-colors hover:text-alabaster">
                    Services
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services/website-development"
                    className="transition-colors hover:text-alabaster"
                  >
                    Website Package (₹40k)
                  </Link>
                </li>
                <li>
                  <Link href="/work" className="transition-colors hover:text-alabaster">
                    Work
                  </Link>
                </li>
                <li>
                  <Link href="/inquiry" className="transition-colors hover:text-alabaster">
                    Inquiry
                  </Link>
                </li>
                <li>
                  <Link href="/founder" className="transition-colors hover:text-alabaster">
                    Meet Founder ({BRAND.founder})
                  </Link>
                </li>
                <li>
                  <a
                    href={BRAND.founderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="omthakur.in (opens in a new tab)"
                    aria-label="omthakur.in (opens in a new tab)"
                    className="transition-colors hover:text-alabaster"
                  >
                    omthakur.in
                  </a>
                </li>
                <li className="text-xs text-alabaster/75">{BRAND.locationShort}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#C4B5FD] uppercase">
                Products
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/75">
                <li>
                  <Link href="/store" className="transition-colors hover:text-alabaster">
                    Store
                  </Link>
                </li>
                <li>
                  <Link href="/tools" className="transition-colors hover:text-alabaster">
                    Tools Hub
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools/qr-maker"
                    className="transition-colors hover:text-alabaster"
                  >
                    QR Code Maker
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="transition-colors hover:text-alabaster">
                    My Library
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#C4B5FD] uppercase">
                Resources
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/75">
                <li>
                  <Link href="/blogs" className="transition-colors hover:text-alabaster">
                    Service Guides &amp; Blogs
                  </Link>
                </li>
                <li>
                  <a href="/llms.txt" className="transition-colors hover:text-alabaster">
                    llms.txt
                  </a>
                </li>
                <li>
                  <a href="/sitemap.xml" className="transition-colors hover:text-alabaster">
                    Sitemap
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#C4B5FD] uppercase">
                Legal
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/75">
                <li>
                  <Link
                    href="/legal/privacy"
                    className="transition-colors hover:text-alabaster"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className="transition-colors hover:text-alabaster">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link href="/legal/refund" className="transition-colors hover:text-alabaster">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-hairline-dark pt-7 font-mono text-xs text-alabaster/75 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={`mailto:${BRAND.email}`}
              className="transition-colors hover:text-alabaster"
            >
              {BRAND.email}
            </a>
            <a
              href={BRAND.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              title={`Chat on WhatsApp ${BRAND.whatsappDisplay} (opens in a new tab)`}
              aria-label={`WhatsApp ${BRAND.whatsappDisplay} (opens in a new tab)`}
              className="transition-colors hover:text-alabaster"
            >
              WhatsApp {BRAND.whatsappDisplay}
            </a>
            <a
              href={BRAND.callingHref}
              className="transition-colors hover:text-alabaster"
            >
              Call {BRAND.callingDisplay}
            </a>
            <a
              href={BRAND.instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              title={`${BRAND.instagramHandle} on Instagram (opens in a new tab)`}
              aria-label={`${BRAND.instagramHandle} on Instagram (opens in a new tab)`}
              className="transition-colors hover:text-alabaster"
            >
              {BRAND.instagramHandle}
            </a>
          </div>
          <p className="text-alabaster/75">
            &copy; {year} {BRAND.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
