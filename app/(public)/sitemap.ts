import type { MetadataRoute } from 'next';
import { getPublishedVehicles } from '@/lib/inventory';
import { localizeHref } from '@/lib/i18n';
import { siteOrigin } from '@/lib/site';

export const dynamic = 'force-dynamic';

// Both locales appear as <loc> entries that reference each other, so a crawler
// that reads only <loc> still discovers every page it can actually serve.
function bilingual(path: string, origin: string, options: {
  lastModified?: Date | undefined;
  changeFrequency: 'daily' | 'weekly';
  priority: number;
}): MetadataRoute.Sitemap {
  const languages = {
    sq: `${origin}${localizeHref(path, 'sq')}`,
    en: `${origin}${localizeHref(path, 'en')}`,
    'x-default': `${origin}${localizeHref(path, 'sq')}`,
  };
  return (['sq', 'en'] as const).map((locale) => ({
    url: `${origin}${localizeHref(path, locale)}`,
    ...options,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // In development this is the address the browser used, so localhost and a LAN
  // address both produce usable links; production uses the canonical URL.
  const origin = await siteOrigin();
  if (!origin) throw new Error('Set NEXT_PUBLIC_SITE_URL to the canonical production website URL.');

  const vehicles = await getPublishedVehicles();
  const pages = [
    ...bilingual('/', origin, { changeFrequency: 'daily', priority: 1 }),
    ...bilingual('/veturat', origin, { changeFrequency: 'daily', priority: 0.9 }),
    ...bilingual('/rreth-nesh', origin, { changeFrequency: 'weekly', priority: 0.6 }),
    ...bilingual('/sherbimet', origin, { changeFrequency: 'weekly', priority: 0.6 }),
    ...bilingual('/kontakt', origin, { changeFrequency: 'weekly', priority: 0.6 }),
  ];

  for (const vehicle of vehicles) {
    pages.push(...bilingual(`/veturat/${encodeURIComponent(vehicle.slug)}`, origin, {
      ...(vehicle.postedAt ? { lastModified: new Date(`${vehicle.postedAt}T00:00:00.000Z`) } : {}),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
  }

  return pages;
}
