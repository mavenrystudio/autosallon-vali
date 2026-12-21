import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { Prisma } from '@/prisma/generated/client';
import { prisma } from '@/lib/prisma';
import { authorizeAdminApi } from '@/lib/admin';
import { toDatabaseStatus } from '@/lib/inventory';
import { slugifyVehicle, vehicleInputSchema } from '@/lib/vehicle-input';

export const runtime = 'nodejs';

export async function GET() {
  const authorization = await authorizeAdminApi();
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Administrimi kërkon DATABASE_URL.' }, { status: 503 });
  }

  const vehicles = await prisma.vehicle.findMany({ orderBy: [{ updatedAt: 'desc' }] });
  return NextResponse.json(vehicles);
}

export async function POST(request: Request) {
  const authorization = await authorizeAdminApi();
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Administrimi kërkon DATABASE_URL.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Trupi i kërkesës nuk është JSON i vlefshëm.' }, { status: 400 });
  }
  const parsed = vehicleInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Të dhënat e veturës nuk janë të vlefshme.', details: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;
  if (input.archived && authorization.session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Vetëm administratori mund ta arkivojë veturën.' }, { status: 403 });
  }
  const id = randomUUID();
  const slug = input.slug || slugifyVehicle(input.brand, input.model, input.year);
  const data = {
    id,
    slug,
    canonicalId: `manual-${id}`,
    sourceUrl: input.sourceUrl || null,
    postedAt: input.postedAt || null,
    brand: input.brand,
    model: input.model,
    trim: null,
    year: input.year,
    month: null,
    mileageKm: input.mileageKm,
    mileageNote: null,
    engine: input.engine || null,
    power: null,
    fuel: input.fuel || null,
    transmission: input.transmission || null,
    price: input.price,
    currency: input.currency,
    pricePublished: input.price != null && input.currency != null && input.pricePublished,
    status: toDatabaseStatus(input.status),
    featured: false,
    featuredOrder: null,
    published: input.published,
    equipment: input.equipment,
    description: input.description,
    sourceCaption: '',
    images: input.images as Prisma.InputJsonArray,
    clusterKey: `${input.brand}|${input.model}|${input.year ?? ''}`,
    archived: input.archived,
    duplicateOf: null,
    archivedReason: null,
    alsoAdvertised: null,
    galleryNote: null,
  };

  try {
    const vehicle = await prisma.vehicle.create({ data });
    return NextResponse.json({ id: vehicle.id, slug: vehicle.slug }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Kjo lidhje veture ekziston. Ndryshoni slug-un.' }, { status: 409 });
    }
    console.error('Failed to create vehicle:', error);
    return NextResponse.json({ error: 'Ruajtja e veturës dështoi.' }, { status: 500 });
  }
}
