import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { ProductDetailClient } from '@/components/store/ProductDetailClient';
import { StudioAccordion } from '@/components/studio/StudioAccordion';
import { MagneticButton } from '@/components/studio/StudioButton';
import { ArrowRightIcon, CheckIcon } from '@/components/icons';
import { getStoreProductBySlug, STORE_PRODUCTS } from '@/content/store/products';
import { loadStoreNoteMdx } from '@/lib/content';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { entitlements } from '@/db/schema';

export function generateStaticParams() {
  return STORE_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getStoreProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: `${product.title} (${product.version})`,
    description: product.tagline,
  };
}

export default async function StoreProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getStoreProductBySlug(slug);
  if (!product) notFound();

  const user = await getAuthenticatedUser();
  let initiallyOwned = false;

  if (user && isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [row] = await db
        .select({ id: entitlements.id })
        .from(entitlements)
        .where(and(eq(entitlements.userId, user.id), eq(entitlements.productSlug, product.slug)))
        .limit(1);
      initiallyOwned = Boolean(row);
    } catch {
      initiallyOwned = false;
    }
  }

  const ChangelogMdx = await loadStoreNoteMdx(product.slug);

  return (
    <section className="py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <Link
          href="/store"
          className="mb-8 inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.08em] text-brand-deep uppercase hover:underline"
        >
          &larr; Back to Store
        </Link>

        <ProductDetailClient
          product={product}
          isSignedIn={Boolean(user)}
          initiallyOwned={initiallyOwned}
        />

        {/* Features & System Requirements */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="rounded-[20px] border border-hairline bg-pure p-6 sm:p-7 lg:col-span-7">
            <h2 className="font-sans text-lg font-bold text-ink">What&apos;s Included</h2>
            <ul className="mt-4 space-y-3">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-charcoal">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lilac text-brand-deep">
                    <CheckIcon size={14} />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[20px] border border-hairline bg-paper p-6 sm:p-7 lg:col-span-5">
            <h2 className="font-sans text-lg font-bold text-ink">System Requirements</h2>
            <ul className="mt-4 space-y-2.5 font-mono text-xs text-charcoal">
              {product.requirements.map((req) => (
                <li key={req} className="rounded-[10px] border border-hairline bg-pure px-3.5 py-2.5">
                  {req}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Expandable MDX Changelog */}
        {ChangelogMdx && (
          <div className="mt-10">
            <StudioAccordion
              items={[
                {
                  id: 'changelog',
                  title: `Release Notes & Changelog (${product.version})`,
                  content: (
                    <div className="prose prose-sm max-w-none text-charcoal prose-headings:font-sans prose-headings:font-bold prose-headings:text-ink">
                      <ChangelogMdx />
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}
        {/* Custom Setup / Enterprise Strip */}
        <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[22px] border border-hairline bg-paper p-7 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-brand-deep uppercase">
              CUSTOM DEPLOYMENT
            </span>
            <h2 className="mt-1 font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
              Need custom setup, branding, or enterprise licensing?
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              Talk directly to engineering for tailored workflows or multi-seat rollout.
            </p>
          </div>
          <MagneticButton
            href={`/inquiry?ref=${encodeURIComponent(product.slug)}`}
            variant="ink"
            size="sm"
          >
            Request Custom Setup
            <ArrowRightIcon size={14} />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
