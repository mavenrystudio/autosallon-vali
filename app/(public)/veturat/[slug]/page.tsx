import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { VehicleGallery } from '@/components/VehicleGallery';
import { CARD_SIZES, VehicleCard } from '@/components/VehicleCard';
import { Reveal } from '@/components/Reveal';
import { InquiryForm } from '@/components/InquiryForm';
import { getContact, getPublishedVehicles, getVehicleBySlug } from '@/lib/inventory';
import { similarVehicles } from '@/lib/catalog';
import {
  formatDate,
  formatPrice,
  formatYear,
  telHref,
  vehicleKeyFigures,
  vehicleTechnical,
  whatsappHref,
} from '@/lib/format';
import { FACEBOOK_URL, openGraph, siteOrigin } from '@/lib/site';
import { getMessages, getStatusLabel, localizeHref } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { vehicleSchema } from '@/lib/structured-data';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const [vehicle, locale] = await Promise.all([getVehicleBySlug(slug), getLocale()]);
  const copy = getMessages(locale);
  if (!vehicle) return { title: copy.notFound };

  const name = `${vehicle.brand} ${vehicle.model}`;
  const year = formatYear(vehicle);
  const bits = [year, vehicle.mileageKm ? `${vehicle.mileageKm.toLocaleString(locale === 'en' ? 'en-GB' : 'de-DE')} km` : null, vehicle.fuel, vehicle.transmission]
    .filter(Boolean)
    .join(' · ');

  const path = `/veturat/${encodeURIComponent(vehicle.slug)}`;

  return {
    title: `${name}${year ? ` ${year}` : ''}`,
    description: `${name}${bits ? ` — ${bits}` : ''}. Auto Salloni VALI, Çagllavicë, Prishtinë.`,
    alternates: {
      canonical: localizeHref(path, locale),
      languages: {
        sq: localizeHref(path, 'sq'),
        en: localizeHref(path, 'en'),
      },
    },
    openGraph: openGraph(locale, {
      title: `${name}${year ? ` ${year}` : ''} | Auto Salloni VALI`,
      description: `${name}${bits ? ` — ${bits}` : ''}. Auto Salloni VALI, Çagllavicë, Prishtinë.`,
      images: vehicle.images[0] ? [{ url: vehicle.images[0].file, alt: `${name}${year ? ` ${year}` : ''}` }] : undefined,
    }),
  };
}

export const dynamic = 'force-dynamic';

