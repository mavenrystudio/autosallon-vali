import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Hero } from '@/components/Hero';
import { FeatureVehicle } from '@/components/FeatureVehicle';
import { CARD_SIZES, VehicleCard } from '@/components/VehicleCard';
import { ContactSection } from '@/components/ContactSection';
import { Reveal } from '@/components/Reveal';
import { VehicleImage } from '@/components/VehicleImage';
import { VideoShowcase } from '@/components/VideoShowcase';
import { localizeHref } from '@/lib/i18n';
import { getPageCopy } from '@/lib/content';
import { getLocale } from '@/lib/i18n-server';
import { autoDealerSchema } from '@/lib/structured-data';
import { lotRows, lotWide } from '@/lib/dealership-photos';
import { siteOrigin } from '@/lib/site';
import type { Vehicle } from '@/lib/vehicle-schema';
import {
  getContact,
  getFeaturedVehicles,
  getInventoryStats,
  getPublishedVehicles,
} from '@/lib/inventory';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    alternates: {
      canonical: localizeHref('/', locale),
      languages: {
        sq: localizeHref('/', 'sq'),
        en: localizeHref('/', 'en'),
      },
    },
  };
}

// The figures inside a sentence are the accent: they come from the live
// inventory, so highlighting them points at a fact rather than at decoration.
function withValues(text: string, values: Record<string, number>): ReactNode[] {
  return text.split(/(\{[a-z]+\})/gi).map((part, index) => {
    const match = /^\{([a-z]+)\}$/i.exec(part);
    if (!match) return part;
    const value = values[match[1]];
    if (value === undefined) return part;
    return (
      <em key={index} className="not-italic text-champagne tabular-nums">
        {value}
      </em>
    );
  });
}

