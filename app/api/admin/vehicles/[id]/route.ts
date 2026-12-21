import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@/prisma/generated/client';
import { prisma } from '@/lib/prisma';
import { authorizeAdminApi } from '@/lib/admin';
import { toDatabaseStatus } from '@/lib/inventory';
import { slugifyVehicle, vehicleInputSchema } from '@/lib/vehicle-input';

type RouteContext = { params: Promise<{ id: string }> };

export const runtime = 'nodejs';

/** The list screen changes one field at a time; at least one has to be present. */
const quickChangeSchema = z
  .object({
    archived: z.boolean(),
    published: z.boolean(),
    status: z.enum(['available', 'reserved', 'sold', 'unverified']),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'Asnjë ndryshim nuk u dërgua.' });

export async function PUT(request: Request, { params }: RouteContext) {
  const authorization = await authorizeAdminApi();
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Administrimi kërkon DATABASE_URL.' }, { status: 503 });
  }

  const { id } = await params;
  const existing = await prisma.vehicle.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Vetura nuk u gjet.' }, { status: 404 });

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
  if (input.archived !== existing.archived && authorization.session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Vetëm administratori mund ta arkivojë veturën.' }, { status: 403 });
  }
  const slug = input.slug || slugifyVehicle(input.brand, input.model, input.year);

  try {
    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        slug,
        sourceUrl: input.sourceUrl || null,
        postedAt: input.postedAt || null,
        brand: input.brand,
        model: input.model,
        year: input.year,
        mileageKm: input.mileageKm,
        engine: input.engine || null,
        fuel: input.fuel || null,
        transmission: input.transmission || null,
        price: input.price,
        currency: input.currency,
        pricePublished: input.price != null && input.currency != null && input.pricePublished,
        status: toDatabaseStatus(input.status),
        published: input.published,
        featured: input.published && !input.archived ? existing.featured : false,
        featuredOrder: input.published && !input.archived ? existing.featuredOrder : null,
        archived: input.archived,
        equipment: input.equipment,
        description: input.description,
        images: input.images as Prisma.InputJsonArray,
        clusterKey: `${input.brand}|${input.model}|${input.year ?? ''}`,
      },
    });
    return NextResponse.json({ id: vehicle.id, slug: vehicle.slug });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Kjo lidhje veture ekziston. Ndryshoni slug-un.' }, { status: 409 });
    }
    console.error('Failed to update vehicle:', error);
    return NextResponse.json({ error: 'Përditësimi i veturës dështoi.' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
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
  const parsed = quickChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Kërkesa nuk është e vlefshme.' }, { status: 400 });
  }
  const change = parsed.data;
  if (change.archived !== undefined && authorization.session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Vetëm administratori mund ta arkivojë veturën.' }, { status: 403 });
  }

  const { id } = await params;
  if (change.published === true) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      select: { archived: true },
    });
    if (!vehicle) return NextResponse.json({ error: 'Vetura nuk u gjet.' }, { status: 404 });
    if (vehicle.archived) {
      return NextResponse.json({ error: 'Veturat e arkivuara nuk mund të publikohen.' }, { status: 400 });
    }
  }
  const data: Prisma.VehicleUpdateManyMutationInput = {};
  if (change.archived !== undefined) data.archived = change.archived;
  if (change.published !== undefined) data.published = change.published;
  if (change.archived === true) {
    data.published = false;
    data.featured = false;
    data.featuredOrder = null;
  }
  if (change.status !== undefined) data.status = toDatabaseStatus(change.status);

  const updated = await prisma.vehicle.updateMany({ where: { id }, data });
  if (updated.count === 0) return NextResponse.json({ error: 'Vetura nuk u gjet.' }, { status: 404 });
  return NextResponse.json(change);
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const authorization = await authorizeAdminApi(['ADMIN']);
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
  const confirm = body && typeof body === 'object' && 'confirm' in body && typeof body.confirm === 'string' ? body.confirm : '';

  const { id } = await params;
  const existing = await prisma.vehicle.findUnique({ where: { id }, select: { slug: true } });
  if (!existing) return NextResponse.json({ error: 'Vetura nuk u gjet.' }, { status: 404 });
  if (confirm !== existing.slug) {
    return NextResponse.json({ error: 'Shkruani saktë emrin e faqes (slug) për të konfirmuar fshirjen.' }, { status: 400 });
  }

  // Photographs stay on disk and in object storage; only the record and its
  // dependent rows are removed.
  await prisma.vehicle.delete({ where: { id } });
  return NextResponse.json({ deleted: true, id });
}
