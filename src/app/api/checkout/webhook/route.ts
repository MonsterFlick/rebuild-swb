import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import { entitlements, orderItems, orders } from '@/db/schema';
import { getPaymentProvider } from '@/lib/payments/razorpay';

interface RazorpayWebhookEvent {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
      };
    };
    refund?: {
      entity?: {
        payment_id?: string;
      };
    };
  };
}

export async function POST(request: Request) {
  const signature = request.headers.get('x-razorpay-signature') || '';
  const rawBody = await request.text();

  const provider = getPaymentProvider();
  const valid = await provider.verifyWebhook(rawBody, signature);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Malformed webhook JSON.' }, { status: 400 });
  }

  const db = getDb();
  const eventName = event.event || '';
  const providerOrderId =
    event.payload?.payment?.entity?.order_id || event.payload?.order?.entity?.id;
  const providerPaymentId =
    event.payload?.payment?.entity?.id || event.payload?.refund?.entity?.payment_id;

  if (eventName === 'payment.captured' || eventName === 'order.paid') {
    if (providerOrderId) {
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.providerOrderId, providerOrderId))
        .limit(1);

      if (order) {
        await db
          .update(orders)
          .set({
            status: 'PAID',
            providerPaymentId: providerPaymentId || order.providerPaymentId,
            updatedAt: new Date(),
          })
          .where(eq(orders.id, order.id));

        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));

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
      }
    }
  } else if (eventName === 'payment.failed' && providerOrderId) {
    await db
      .update(orders)
      .set({ status: 'FAILED', updatedAt: new Date() })
      .where(eq(orders.providerOrderId, providerOrderId));
  } else if (eventName === 'refund.created' && providerPaymentId) {
    await db
      .update(orders)
      .set({ status: 'REFUNDED', updatedAt: new Date() })
      .where(eq(orders.providerPaymentId, providerPaymentId));
  }

  return NextResponse.json({ received: true });
}
