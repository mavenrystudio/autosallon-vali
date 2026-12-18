import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { clientAddress, consumeRateLimit } from '@/lib/rate-limit';
import { getOriginProblem } from '@/lib/public-form-security';
import { getMessages } from '@/lib/i18n';

export const runtime = 'nodejs';

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[+0-9()\s.-]{6,30}$/),
  email: z.union([z.literal(''), z.string().email().max(254)]).optional(),
  message: z.string().trim().min(5).max(5000),
  vehicleSlug: z.string().max(120).optional().nullable(),
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  const copy = getMessages(request.headers.get('x-ui-locale') === 'en' ? 'en' : 'sq');
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: copy.inquiriesUnavailable }, { status: 503 });
  }

  const originProblem = getOriginProblem(request);
  if (originProblem === 'mismatch') {
    return NextResponse.json({ error: copy.originNotAllowed }, { status: 403 });
  }
  if (originProblem === 'invalid') {
    return NextResponse.json({ error: copy.originInvalid }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: copy.invalidJson }, { status: 400 });
  }
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.requiredFields }, { status: 400 });
  }
  if (parsed.data.website) {
    return NextResponse.json({ error: copy.requestNotAccepted }, { status: 400 });
  }

  const address = clientAddress(request.headers);
  if (!address) {
    return NextResponse.json({ error: copy.sourceNotVerifiable }, { status: 503 });
  }

  const allowed = await consumeRateLimit('inquiry', address, 4, 15 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json({ error: copy.tooManyRequests }, { status: 429 });
  }
  const inquiry = parsed.data;

  try {
    const result = await prisma.$transaction(async (transaction) => {
      let vehicleId: string | null = null;
      if (inquiry.vehicleSlug) {
        const vehicle = await transaction.vehicle.findUnique({
          where: { slug: inquiry.vehicleSlug },
          select: { id: true, archived: true },
        });
        if (!vehicle || vehicle.archived) return 'vehicle-not-found' as const;
        vehicleId = vehicle.id;
      }

      await transaction.lead.create({
        data: {
          name: inquiry.name,
          phone: inquiry.phone,
          email: inquiry.email || null,
          vehicleId,
          vehicleSlug: inquiry.vehicleSlug || null,
          message: inquiry.message,
        },
      });
      return 'created' as const;
    });

    if (result === 'vehicle-not-found') {
      return NextResponse.json({ error: copy.vehicleGone }, { status: 404 });
    }
    return NextResponse.json({ accepted: true }, { status: 201 });
  } catch (error) {
    console.error('Failed to store customer inquiry:', error);
    return NextResponse.json({ error: copy.saveFailed }, { status: 500 });
  }
}
