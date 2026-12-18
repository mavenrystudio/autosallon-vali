import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authorizeAdminApi } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

type RouteContext = { params: Promise<{ id: string }> };
const noteSchema = z.object({ note: z.string().trim().min(2).max(5000) }).strict();

export const runtime = 'nodejs';

export async function POST(request: Request, { params }: RouteContext) {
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
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Shënimi duhet të ketë 2 deri në 5000 karaktere.' }, { status: 400 });
  }

  const { id } = await params;
  try {
    const lead = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!lead) return NextResponse.json({ error: 'Kërkesa nuk u gjet.' }, { status: 404 });

    const note = await prisma.leadNote.create({
      data: { leadId: lead.id, authorId: authorization.session.user.id, note: parsed.data.note },
      select: { id: true, note: true, createdAt: true },
    });
    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error('Failed to store internal lead note:', error);
    return NextResponse.json({ error: 'Ruajtja e shënimit dështoi.' }, { status: 500 });
  }
}
