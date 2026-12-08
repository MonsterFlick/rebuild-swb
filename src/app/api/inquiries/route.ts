import { NextResponse } from 'next/server';
import { and, count, eq, gte } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import { inquiries } from '@/db/schema';
import { getServerEnv } from '@/env';
import { inquirySchema } from '@/lib/validation/inquiry';
import { dispatchInquiryNotification } from '@/lib/notifications/inquiry-alert';
import { getClientIp, sha256Hex } from '@/lib/utils';

const MAX_INQUIRIES_PER_HOUR = 5;

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const { TURNSTILE_SECRET_KEY } = getServerEnv();
  if (!TURNSTILE_SECRET_KEY) {
    // Allow local dev testing when Turnstile secret is not configured
    return process.env.NODE_ENV !== 'production';
  }
  if (!token) return false;

  const form = new URLSearchParams();
  form.set('secret', TURNSTILE_SECRET_KEY);
  form.set('response', token);
  if (ip !== 'unknown') form.set('remoteip', ip);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Validation failed.',
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const clientIp = getClientIp(request.headers);
  const ipHash = await sha256Hex(`swb-inquiry:${clientIp}`);

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, clientIp);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: 'Human verification failed. Please complete the Turnstile check.' },
      { status: 403 }
    );
  }

  let inquiryId = crypto.randomUUID();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recent = await db
      .select({ total: count() })
      .from(inquiries)
      .where(and(eq(inquiries.ipHash, ipHash), gte(inquiries.createdAt, oneHourAgo)));

    if ((recent[0]?.total ?? 0) >= MAX_INQUIRIES_PER_HOUR) {
      return NextResponse.json(
        { error: 'Too many submissions from your network. Please try again later or message us on WhatsApp.' },
        { status: 429 }
      );
    }

    const [inserted] = await db
      .insert(inquiries)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        projectType: parsed.data.projectType,
        budgetRange: parsed.data.budgetRange,
        timeline: parsed.data.timeline,
        brief: parsed.data.brief,
        ipHash,
        status: 'NEW',
      })
      .returning({ id: inquiries.id });

    if (inserted?.id) {
      inquiryId = inserted.id;
    }
  } else if (process.env.NODE_ENV === 'production' && !getServerEnv().NOTIFY_WEBHOOK_URL) {
    return NextResponse.json(
      { error: 'Inquiry delivery is not configured on the server.' },
      { status: 503 }
    );
  }

  await dispatchInquiryNotification(parsed.data, inquiryId);

  return NextResponse.json(
    {
      id: inquiryId,
      message: 'Brief received. Expect a direct reply within 24 hours.',
    },
    { status: 201 }
  );
}
