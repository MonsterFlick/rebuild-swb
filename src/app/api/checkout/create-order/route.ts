import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { syncUserProfile } from '@/lib/supabase/profile';
import { getDb, isDatabaseConfigured } from '@/db';
import { entitlements, orderItems, orders } from '@/db/schema';
import { resolveAuthoritativeCheckout } from '@/content/store/products';
import { getPaymentProvider } from '@/lib/payments/razorpay';

const createOrderSchema = z.object({
  productSlugs: z.array(z.string().min(1)).min(1).max(20),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in required for checkout.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Select at least one valid product.' }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured on the server.' },
      { status: 503 }
    );
  }

  await syncUserProfile(user);
  const db = getDb();

  const existingEntitlements = await db
    .select({ productSlug: entitlements.productSlug })
    .from(entitlements)
    .where(eq(entitlements.userId, user.id));

  const ownedSlugs = new Set(existingEntitlements.map((e) => e.productSlug));
  const { items, totalPaise } = resolveAuthoritativeCheckout(
    parsed.data.productSlugs,
    ownedSlugs
  );

  if (items.length === 0 || totalPaise <= 0) {
    return NextResponse.json(
      { error: 'No payable unowned products found in your cart.' },
      { status: 400 }
    );
  }

  const [createdOrder] = await db
    .insert(orders)
    .values({
      userId: user.id,
      status: 'PENDING',
      currency: 'INR',
      amountPaise: totalPaise,
      paymentProvider: 'razorpay',
    })
    .returning();

  await db.insert(orderItems).values(
    items.map((item) => ({
      orderId: createdOrder.id,
      productSlug: item.product.slug,
      productTitle: item.product.title,
      unitPricePaise: item.unitPricePaise,
    }))
  );

  try {
    const provider = getPaymentProvider();
    const providerOrder = await provider.createOrder({
      amountPaise: totalPaise,
      currency: 'INR',
      receiptId: createdOrder.id,
      notes: {
        userId: user.id,
        email: user.email || '',
        slugs: items.map((i) => i.product.slug).join(','),
      },
    });

    await db
      .update(orders)
      .set({
        providerOrderId: providerOrder.providerOrderId,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, createdOrder.id));

    return NextResponse.json({
      orderId: createdOrder.id,
      razorpayOrderId: providerOrder.providerOrderId,
      amountPaise: providerOrder.amountPaise,
      currency: providerOrder.currency,
      keyId: providerOrder.publicKeyId,
      userEmail: user.email || '',
    });
  } catch (err) {
    await db
      .update(orders)
      .set({ status: 'FAILED', updatedAt: new Date() })
      .where(eq(orders.id, createdOrder.id));

    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Unable to initiate Razorpay order right now.',
      },
      { status: 502 }
    );
  }
}
