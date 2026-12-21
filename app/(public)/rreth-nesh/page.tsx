import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getContact, getInventoryStats, getPublishedVehicles } from '@/lib/inventory';
import { localizeHref } from '@/lib/i18n';
import { getPageCopy } from '@/lib/content';
import { getLocale } from '@/lib/i18n-server';
import { directionsUrl, openGraph, siteOrigin } from '@/lib/site';
import { telHref } from '@/lib/format';
import { lotWide, officeFront } from '@/lib/dealership-photos';
import { Reveal } from '@/components/Reveal';
import { VehicleImage } from '@/components/VehicleImage';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, origin] = await Promise.all([getLocale(), siteOrigin()]);
  const copy = await getPageCopy('about', locale);
  const path = '/rreth-nesh';
  return {
    title: copy.aboutTitle,
    description: copy.aboutDescription,
    alternates: {
      canonical: localizeHref(path, locale),
      languages: { sq: localizeHref(path, 'sq'), en: localizeHref(path, 'en') },
    },
    openGraph: openGraph(locale, { title: `${copy.aboutTitle} | Auto Salloni VALI`, description: copy.aboutDescription }),
  };
}

export const dynamic = 'force-dynamic';

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-ivory/10 py-10 lg:grid-cols-12 lg:gap-10">
      <h2 className="font-display text-2xl leading-tight text-ivory lg:col-span-4 lg:text-3xl">{title}</h2>
      <p className="max-w-[62ch] text-[15px] leading-relaxed text-ivory/75 lg:col-span-8">{body}</p>
    </div>
  );
}

