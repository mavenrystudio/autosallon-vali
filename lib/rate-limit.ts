import { createHash } from 'node:crypto';
import { Prisma } from '@/prisma/generated/client';
import { prisma } from '@/lib/prisma';

type HeaderRecord = Record<string, string | string[] | undefined>;

export function clientAddress(headers: Headers | HeaderRecord): string | null {
  const get = (name: string) => {
    if (headers instanceof Headers) return headers.get(name);
    const value = headers[name] ?? headers[name.toLowerCase()];
    return Array.isArray(value) ? value[0] ?? null : value ?? null;
  };
  const forwarded =
    get('cf-connecting-ip')
    ?? get('x-real-ip')
    ?? get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded?.slice(0, 100) || null;
}

export async function consumeRateLimit(scope: string, address: string, limit: number, windowMs: number) {
  const now = new Date();
  const resetBefore = new Date(now.getTime() - windowMs);
  const key = createHash('sha256').update(`${scope}:${address}`).digest('hex');

  return prisma.$transaction(async (transaction) => {
    await transaction.rateLimit.deleteMany({
      where: { windowStartedAt: { lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
    });
    const counts = await transaction.$queryRaw<{ count: number }[]>(Prisma.sql`
      INSERT INTO "RateLimit" ("key", "windowStartedAt", "count")
      VALUES (${key}, ${now}, 1)
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "RateLimit"."windowStartedAt" <= ${resetBefore} THEN 1
          ELSE "RateLimit"."count" + 1
        END,
        "windowStartedAt" = CASE
          WHEN "RateLimit"."windowStartedAt" <= ${resetBefore} THEN ${now}
          ELSE "RateLimit"."windowStartedAt"
        END
      RETURNING "count"
    `);
    return Boolean(counts[0] && counts[0].count <= limit);
  });
}
