import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@/prisma/generated/client';
import { authorizeAdminApi } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

const selectionSchema = z.object({
  ids: z.array(z.string().min(1).max(200)).max(5),
}).strict().refine(({ ids }) => new Set(ids).size === ids.length, {
  message: 'A vehicle can only be selected once.',
  path: ['ids'],
});

export async function GET() {
  const authorization = await authorizeAdminApi();
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Administrimi kërkon DATABASE_URL.' }, { status: 503 });
  }

  const vehicles = await prisma.vehicle.findMany({
    where: { published: true, archived: false },
    select: { id: true, brand: true, model: true, year: true, featured: true, featuredOrder: true },
    orderBy: [{ featuredOrder: 'asc' }, { brand: 'asc' }, { model: 'asc' }, { id: 'asc' }],
  });
  return NextResponse.json(vehicles);
}

export async function PUT(request: Request) {
  const authorization = await authorizeAdminApi(['ADMIN']);
  if (!authorization.session) {
    return NextResponse.json({ error: 'Vetëm administratori mund të ndryshojë përzgjedhjen e faqes kryesore.' }, { status: authorization.status });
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
  const parsed = selectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Përzgjedhja duhet të përmbajë deri në pesë vetura të ndryshme.' }, { status: 400 });
  }

  const { ids } = parsed.data;
  const eligible = await prisma.vehicle.findMany({
    where: { id: { in: ids }, published: true, archived: false },
    select: { id: true },
  });
  const eligibleIds = new Set(eligible.map((vehicle) => vehicle.id));
  const invalidIds = ids.filter((id) => !eligibleIds.has(id));
  if (invalidIds.length) {
    return NextResponse.json({
      error: `Vetëm veturat e publikuara dhe jo të arkivuara mund të përzgjidhen: ${invalidIds.join(', ')}.`,
    }, { status: 400 });
  }

  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.vehicle.updateMany({
        where: { featured: true },
        data: { featured: false, featuredOrder: null },
      });
      for (const [featuredOrder, id] of ids.entries()) {
        const updated = await transaction.vehicle.updateMany({
          where: { id, published: true, archived: false },
          data: { featured: true, featuredOrder },
        });
        if (updated.count !== 1) throw new Error(`Vehicle ${id} changed eligibility while saving the featured selection.`);
      }
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return NextResponse.json({ ids });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      return NextResponse.json({ error: 'Përzgjedhja ndryshoi njëkohësisht. Ringarkoni faqen dhe provoni përsëri.' }, { status: 409 });
    }
    console.error('Failed to update homepage featured vehicles:', error);
    return NextResponse.json({ error: 'Ruajtja e përzgjedhjes së faqes kryesore dështoi.' }, { status: 500 });
  }
}