export default async function AboutPage() {
  const [contact, stats, published, locale] = await Promise.all([
    getContact(),
    getInventoryStats(),
    getPublishedVehicles(),
    getLocale(),
  ]);
  const copy = await getPageCopy('about', locale);

  const makes = [...published.reduce((map, vehicle) => {
    map.set(vehicle.brand, (map.get(vehicle.brand) ?? 0) + 1);
    return map;
  }, new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const figures = [
    { label: copy.cars, value: stats.total },
    { label: copy.photographs, value: stats.photographs },
    { label: copy.brands, value: stats.brands },
  ];

  return (
    <>
    <div className="mx-auto max-w-[1440px] px-5 pt-24 sm:px-6 sm:pt-32 lg:px-12 lg:pt-40">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
        <p className="eyebrow text-bronze">{copy.navAbout}</p>
      </div>
      <h1 className="mt-4 max-w-[18ch] font-display text-4xl leading-[1.02] text-ivory sm:mt-5 sm:text-6xl lg:text-7xl">
        {copy.aboutTitle}
      </h1>
      <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-muted sm:mt-8 lg:text-lg">{copy.aboutLede}</p>

      <dl className="mt-10 grid grid-cols-3 divide-x divide-ivory/10 border-y border-ivory/10 sm:mt-16">
        {figures.map((figure) => (
          <div key={figure.label} className="px-3 py-5 first:pl-0 last:pr-0 sm:px-7 sm:py-6">
            <dd className="font-display figures text-3xl text-champagne sm:text-4xl lg:text-5xl">{figure.value}</dd>
            <dt className="mt-1.5 text-[10px] tracking-[0.16em] uppercase text-muted sm:mt-2 sm:text-[12px] sm:tracking-[0.2em]">{figure.label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted sm:mt-4">{copy.aboutNumbersNote}</p>

      {/* The dealership's own photograph of the lot. */}
      <Reveal className="mt-14 sm:mt-20">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="overflow-hidden border border-ivory/10 bg-surface">
              <div className="aspect-4/3">
                <VehicleImage
                  image={lotWide(copy.aboutPlaceCaption)}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="h-full w-full object-cover object-[50%_42%]"
                />
              </div>
            </div>
            <p className="mt-3 text-xs tracking-wide text-muted sm:mt-4">{copy.aboutPlaceCaption}</p>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-tight text-ivory lg:text-4xl">{copy.aboutPlace}</h2>
            <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-ivory/75">{copy.aboutPlaceBody}</p>
            <address className="mt-8 space-y-2 border-t border-ivory/10 pt-6 text-sm not-italic text-muted">
              <p className="text-ivory">{contact.location}</p>
              <p>
                <a href={telHref(contact.phone)} className="transition-colors hover:text-champagne">
                  {contact.phoneDisplay}
                </a>
                <span className="px-2 text-ivory/25">/</span>
                <a href={telHref(contact.secondaryPhone)} className="transition-colors hover:text-champagne">
                  {contact.secondaryPhoneDisplay}
                </a>
              </p>
            </address>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href={directionsUrl(contact.location)}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center justify-center gap-3 bg-ivory px-7 text-[12px] font-medium tracking-[0.22em] uppercase text-ink transition-colors duration-300 hover:bg-champagne"
              >
                {copy.aboutDirections}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </a>
              <Link
                href={localizeHref('/kontakt', locale)}
                className="inline-flex min-h-12 items-center justify-center border border-ivory/25 px-7 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne"
              >
                {copy.navContact}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </div>

      {/* The office image is a render, so the copy says so rather than passing it
          off as a photograph of the premises. */}
      <Reveal className="mt-20 lg:mt-28">
        <section
          id="zyra"
          className="relative overflow-hidden border-y border-ivory/10 bg-ink"
          aria-labelledby="zyra-heading"
        >
          <div className="absolute inset-0">
            <VehicleImage
              image={officeFront(copy.aboutOfficeAlt)}
              sizes="100vw"
              className="h-full w-full object-cover object-[50%_56%]"
            />
          </div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/30 lg:via-ink/70 lg:to-ink/25" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/50 to-transparent lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/60 lg:to-ink/10" />

          <div className="relative mx-auto flex min-h-[72svh] max-w-[1440px] flex-col justify-end px-5 py-12 sm:px-6 sm:py-16 lg:min-h-[78vh] lg:px-12 lg:py-24">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
                <p className="eyebrow text-bronze">{copy.aboutOffice}</p>
              </div>
              <h2
                id="zyra-heading"
                className="mt-4 font-display text-section font-light text-ivory sm:mt-6"
              >
                {copy.aboutOfficeTitle}
              </h2>
              <p className="mt-5 max-w-[54ch] text-lede text-ivory/80 sm:mt-7">{copy.aboutOfficeBody}</p>
              <a
                href={directionsUrl(contact.location)}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-7 inline-flex min-h-12 w-full items-center justify-center gap-3 bg-ivory px-7 text-[12px] font-medium tracking-[0.22em] uppercase text-ink transition-colors duration-300 hover:bg-champagne active:bg-champagne sm:mt-9 sm:w-auto"
              >
                {copy.aboutOfficeVisit}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </a>
            </div>
            <p className="mt-10 border-t border-ivory/15 pt-4 text-xs tracking-wide text-ivory/55 sm:mt-12 sm:pt-5">
              {copy.aboutOfficeCaption}
            </p>
          </div>
        </section>
      </Reveal>

      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-12 sm:px-6 sm:pb-32 sm:pt-16 lg:px-12 lg:pb-36 lg:pt-24">
      <div>
        <Block title={copy.aboutSource} body={copy.aboutSourceBody} />
        <Block title={copy.aboutLimits} body={copy.aboutLimitsBody} />
        <Block title={copy.aboutNot} body={copy.aboutNotBody} />
      </div>

      <Reveal className="mt-14 sm:mt-20">
        <h2 className="font-display text-3xl text-ivory lg:text-4xl">{copy.aboutMakes}</h2>
        <p className="mt-3 text-sm text-muted">{copy.aboutMakesNote}</p>
        <div className="mt-8 grid grid-cols-1 gap-x-12 sm:grid-cols-2">
          {makes.map(([brand, count]) => (
            <Link
              key={brand}
              href={localizeHref(`/veturat?marka=${encodeURIComponent(brand)}`, locale)}
              className="group flex min-h-14 items-baseline justify-between gap-6 border-b border-ivory/10 py-4 transition-colors hover:border-champagne/50 active:text-champagne"
            >
              <span className="text-sm text-ivory transition-colors group-hover:text-champagne">{brand}</span>
              <span className="inline-flex items-center gap-3 text-[12px] tabular-nums tracking-[0.2em] text-muted">
                {count}
                <ArrowUpRight className="h-3.5 w-3.5 text-champagne opacity-60 transition-opacity group-hover:opacity-100 lg:opacity-0" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Reveal>

      <div className="mt-20 flex flex-col gap-4 border-t border-ivory/10 pt-10 sm:flex-row sm:items-center sm:gap-6">
        <Link
          href={localizeHref('/veturat', locale)}
          className="inline-flex min-h-12 items-center justify-center bg-ivory px-7 text-[12px] font-medium tracking-[0.22em] uppercase text-ink transition-colors duration-300 hover:bg-champagne"
        >
          {copy.allVehicles}
        </Link>
        <Link
          href={localizeHref('/kontakt', locale)}
          className="inline-flex min-h-12 items-center justify-center border border-ivory/25 px-7 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne"
        >
          {copy.navContact}
        </Link>
      </div>
    </div>
    </>
  );
}
