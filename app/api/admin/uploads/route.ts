import { randomUUID } from 'node:crypto';
import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { authorizeAdminApi } from '@/lib/admin';
import { getObjectStorage } from '@/lib/object-storage';

export const runtime = 'nodejs';

const MAX_FILE_SIZE = 12 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  const authorization = await authorizeAdminApi();
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_FILE_SIZE + 256 * 1024) {
    return NextResponse.json({ error: 'Skedari tejkalon kufirin prej 12 MB.' }, { status: 413 });
  }

  let storage: ReturnType<typeof getObjectStorage>;
  try {
    storage = getObjectStorage();
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Konfigurimi i hapësirës së fotografive mungon.' },
      { status: 503 },
    );
  }

  const form = await request.formData();
  const file = form.get('file');
  const rawSlug = form.get('slug');
  const rawAlt = form.get('alt');
  if (!(file instanceof File) || typeof rawSlug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawSlug)) {
    return NextResponse.json({ error: 'Fotografia ose emri i veturës nuk është i vlefshëm.' }, { status: 400 });
  }
  if (!ACCEPTED_TYPES.has(file.type) || file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Përdorni JPG, PNG ose WebP deri në 12 MB.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let source: ReturnType<typeof sharp>;
  try {
    source = sharp(buffer, { limitInputPixels: MAX_PIXELS }).rotate();
    const metadata = await source.metadata();
    if (
      !metadata.width
      || !metadata.height
      || metadata.width * metadata.height > MAX_PIXELS
      || !['jpeg', 'png', 'webp'].includes(metadata.format ?? '')
    ) {
      return NextResponse.json({ error: 'Përmasat e fotografisë nuk janë të vlefshme.' }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Skedari nuk mund të lexohet si fotografi.' }, { status: 400 });
  }

  const large = source.clone().resize({ width: 1800, height: 1400, fit: 'inside', withoutEnlargement: true });
  const small = source.clone().resize({ width: 640, fit: 'inside', withoutEnlargement: true });
  const [jpg, webp, avif, smallJpg, smallWebp, smallAvif] = await Promise.all([
    large.clone().jpeg({ quality: 84, mozjpeg: true }).toBuffer(),
    large.clone().webp({ quality: 82 }).toBuffer(),
    large.clone().avif({ quality: 55 }).toBuffer(),
    small.clone().jpeg({ quality: 82, mozjpeg: true }).toBuffer(),
    small.clone().webp({ quality: 80 }).toBuffer(),
    small.clone().avif({ quality: 52 }).toBuffer(),
  ]);
  const dimensions = await sharp(jpg).metadata();
  if (!dimensions.width || !dimensions.height) {
    return NextResponse.json({ error: 'Nuk u arrit të përgatitet fotografia.' }, { status: 500 });
  }

  const keyBase = `vehicles/${rawSlug}/${randomUUID()}`;
  const assets = [
    { suffix: '.jpg', type: 'image/jpeg', body: jpg },
    { suffix: '.webp', type: 'image/webp', body: webp },
    { suffix: '.avif', type: 'image/avif', body: avif },
    { suffix: '-640.jpg', type: 'image/jpeg', body: smallJpg },
    { suffix: '-640.webp', type: 'image/webp', body: smallWebp },
    { suffix: '-640.avif', type: 'image/avif', body: smallAvif },
  ];
  const uploaded: string[] = [];

  try {
    for (const asset of assets) {
      const key = `${keyBase}${asset.suffix}`;
      await storage.client.send(new PutObjectCommand({
        Bucket: storage.bucket,
        Key: key,
        Body: asset.body,
        ContentType: asset.type,
        CacheControl: 'public, max-age=31536000, immutable',
      }));
      uploaded.push(key);
    }
  } catch (error) {
    await Promise.all(
      uploaded.map((Key) => storage.client.send(new DeleteObjectCommand({ Bucket: storage.bucket, Key }))),
    );
    console.error('Failed to upload vehicle image:', error);
    return NextResponse.json({ error: 'Ngarkimi i fotografisë dështoi.' }, { status: 502 });
  }

  const url = (suffix: string) => storage.publicUrl(`${keyBase}${suffix}`);
  return NextResponse.json({
    file: url('.jpg'),
    webp: url('.webp'),
    avif: url('.avif'),
    variants: [{
      width: 640,
      jpg: url('-640.jpg'),
      webp: url('-640.webp'),
      avif: url('-640.avif'),
    }],
    width: dimensions.width,
    height: dimensions.height,
    alt: typeof rawAlt === 'string' && rawAlt.trim() ? rawAlt.trim().slice(0, 180) : file.name.slice(0, 180),
    sourcePhotoUrl: null,
  });
}
