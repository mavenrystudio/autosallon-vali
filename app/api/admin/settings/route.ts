import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { authorizeAdminApi } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import { siteSettingsInputSchema } from '@/lib/site-settings';

export const runtime = 'nodejs';

export async function PUT(request: Request) {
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
  const parsed = siteSettingsInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Cilësimet nuk janë të vlefshme.', details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    await prisma.siteSettings.update({
      where: { id: 'default' },
      data: parsed.data,
    });
    for (const route of [
      '/',
      '/en',
      '/kontakt',
      '/en/kontakt',
      '/rreth-nesh',
      '/en/rreth-nesh',
      '/sherbimet',
      '/en/sherbimet',
    ]) {
      revalidatePath(route);
    }
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error('Failed to update site settings:', error);
    return NextResponse.json({ error: 'Ruajtja e cilësimeve dështoi.' }, { status: 500 });
  }
}
