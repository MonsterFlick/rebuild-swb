import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { downloadLogs, entitlements } from '@/db/schema';
import { getStoreProductBySlug } from '@/content/store/products';
import { createSignedR2DownloadUrl } from '@/lib/r2/presign';
import { getClientIp, sha256Hex } from '@/lib/utils';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Authentication required to download SoWeBuild releases.' },
      { status: 401 }
    );
  }

  const { slug } = await params;
  const product = getStoreProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: 'Release not found.' }, { status: 404 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured on the server.' },
      { status: 503 }
    );
  }

  const db = getDb();
  const [entitlement] = await db
    .select()
    .from(entitlements)
    .where(and(eq(entitlements.userId, user.id), eq(entitlements.productSlug, product.slug)))
    .limit(1);

  if (!entitlement) {
    return NextResponse.json(
      { error: 'You do not have an active claim or purchase for this release.' },
      { status: 403 }
    );
  }

  const ipHash = await sha256Hex(`swb-dl:${getClientIp(request.headers)}`);
  await db.insert(downloadLogs).values({
    userId: user.id,
    productSlug: product.slug,
    assetKey: product.r2AssetKey,
    ipHash,
  });

  try {
    const signedUrl = await createSignedR2DownloadUrl(product.r2AssetKey, 120);
    return NextResponse.redirect(signedUrl, 302);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Unable to sign Cloudflare R2 release URL.',
      },
      { status: 503 }
    );
  }
}
