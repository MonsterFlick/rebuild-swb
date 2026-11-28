import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { entitlements, orderItems, orders } from '@/db/schema';
import { getPaymentProvider } from '@/lib/payments/razorpay';

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Missing Razorpay verification fields.' }, { status: 400 });
  }

  const provider = getPaymentProvider();
  const isValid = await provider.verifyPayment({
    providerOrderId: parsed.data.razorpay_order_id,
    providerPaymentId: parsed.data.razorpay_payment_id,
    signature: parsed.data.razorpay_signature,
  });

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid Razorpay payment signature.' }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.providerOrderId, parsed.data.razorpay_order_id),
        eq(orders.userId, user.id)
      )
    )
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: 'Order not found for your account.' }, { status: 404 });
  }

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  await db
    .update(orders)
    .set({
      status: 'PAID',
      providerPaymentId: parsed.data.razorpay_payment_id,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, order.id));

  for (const item of items) {
    await db
      .insert(entitlements)
      .values({
        userId: order.userId,
        productSlug: item.productSlug,
        source: 'PURCHASE',
        orderId: order.id,
      })
      .onConflictDoUpdate({
        target: [entitlements.userId, entitlements.productSlug],
        set: {
          source: 'PURCHASE',
          orderId: order.id,
        },
      });
  }

  return NextResponse.json({
    ok: true,
    orderId: order.id,
    unlockedSlugs: items.map((i) => i.productSlug),
  });
}
