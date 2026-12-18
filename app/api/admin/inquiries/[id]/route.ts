import { LeadStatus } from '@/prisma/generated/client';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authorizeAdminApi } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  status: z.enum(['NEW', 'READ', 'CONTACTED', 'NEGOTIATING', 'COMPLETED', 'CLOSED']),
}).strict();

export const runtime = 'nodejs';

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
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Statusi nuk është i vlefshëm.' }, { status: 400 });
  }

  const { id } = await params;
  const updated = await prisma.lead.updateMany({
    where: { id },
    data: { status: LeadStatus[parsed.data.status] },
  });
  if (updated.count === 0) return NextResponse.json({ error: 'Kërkesa nuk u gjet.' }, { status: 404 });
  return NextResponse.json({ status: parsed.data.status });
}
