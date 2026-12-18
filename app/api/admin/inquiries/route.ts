import { NextResponse } from 'next/server';
import { authorizeAdminApi } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET() {
  const authorization = await authorizeAdminApi();
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Administrimi kërkon DATABASE_URL.' }, { status: 503 });
  }

  const inquiries = await prisma.lead.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    take: 500,
  });
  return NextResponse.json(inquiries);
}
