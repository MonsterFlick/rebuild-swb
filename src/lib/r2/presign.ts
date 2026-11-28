import { AwsClient } from 'aws4fetch';
import { getServerEnv } from '@/env';

export async function createSignedR2DownloadUrl(
  assetKey: string,
  expiresSeconds = 120
): Promise<string> {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } =
    getServerEnv();

  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    throw new Error('Cloudflare R2 credentials are not configured on the server.');
  }

  const r2 = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: 's3',
    region: 'auto',
  });

  const cleanKey = assetKey.replace(/^\/+/, '');
  const fileName = cleanKey.split('/').pop() || 'sowebuild-release';
  const encodedPath = cleanKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const url = new URL(
    `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${encodeURIComponent(R2_BUCKET_NAME)}/${encodedPath}`
  );
  url.searchParams.set('X-Amz-Expires', String(expiresSeconds));
  url.searchParams.set(
    'response-content-disposition',
    `attachment; filename="${fileName.replace(/"/g, '')}"`
  );

  const signedRequest = await r2.sign(new Request(url.toString(), { method: 'GET' }), {
    aws: { signQuery: true },
  });

  return signedRequest.url;
}
