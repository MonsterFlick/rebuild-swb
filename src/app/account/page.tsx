import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { EyebrowPill, BentoCard } from '@/components/studio/Surfaces';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { StudioButton } from '@/components/studio/StudioButton';
import { CopyChecksumChip, SignOutButton } from '@/components/account/AccountControls';
import { ArrowRightIcon, DownloadIcon } from '@/components/icons';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { entitlements, orderItems, orders } from '@/db/schema';
import { getStoreProductBySlug } from '@/content/store/products';
import { cn, formatDate, formatPaiseToInr } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'My Library & Orders',
  description: 'Download your claimed free releases and purchased SoWeBuild software.',
};

const ORDER_STATUS_STYLES: Record<string, string> = {
  PAID: 'bg-[var(--swb-live-bg)] text-[var(--swb-mint)]',
  PENDING: 'bg-[var(--swb-warning-bg)] text-[var(--swb-warning)]',
  FAILED: 'bg-[var(--swb-danger-bg)] text-[var(--swb-danger)]',
  REFUNDED: 'bg-lilac text-brand-deep',
};

export default async function AccountPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect('/auth/signin?callbackUrl=/account');
  }

  let userEntitlements: { productSlug: string; source: string; createdAt: Date }[] = [];
  let userOrders: {
    id: string;
    status: string;
    amountPaise: number;
    createdAt: Date;
    items: string[];
  }[] = [];

  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      userEntitlements = await db
        .select({
          productSlug: entitlements.productSlug,
          source: entitlements.source,
          createdAt: entitlements.createdAt,
        })
        .from(entitlements)
        .where(eq(entitlements.userId, user.id))
        .orderBy(desc(entitlements.createdAt));

      const rawOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, user.id))
        .orderBy(desc(orders.createdAt));

      for (const ord of rawOrders) {
        const ordItems = await db
          .select({ title: orderItems.productTitle })
          .from(orderItems)
          .where(eq(orderItems.orderId, ord.id));
        userOrders.push({
          id: ord.id,
          status: ord.status,
          amountPaise: ord.amountPaise,
          createdAt: ord.createdAt,
          items: ordItems.map((i) => i.title),
        });
      }
    } catch {
      userEntitlements = [];
      userOrders = [];
    }
  }

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-hairline pb-8 sm:flex-row sm:items-end">
          <div>
            <EyebrowPill>ACCOUNT · {user.email}</EyebrowPill>
            <SplitHeadline
              as="h1"
              size="compact"
              line1="Your Studio"
              line2="Library &amp; Orders."
              className="mt-4"
            />
          </div>
          <SignOutButton />
        </div>

        {/* My Library */}
        <div className="mt-12">
          <h2 className="font-sans text-xl font-bold tracking-[-0.02em] text-ink">My Library</h2>
          {userEntitlements.length === 0 ? (
            <div className="mt-4 rounded-[20px] border border-hairline bg-pure p-10 text-center">
              <p className="font-sans text-base font-bold text-ink">No claimed releases yet.</p>
              <p className="mt-1 text-sm text-charcoal">
                Claim free playbooks or purchase desktop/mobile tools from the Store.
              </p>
              <StudioButton href="/store" variant="ink" size="sm" className="mt-5">
                Explore Store
                <ArrowRightIcon size={14} />
              </StudioButton>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {userEntitlements.map((entry) => {
                const product = getStoreProductBySlug(entry.productSlug);
                if (!product) return null;
                return (
                  <BentoCard key={entry.productSlug} className="flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-hairline bg-lilac px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-deep uppercase">
                          {entry.source === 'FREE_CLAIM' ? 'FREE CLAIM' : 'PURCHASED'}
                        </span>
                        <span className="font-mono text-[11px] text-muted">
                          {product.version} · {product.fileSizeLabel}
                        </span>
                      </div>
                      <Link
                        href={`/store/${product.slug}`}
                        className="mt-3 block font-sans text-base font-bold text-ink hover:text-brand-deep"
                      >
                        {product.title}
                      </Link>
                      <div className="mt-3">
                        <CopyChecksumChip checksum={product.checksumSha256} />
                      </div>
                    </div>

                    <div className="mt-5 border-t border-hairline pt-4">
                      <StudioButton
                        href={`/api/downloads/${encodeURIComponent(product.slug)}`}
                        variant="ink"
                        size="sm"
                        className="w-full"
                      >
                        <DownloadIcon size={14} />
                        Download Build
                      </StudioButton>
                    </div>
                  </BentoCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Order History */}
        <div className="mt-16">
          <h2 className="font-sans text-xl font-bold tracking-[-0.02em] text-ink">Order History</h2>
          {userOrders.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal">No paid orders recorded on this account.</p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-[20px] border border-hairline bg-pure">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-hairline font-mono text-[11px] text-muted uppercase">
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Items</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline-light">
                  {userOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="px-5 py-4 font-mono text-xs text-ink">
                        #{ord.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-charcoal">
                        {formatDate(ord.createdAt.toISOString())}
                      </td>
                      <td className="px-5 py-4 text-xs text-ink">{ord.items.join(', ')}</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-ink">
                        {formatPaiseToInr(ord.amountPaise)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase',
                            ORDER_STATUS_STYLES[ord.status] || 'bg-lilac text-ink'
                          )}
                        >
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