export default async function VehiclePage({ params }: Params) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const [contact, all, locale] = await Promise.all([getContact(), getPublishedVehicles(), getLocale()]);
  const copy = getMessages(locale);
  const similar = similarVehicles(vehicle, all);
  const name = `${vehicle.brand} ${vehicle.model}`;
  const year = formatYear(vehicle);
  const price = vehicle.pricePublished && vehicle.currency
    ? formatPrice(vehicle.price, vehicle.currency, locale)
    : null;
  const figures = vehicleKeyFigures(vehicle, locale);
  const technical = vehicleTechnical(vehicle, locale);
  const lines = vehicle.description.split('\n').filter(Boolean);
  const inquiry = locale === 'en'
    ? `Hello, I’m interested in the ${name}${year ? ` (${year})` : ''}. Is it still available?`
    : `Përshëndetje, jam i interesuar për ${name}${year ? ` (${year})` : ''}. A është ende në shitje?`;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 pt-24 sm:px-6 sm:pb-32 sm:pt-32 md:pb-24 lg:px-12 lg:pb-36 lg:pt-40">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleSchema(vehicle, locale, await siteOrigin())) }}
      />
      <Link
        href={localizeHref('/veturat', locale)}
        className="inline-flex min-h-11 items-center gap-3 text-[12px] tracking-[0.22em] uppercase text-muted transition-colors hover:text-champagne active:text-champagne"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-bronze" aria-hidden />
        {copy.backToInventory}
      </Link>

      <header className="mt-6 flex flex-col gap-4 sm:mt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 border border-ivory/15 bg-surface/65 px-3 py-1 text-[11px] tracking-[0.2em] uppercase text-ivory/85">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-champagne" />
              {getStatusLabel(vehicle.status, locale)}
            </span>
            {year && (
              <span className="text-[11px] tabular-nums tracking-[0.22em] uppercase text-bronze">
                {vehicle.brand} · {year}
              </span>
            )}
          </div>
          <h1 className="mt-3 min-w-0 break-words font-display text-3xl leading-[1.03] text-ivory sm:mt-4 sm:text-5xl lg:text-7xl">
            {name}
          </h1>
        </div>
        <div className="flex items-baseline justify-between border-y border-ivory/10 py-3 lg:block lg:border-0 lg:py-0 lg:text-right">
          <span className="text-[11px] tracking-[0.2em] uppercase text-muted lg:hidden">{copy.price}</span>
          <p className={`font-display figures text-3xl lg:text-5xl ${price ? 'text-champagne' : 'text-lg font-sans text-muted'}`}>
            {price ?? copy.priceOnRequest}
          </p>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <VehicleGallery images={vehicle.images} name={name} locale={locale} />
          {vehicle.galleryNote && (
            <p className="mt-4 text-xs leading-relaxed text-muted">{vehicle.galleryNote}</p>
          )}
        </div>

        <aside className="lg:col-span-5">
          {figures.length > 0 && (
            <dl className="grid grid-cols-2 gap-px border border-ivory/10 bg-ivory/10">
              {figures.map((figure, position) => (
                <div
                  key={figure.label}
                  className={`bg-surface/65 px-4 py-3.5 sm:px-5 sm:py-4 ${
                    position === figures.length - 1 && figures.length % 2 === 1 ? 'col-span-2' : ''
                  }`}
                >
                  <dt className="text-[11px] tracking-[0.2em] uppercase text-bronze">{figure.label}</dt>
                  <dd className="mt-1.5 font-display figures text-xl leading-none text-ivory lg:mt-2 lg:text-2xl">{figure.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-6 sm:mt-8">
            <a
              href={whatsappHref(contact.whatsapp, inquiry)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 w-full items-center justify-center gap-2.5 bg-ivory px-6 py-3.5 text-[12px] font-medium tracking-[0.2em] uppercase text-ink transition-colors duration-300 hover:bg-champagne active:bg-champagne"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              {copy.askWhatsApp}
            </a>
            <a
              href={telHref(contact.phone)}
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2.5 border border-bronze/50 bg-surface/50 px-6 py-3.5 text-[12px] tracking-[0.2em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne active:border-champagne"
            >
              <Phone className="h-4 w-4 text-champagne" aria-hidden />
              {contact.phoneDisplay}
            </a>
            <p className="mt-4 text-xs leading-relaxed text-muted">{copy.whatsappExplanation}</p>
            {vehicle.status === 'unverified' && (
              <p className="mt-3 text-xs leading-relaxed text-muted">{copy.statusExplanation}</p>
            )}
          </div>

          <div id="inquiry" className="mt-10 scroll-mt-24 border-t border-ivory/10 pt-8 sm:mt-12">
            <h2 className="font-display text-2xl text-ivory">{copy.requestAboutVehicle}</h2>
            <InquiryForm vehicleSlug={vehicle.slug} locale={locale} />
          </div>
        </aside>
      </div>

      {(technical.length > 0 || lines.length > 0) && (
        <section className="mt-24 border-t border-ivory/10 pt-14 lg:mt-32 lg:pt-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {technical.length > 0 && (
              <div className="lg:col-span-4">
                <h2 className="font-display text-2xl text-ivory lg:text-3xl">{copy.technicalDetails}</h2>
                <dl className="mt-6 divide-y divide-ivory/10 border-y border-ivory/10">
                  {technical.map((spec) => (
                    <div key={spec.label} className="flex items-baseline justify-between gap-6 py-4">
                      <dt className="text-[12px] tracking-[0.2em] uppercase text-muted">{spec.label}</dt>
                      <dd className="text-sm text-ivory">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {lines.length > 0 && (
              <div className="lg:col-span-8">
                <h2 className="font-display text-2xl text-ivory lg:text-3xl">{copy.description}</h2>
                <div className="mt-6 max-w-[70ch] space-y-2 text-sm leading-relaxed text-ivory/80">
                  {lines.map((line, index) => (
                    <p key={`${index}-${line.slice(0, 12)}`}>{line}</p>
                  ))}
                </div>
                {vehicle.alsoAdvertised && (
                  <p className="mt-5 max-w-[70ch] text-sm leading-relaxed text-muted">
                    {copy.alsoAdvertised} {vehicle.alsoAdvertised}.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {vehicle.equipment.length > 0 && (
        <section className="mt-16 lg:mt-24">
          <h2 className="font-display text-2xl text-ivory lg:text-3xl">{copy.equipment}</h2>
          <ul className="mt-6 grid grid-cols-1 gap-x-10 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {vehicle.equipment.map((item) => (
              <li key={item} className="flex gap-3 border-b border-ivory/5 py-2 text-sm text-ivory/80">
                <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-champagne" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-16 border-t border-ivory/10 pt-6">
        {vehicle.sourceUrl && (
          <a
            href={vehicle.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-[12px] tracking-[0.2em] uppercase text-muted transition-colors hover:text-champagne"
          >
            {copy.originalPost}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        )}
        {vehicle.postedAt && (
          <p className="mt-2 text-xs text-muted">
            {copy.publishedOn} {formatDate(vehicle.postedAt, locale) ?? vehicle.postedAt}
          </p>
        )}
      </div>

      {similar.length > 0 && (
        <section className="mt-20 border-t border-ivory/10 pt-14 sm:mt-28 sm:pt-20">
          <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display text-3xl leading-[1.05] text-ivory sm:text-4xl lg:text-5xl">
              {copy.similarVehicles}
            </h2>
            <Link
              href={localizeHref('/veturat', locale)}
              className="inline-flex min-h-11 items-center text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors hover:text-champagne"
            >
              {copy.allVehicles}
            </Link>
          </Reveal>

          <div className="mt-8 mb-3 flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-bronze sm:hidden">
            <span>{copy.swipeHint}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </div>
          <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
            {similar.map((other) => (
              <div key={other.slug} className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                <VehicleCard vehicle={other} sizes={CARD_SIZES.quarter} locale={locale} />
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="mt-16 max-w-[85ch] text-xs leading-relaxed text-muted sm:mt-20">
        {copy.listingSourceNote}{' '}
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="-my-3 inline-block py-3 text-ivory underline decoration-ivory/30 underline-offset-4 transition-colors hover:text-champagne"
        >
          {copy.facebookPage}
        </a>
        .
      </p>
      <div className="inset-x-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-2 border-t border-ivory/15 bg-ink/95 pt-2.5 pb-[calc(0.625rem_+_env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <a
          href={telHref(contact.phone)}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 bg-champagne px-2 text-[11px] font-medium uppercase tracking-[0.1em] text-ink active:opacity-90"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{copy.phone}</span>
        </a>
        <a
          href={whatsappHref(contact.whatsapp, inquiry)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-1.5 border border-bronze/60 bg-surface/70 px-2 text-[11px] uppercase tracking-[0.1em] text-ivory active:border-champagne"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden />
          <span className="truncate">{copy.whatsapp}</span>
        </a>
        <a
          href="#inquiry"
          className="inline-flex min-h-12 items-center justify-center gap-1.5 border border-ivory/20 bg-surface/50 px-2 text-[11px] uppercase tracking-[0.1em] text-ivory active:border-champagne"
        >
          <Mail className="h-3.5 w-3.5 shrink-0 text-bronze" aria-hidden />
          <span className="truncate">{copy.requestInfo}</span>
        </a>
      </div>
    </div>
  );
}
