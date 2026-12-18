import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { authorizeAdminApi } from '@/lib/admin';
import { COPY_PAGES, PAGE_KEYS, baseCopy, samePlaceholders } from '@/lib/content';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

const saveSchema = z
  .object({
    page: z.enum(COPY_PAGES),
    locale: z.enum(['sq', 'en']),
    values: z.record(z.string(), z.string().max(4000)),
  })
  .strict();

export async function PUT(request: Request) {
  const authorization = await authorizeAdminApi(['ADMIN']);
  if (!authorization.session) {
    return NextResponse.json({ error: 'Nuk keni leje për këtë veprim.' }, { status: authorization.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Trupi i kërkesës nuk është JSON i vlefshëm.' }, { status: 400 });
  }
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Faqja, gjuha ose fushat nuk janë të vlefshme.' }, { status: 400 });
  }

  const { page, locale, values } = parsed.data;
  const allowed = new Set<string>(PAGE_KEYS[page]);
  const defaults = baseCopy(locale);

  const writes: { key: string; value: string }[] = [];
  const clears: string[] = [];
  for (const [key, raw] of Object.entries(values)) {
    if (!allowed.has(key)) {
      return NextResponse.json({ error: `Fusha “${key}” nuk bëhet pjesë e kësaj faqeje.` }, { status: 400 });
    }
    const value = raw.trim();
    if (!value) {
      clears.push(key);
      continue;
    }
    if (!samePlaceholders(defaults[key as keyof typeof defaults], value)) {
      return NextResponse.json({
        error: `“${key}” kërkon të njëjtat vende bosh si teksti origjinal.`,
      }, { status: 400 });
    }
    writes.push({ key, value });
  }

  await prisma.$transaction([
    prisma.pageCopy.deleteMany({ where: { page, locale, key: { in: clears } } }),
    ...writes.map(({ key, value }) =>
      prisma.pageCopy.upsert({
        where: { page_locale_key: { page, locale, key } },
        create: { page, locale, key, value },
        update: { value },
      }),
    ),
  ]);

  revalidatePage(page);
  return NextResponse.json({ saved: writes.length, cleared: clears.length });
}

// The public pages are force-dynamic, so the server renders fresh wording on the
// next request; this clears the router cache of a tab that already has the page open.
function revalidatePage(page: (typeof COPY_PAGES)[number]) {
  const paths = {
    home: ['/', '/en'],
    about: ['/rreth-nesh', '/en/rreth-nesh'],
    services: ['/sherbimet', '/en/sherbimet'],
    contact: ['/kontakt', '/en/kontakt'],
  } as const;
  for (const path of paths[page]) revalidatePath(path);
}
