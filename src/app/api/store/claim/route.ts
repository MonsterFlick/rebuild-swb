import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { syncUserProfile } from '@/lib/supabase/profile';
import { getDb, isDatabaseConfigured } from '@/db';
import { entitlements } from '@/db/schema';
import { getStoreProductBySlug } from '@/content/store/products';

const claimSchema = z.object({
  productSlug: z.string().min(1),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in required to claim releases.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid product slug.' }, { status: 400 });
  }

  const product = getStoreProductBySlug(parsed.data.productSlug);
  if (!product) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  if (product.pricingType !== 'free' || product.priceInr > 0) {
    return NextResponse.json(
      { error: 'This product requires checkout before downloading.' },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured yet.' },
      { status: 503 }
    );
  }

  await syncUserProfile(user);
  const db = getDb();

  await db
    .insert(entitlements)
    .values({
      userId: user.id,
      productSlug: product.slug,
      source: 'FREE_CLAIM',
    })
    .onConflictDoNothing({
      target: [entitlements.userId, entitlements.productSlug],
    });

  return NextResponse.json({
    ok: true,
    productSlug: product.slug,
    downloadUrl: `/api/downloads/${encodeURIComponent(product.slug)}`,
  });
}
