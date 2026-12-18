import { getMessages, type CopyBag, type Locale, type MessageKey } from './i18n';

// Client-safe: no database import lives here, because the admin editor and the
// route handler both need the key lists without pulling Prisma into a bundle.
export const COPY_PAGES = ['home', 'about', 'services', 'contact'] as const;
export type CopyPage = (typeof COPY_PAGES)[number];

export const PAGE_LABELS: Record<CopyPage, string> = {
  home: 'Ballina',
  about: 'Rreth nesh',
  services: 'Shërbimet',
  contact: 'Kontakt',
};

// Listed in the order the sentences appear on the page. Component chrome (nav,
// buttons, form labels) stays in code because it is shared across pages.
export const PAGE_KEYS: Record<CopyPage, MessageKey[]> = {
  home: [
    'heroLocation', 'heroTitleFirst', 'heroTitleSecond', 'heroDescription', 'heroBrowse', 'heroAbout',
    'heroScroll', 'heroAlt',
    'brandStatement', 'selectedVehicles', 'experienceTitle', 'experienceDescription', 'experiencePhotoCaption',
    'experienceAbout',
    'fourSimpleReasons', 'choice', 'choiceDescription', 'realPhotos', 'realPhotosDescription',
    'publishedDetails', 'publishedDetailsDescription', 'directContact', 'directContactDescription',
    'collectionsTitle', 'collectionsDescription', 'latestVehicles', 'latestVehiclesDescription',
    'contact', 'contactTitle', 'contactDescription',
  ],
  about: [
    'aboutTitle', 'aboutLede', 'aboutNumbers', 'aboutNumbersNote',
    'aboutPlace', 'aboutPlaceBody', 'aboutPlaceCaption', 'aboutDirections',
    'aboutOffice', 'aboutOfficeTitle', 'aboutOfficeBody', 'aboutOfficeCaption', 'aboutOfficeAlt', 'aboutOfficeVisit',
    'aboutSource', 'aboutSourceBody',
    'aboutLimits', 'aboutLimitsBody', 'aboutNot', 'aboutNotBody', 'aboutMakes', 'aboutMakesNote',
  ],
  services: [
    'servicesTitle', 'servicesLede', 'servicesVisit', 'servicesVisitBody', 'servicesImport', 'servicesImportBody',
    'servicesHistory', 'servicesHistoryBody', 'servicesNot', 'servicesNotBody', 'servicesAsk', 'servicesAskBody',
  ],
  contact: [
    'contactPageTitle', 'contactPageLede', 'contactWays', 'contactWhere', 'contactWhereBody', 'contactHours',
    'contactHoursBody', 'contactWritten', 'contactWrittenBody', 'contactForm', 'contactFormBody',
  ],
};

export function baseCopy(locale: Locale): CopyBag {
  return { ...getMessages(locale) };
}

// Sentences such as brandStatement carry live inventory figures; an override
// that drops one of them would print a literal {total} on the site.
export function placeholders(text: string): string[] {
  return [...text.matchAll(/\{([a-z]+)\}/gi)].map((match) => match[1].toLowerCase()).sort();
}

export function samePlaceholders(defaultText: string, override: string): boolean {
  return placeholders(defaultText).join(',') === placeholders(override).join(',');
}
