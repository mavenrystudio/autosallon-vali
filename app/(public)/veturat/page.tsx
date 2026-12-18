import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { CatalogFilters } from '@/components/CatalogFilters';
import { CARD_SIZES, VehicleCard } from '@/components/VehicleCard';
import { getContact, getPublishedVehicles } from '@/lib/inventory';
import { whatsappHref } from '@/lib/format';
import { getMessages, localizeHref } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { vehicleListSchema } from '@/lib/structured-data';
import { siteOrigin } from '@/lib/site';
import {
  applyFilters,
  buildQuery,
  catalogOptions,
  filterChips,
  hasActiveFilters,
  modelOptions,
  pageWindow,
  paginate,
  parseFilters,
  type SearchParams,
} from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = getMessages(locale);
  return {
    title: copy.inventoryTitle,
    alternates: {
      canonical: localizeHref('/veturat', locale),
      languages: {
        sq: localizeHref('/veturat', 'sq'),
        en: localizeHref('/veturat', 'en'),
      },
    },
    description: locale === 'en'
      ? 'Browse Auto Salloni VALI’s inventory in Çagllavicë, Prishtina. Filter by make, model, year, fuel, transmission, availability, and mileage.'
      : 'Inventari i plotë i Auto Salloni VALI në Çagllavicë, Prishtinë. Kërkoni sipas markës, modelit, vitit, karburantit, transmisionit dhe kilometrazhit.',
  };
}

const pageLink =
  'inline-flex min-h-11 min-w-11 items-center justify-center border border-ivory/15 px-3 text-sm tabular-nums text-ivory/70 transition-colors hover:border-champagne hover:text-champagne';
const stepLink =
  'inline-flex min-h-11 items-center gap-2 border border-ivory/15 px-4 text-[12px] tracking-[0.14em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne';

export default async function VeturatPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [params, all, contact, locale] = await Promise.all([
    searchParams,
    getPublishedVehicles(),
    getContact(),
    getLocale(),
  ]);
  const filters = parseFilters(params);
  const options = catalogOptions(all);
  const models = modelOptions(all, filters.brand);
  const filtered = applyFilters(all, filters);
  const { items, page, pages, total } = paginate(filtered, filters.page);
  const chips = filterChips(filters, locale);
  const copy = getMessages(locale);
  const askMessage = `${copy.emptyAskMessage}${chips
    .map((chip) => `${chip.label}: ${chip.value}`)
    .join('; ')}`;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-24 pb-20 sm:px-6 sm:pt-32 sm:pb-24 lg:px-12 lg:pt-44 lg:pb-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleListSchema(items, locale, await siteOrigin())) }}
      />
      <header className="max-w-3xl">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
          <p className="eyebrow text-bronze">{copy.inventory}</p>
        </div>
        <h1 className="mt-4 font-display text-4xl leading-[1.02] text-ivory sm:mt-5 sm:text-5xl lg:text-7xl">{copy.inventoryTitle}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:mt-6">
          {hasActiveFilters(filters)
            ? locale === 'en'
              ? `${total} ${copy.inventoryMatches}`
              : `${total} ${copy.inventoryOf} ${all.length} ${copy.inventoryMatches}`
            : `${all.length} ${copy.inventoryPublished}`}
        </p>
        {filtered.some((vehicle) => vehicle.status === 'unverified') && (
          <p className="mt-2 text-xs leading-relaxed text-muted/80">{copy.availabilityNote}</p>
        )}
      </header>

      <div className="mt-8 border-y border-ivory/10 py-6 sm:mt-10 sm:py-8 lg:mt-12">
        <CatalogFilters
          brands={options.brands}
          models={models}
          fuels={options.fuels}
          transmissions={options.transmissions}
          minYear={options.minYear}
          maxYear={options.maxYear}
          locale={locale}
        />
      </div>

      {chips.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.key}
              href={localizeHref(buildQuery(filters, { ...chip.overrides, page: 1 }), locale)}
              aria-label={`${copy.removeFilter}: ${chip.label} ${chip.value}`}
              className="group inline-flex min-h-11 items-center gap-2.5 border border-ivory/20 py-2 pl-4 pr-3 transition-colors hover:border-champagne"
            >
              <span className="text-sm text-muted">{chip.label}</span>
              <span className="text-sm text-ivory">{chip.value}</span>
              <X className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-champagne" aria-hidden />
            </Link>
          ))}
          <Link
            href={localizeHref('/veturat', locale)}
            className="inline-flex min-h-11 items-center px-2 text-sm text-champagne transition-colors hover:text-ivory"
          >
            {copy.clearFilters}
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <section className="mt-14 border border-ivory/15 px-6 py-16 text-center sm:px-10">
          <h2 className="font-display text-3xl text-ivory sm:text-4xl">{copy.noVehicles}</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">{copy.emptySuggestions}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={localizeHref('/veturat', locale)}
              className="inline-flex min-h-11 items-center bg-ivory px-6 text-[12px] tracking-[0.14em] uppercase text-ink transition-colors hover:bg-champagne"
            >
              {copy.clearFilters}
            </Link>
            {chips.length > 0 && (
              <a
                href={whatsappHref(contact.whatsapp, askMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border border-ivory/25 px-6 text-[12px] tracking-[0.14em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne"
              >
                {copy.emptyAsk}
              </a>
            )}
          </div>
        </section>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:mt-14 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((vehicle, i) => (
              <VehicleCard
                key={vehicle.slug}
                vehicle={vehicle}
                sizes={CARD_SIZES.quarter}
                showFeatured
                priority={i < 4}
                locale={locale}
              />
            ))}
          </div>

          {pages > 1 && (
            <nav aria-label={copy.pageNav} className="mt-20 border-t border-ivory/10 pt-8">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={localizeHref(buildQuery(filters, { page: page - 1 }), locale)}
                    className={stepLink}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    {copy.previous}
                  </Link>
                )}

                {pageWindow(page, pages).map((entry, index) =>
                  entry === 'gap' ? (
                    <span key={`gap-${index}`} aria-hidden className="px-2 text-sm text-muted">
                      …
                    </span>
                  ) : entry === page ? (
                    <span
                      key={entry}
                      aria-current="page"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center border border-champagne/60 px-3 text-sm text-champagne tabular-nums"
                    >
                      {entry}
                    </span>
                  ) : (
                    <Link
                      key={entry}
                      href={localizeHref(buildQuery(filters, { page: entry }), locale)}
                      aria-label={`${copy.page} ${entry}`}
                      className={pageLink}
                    >
                      {entry}
                    </Link>
                  ),
                )}

                {page < pages && (
                  <Link
                    href={localizeHref(buildQuery(filters, { page: page + 1 }), locale)}
                    className={stepLink}
                  >
                    {copy.next}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </div>

              <p className="mt-6 text-center text-xs tracking-[0.2em] uppercase text-muted">
                {copy.page} {page} {copy.of} {pages}
              </p>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