function countBy(vehicles: Vehicle[], pick: (vehicle: Vehicle) => string | null) {
  const counts = new Map<string, number>();
  for (const vehicle of vehicles) {
    const key = pick(vehicle);
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export default async function HomePage() {
  const [contact, published, stats, featured, locale] = await Promise.all([
    getContact(),
    getPublishedVehicles(),
    getInventoryStats(),
    getFeaturedVehicles(),
    getLocale(),
  ]);

  const copy = await getPageCopy('home', locale);
  const [lead, ...rest] = featured;
  const trio = rest.slice(0, 3);
  const closing = rest[3];
  const origin = await siteOrigin();

  const brands = countBy(published, (v) => v.brand);
  const fuels = countBy(published, (v) => v.fuel);
  const transmissions = countBy(published, (v) => v.transmission);
  const recentYear = 2018;
  const brandRows = [...brands.entries()]
    .filter(([, count]) => count >= 10)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label, count]) => ({ label, count, query: `marka=${encodeURIComponent(label)}` }));
  const specRows = [
    { label: 'Diesel', count: fuels.get('Diesel') ?? 0, query: 'karburanti=Diesel' },
    { label: 'DSG', count: transmissions.get('DSG') ?? 0, query: 'transmisioni=DSG' },
    { label: 'Automatik', count: transmissions.get('Automatik') ?? 0, query: 'transmisioni=Automatik' },
    {
      label: copy.colRecent,
      count: published.filter((v) => (v.year ?? 0) >= recentYear).length,
      query: `vitiNga=${recentYear}`,
    },
    {
      label: copy.colPriced,
      count: published.filter((v) => v.pricePublished && v.price !== null && v.currency !== null && v.currency !== undefined).length,
      query: 'cmimiNga=1',
    },
  ].filter((row) => row.count > 0);

  // Five listings fill both rows of the three-column grid, so the band does not
  // end on an orphaned card.
  const latest = published.slice(0, 5);
  const [firstLatest, ...restLatest] = latest;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(autoDealerSchema(locale, origin, contact)) }}
      />
      <Hero
        photo={lotWide(copy.heroAlt)}
        total={stats.total}
        phone={contact.phone}
        phoneDisplay={contact.phoneDisplay}
        locale={locale}
        copy={copy}
      />

      <section className="border-t border-ivory/10">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-6 sm:py-20 lg:px-12 lg:py-28">
          <h2 className="max-w-5xl font-display text-section font-light text-ivory">
            {withValues(copy.brandStatement, {
              total: stats.total,
              photographs: stats.photographs,
              brands: stats.brands,
            })}
          </h2>

          <dl className="mt-8 grid grid-cols-3 divide-x divide-ivory/10 border-y border-ivory/10 py-4 sm:hidden">
            {[
              { label: copy.cars, value: stats.total },
              { label: copy.photographs, value: stats.photographs },
              { label: copy.brands, value: stats.brands },
            ].map((stat) => (
              <div key={stat.label} className="px-3 first:pl-0 last:pr-0">
                <dd className="font-display figures text-2xl text-champagne">{stat.value}</dd>
                <dt className="mt-1 text-[10px] tracking-[0.16em] uppercase text-muted">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {lead && (
        <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-6 sm:pb-24 lg:px-12 lg:pb-32">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:gap-6">
            <div>
              <p className="eyebrow text-bronze">{copy.selection}</p>
              <h2 className="mt-3 font-display text-section font-light text-ivory">{copy.selectedVehicles}</h2>
            </div>
            <Link
              href={localizeHref('/veturat', locale)}
              className="group inline-flex min-h-11 items-center gap-3 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors hover:text-champagne active:text-champagne"
            >
              {copy.allVehicles} <span className="tabular-nums text-champagne">{stats.total}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>

          <Reveal className="mt-10 sm:mt-14 lg:mt-20">
            <FeatureVehicle vehicle={lead} priority locale={locale} />
          </Reveal>

          {trio.length > 0 && (
            <div className="mt-12 sm:mt-20 lg:mt-28">
              <div className="mb-3 flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-bronze sm:hidden">
                <span>{copy.swipeHint}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </div>
              <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
                {trio.map((vehicle) => (
                  <div key={vehicle.slug} className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                    <VehicleCard vehicle={vehicle} sizes={CARD_SIZES.third} locale={locale} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {closing && (
            <Reveal className="mt-12 sm:mt-20 lg:mt-28">
              <FeatureVehicle vehicle={closing} mirrored locale={locale} />
            </Reveal>
          )}
        </section>
      )}

      <VideoShowcase locale={locale} copy={copy} />

      <section id="pervoja" className="border-t border-ivory/10 bg-surface">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-6 sm:py-24 lg:px-12 lg:py-32">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-20">
              <div className="lg:col-span-7">
                <div className="overflow-hidden border border-ivory/10 bg-ink">
                  <div className="aspect-4/3">
                    <VehicleImage
                      image={lotRows(copy.experiencePhotoCaption)}
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      className="h-full w-full object-cover object-[50%_45%]"
                    />
                  </div>
                </div>
                <p className="mt-3 text-xs tracking-wide text-muted sm:mt-4">{copy.experiencePhotoCaption}</p>
              </div>

              <div className="lg:col-span-5">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
                  <p className="eyebrow text-bronze">{copy.valiExperience}</p>
                </div>
                <h2 className="mt-4 font-display text-section font-light text-ivory sm:mt-6">{copy.experienceTitle}</h2>
                <p className="mt-5 max-w-xl text-lede text-ivory/75 sm:mt-7">{copy.experienceDescription}</p>
                <Link
                  href={localizeHref('/rreth-nesh', locale)}
                  className="group mt-7 inline-flex min-h-12 items-center gap-3 border-b border-bronze/50 pb-1 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne active:text-champagne sm:mt-9"
                >
                  {copy.experienceAbout}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-6 sm:py-24 lg:px-12 lg:py-28">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
          <p className="eyebrow text-bronze">{copy.whyUs}</p>
        </div>
        <h2 className="mt-4 max-w-2xl font-display text-section font-light text-ivory">
          {copy.fourSimpleReasons}
        </h2>

        <dl className="mt-10 grid gap-px border border-ivory/10 bg-ivory/10 sm:mt-14 sm:grid-cols-2">
          {[
            {
              t: copy.choice,
              d: copy.choiceDescription
                .replace('{total}', String(stats.total))
                .replace('{brands}', String(stats.brands)),
            },
            { t: copy.realPhotos, d: copy.realPhotosDescription },
            { t: copy.publishedDetails, d: copy.publishedDetailsDescription },
            { t: copy.directContact, d: copy.directContactDescription },
          ].map((item, idx) => (
            <div key={item.t} className="bg-ink p-6 sm:p-8">
              <p className="text-[11px] tabular-nums tracking-[0.22em] text-bronze">0{idx + 1}</p>
              <dt className="mt-3 font-display text-item text-champagne">{item.t}</dt>
              <dd className="mt-2.5 max-w-md text-sm leading-relaxed text-muted sm:mt-3">{item.d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-ivory/10 bg-surface">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-6 sm:py-24 lg:px-12 lg:py-28">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-5">
            <h2 className="font-display text-section font-light text-ivory">{copy.collectionsTitle}</h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted">{copy.collectionsDescription}</p>
          </div>

          <Reveal className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-2 lg:gap-20">
            {[
              { title: copy.brands, rows: brandRows },
              { title: copy.colSpecs, rows: specRows },
            ].map((group) => (
              <div key={group.title}>
                <h3 className="text-micro uppercase tracking-[0.2em] text-bronze">{group.title}</h3>
                <ul className="mt-4 border-t border-ivory/10">
                  {group.rows.map((row) => (
                    <li key={row.query}>
                      <Link
                        href={localizeHref(`/veturat?${row.query}`, locale)}
                        className="group flex min-h-14 items-baseline justify-between gap-6 border-b border-ivory/10 py-4 active:text-champagne"
                      >
                        <span className="text-base text-ivory/85 transition-colors group-hover:text-champagne sm:text-lg">
                          {row.label}
                        </span>
                        <span className="flex items-baseline gap-3">
                          <span className="text-sm text-muted tabular-nums">{row.count}</span>
                          <ArrowRight
                            className="h-4 w-4 text-champagne opacity-60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 lg:-translate-x-1 lg:opacity-0 lg:group-hover:translate-x-0"
                            aria-hidden
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="veturat" className="border-t border-ivory/10">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-6 sm:py-24 lg:px-12 lg:py-28">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div>
              <p className="eyebrow text-bronze">{copy.inventory}</p>
              <h2 className="mt-3 font-display text-section font-light text-ivory">{copy.latestVehicles}</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">{copy.latestVehiclesDescription}</p>
          </div>

          {firstLatest && (
            <div className="mt-10 space-y-6 sm:mt-14 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-14 sm:space-y-0 lg:grid-cols-3">
              <div className="sm:col-span-2">
                <VehicleCard
                  vehicle={firstLatest}
                  sizes={CARD_SIZES.half}
                  aspectClass="aspect-16/9"
                  large
                  priority
                  locale={locale}
                />
              </div>

              {restLatest.length > 0 && (
                <>
                  <div className="flex items-center justify-between pt-2 text-[11px] tracking-[0.2em] uppercase text-bronze sm:hidden">
                    <span>{copy.swipeHint}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </div>
                  <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:contents">
                    {restLatest.map((vehicle) => (
                      <div key={vehicle.slug} className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                        <VehicleCard vehicle={vehicle} sizes={CARD_SIZES.third} locale={locale} />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="mt-12 flex justify-center sm:mt-16 lg:mt-20">
            <Link
              href={localizeHref('/veturat', locale)}
              className="group inline-flex min-h-12 w-full items-center justify-center gap-3 border border-ivory/25 px-8 py-4 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne active:border-champagne sm:w-auto"
            >
              {copy.viewAllVehicles} <span className="tabular-nums text-champagne">{stats.total}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <ContactSection contact={contact} locale={locale} copy={copy} />
    </>
  );
}
