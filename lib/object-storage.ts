import { S3Client } from '@aws-sdk/client-s3';

let client: S3Client | null = null;

export function getObjectStorage() {
  const bucket = process.env.S3_BUCKET;
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

  if (!bucket || !publicBaseUrl || !accessKeyId || !secretAccessKey) {
    throw new Error('S3_BUCKET, S3_PUBLIC_BASE_URL, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY are required for uploads.');
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(publicBaseUrl);
  } catch {
    throw new Error('S3_PUBLIC_BASE_URL must be a valid HTTPS URL.');
  }
  const localHttp = process.env.NODE_ENV !== 'production'
    && baseUrl.protocol === 'http:'
    && ['localhost', '127.0.0.1'].includes(baseUrl.hostname);
  if (baseUrl.protocol !== 'https:' && !localHttp) {
    throw new Error('S3_PUBLIC_BASE_URL must use HTTPS outside local development.');
  }

  if (!client) {
    client = new S3Client({
      region: process.env.S3_REGION || 'auto',
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.S3_ENDPOINT),
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  const base = publicBaseUrl.endsWith('/') ? publicBaseUrl : `${publicBaseUrl}/`;
  return {
    client,
    bucket,
    publicUrl: (key: string) => new URL(key, base).toString(),
  };
}
