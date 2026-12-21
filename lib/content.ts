import { prisma } from './prisma';
import { type CopyBag, type Locale, type MessageKey } from './i18n';
import { PAGE_KEYS, baseCopy, type CopyPage } from './content-keys';

export { COPY_PAGES, PAGE_KEYS, PAGE_LABELS, baseCopy, placeholders, samePlaceholders } from './content-keys';
export type { CopyPage } from './content-keys';

/** The shipped wording plus whatever the dealership has stored for this page. */
export async function getPageCopy(page: CopyPage, locale: Locale): Promise<CopyBag> {
  const allowed = new Set<string>(PAGE_KEYS[page]);
  if (process.env.INVENTORY_SOURCE === 'file') return baseCopy(locale);
  const rows = await prisma.pageCopy.findMany({ where: { page, locale } });
  const copy = baseCopy(locale);
  for (const row of rows) {
    if (allowed.has(row.key)) copy[row.key as MessageKey] = row.value;
  }
  return copy;
}
