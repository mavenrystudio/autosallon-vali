import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { VehicleImage } from './VehicleImage';
import type { Vehicle } from '@/lib/inventory';
import { formatPrice, vehicleSpecs } from '@/lib/format';
import { getMessages, getStatusLabel, localizeHref, type Locale } from '@/lib/i18n';

interface Props {
  vehicle: Vehicle;
  mirrored?: boolean;
  priority?: boolean;
  locale?: Locale;
}

export function FeatureVehicle({ vehicle, mirrored = false, priority = false, locale = 'sq' }: Props) {
  const image = vehicle.images[0];
  const specs = vehicleSpecs(vehicle, locale);
  const price = vehicle.pricePublished && vehicle.currency
    ? formatPrice(vehicle.price, vehicle.currency, locale)
    : null;
  const copy = getMessages(locale);
  const href = localizeHref(`/veturat/${vehicle.slug}`, locale);

  return (
    <article className="grid grid-cols-1 items-center border border-ivory/10 bg-surface/55 lg:grid-cols-12 lg:gap-16 lg:border-0 lg:bg-transparent">
      <div className={`lg:col-span-7 ${mirrored ? 'lg:order-2' : ''}`}>
        <Link href={href} className="group relative block overflow-hidden bg-surface">
          <div className="aspect-4/3">
            {image && (
              <VehicleImage
                image={image}
                sizes="(min-width: 1280px) 890px, (min-width: 1024px) 58vw, 100vw"
                priority={priority}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            )}
          </div>
          {(vehicle.status === 'reserved' || vehicle.status === 'sold') && (
            <span className="absolute left-4 top-4 border border-bronze/40 bg-ink/90 px-3 py-1.5 text-[11px] tracking-[0.18em] uppercase text-champagne">
              {getStatusLabel(vehicle.status, locale)}
            </span>
          )}
        </Link>
      </div>

      <div className={`p-5 sm:p-7 lg:col-span-5 lg:p-0 ${mirrored ? 'lg:order-1' : ''}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="eyebrow text-bronze">
            {vehicle.brand}
            {vehicle.year ? ` — ${vehicle.year}` : ''}
          </p>
          <p className={`font-display figures text-2xl lg:hidden ${price ? 'text-champagne' : 'text-sm font-sans text-muted'}`}>
            {price ?? copy.priceOnRequest}
          </p>
        </div>

        <h3 className="mt-3 font-display text-3xl leading-[1.06] text-ivory sm:text-4xl lg:mt-4 lg:text-5xl">
          <Link href={href} className="block min-h-11 transition-colors duration-300 hover:text-champagne active:text-champagne">
            {vehicle.brand} {vehicle.model}
          </Link>
        </h3>

        {specs.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-px border border-ivory/10 bg-ivory/10 lg:mt-8 lg:block lg:gap-0 lg:divide-y lg:divide-ivory/10 lg:border-x-0 lg:border-y lg:bg-transparent">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="bg-ink/80 px-3.5 py-3 lg:flex lg:min-w-0 lg:items-baseline lg:justify-between lg:gap-6 lg:bg-transparent lg:px-0 lg:py-3.5"
              >
                <dt className="text-[11px] tracking-[0.18em] uppercase text-muted lg:text-[12px] lg:tracking-[0.2em]">
                  {spec.label}
                </dt>
                <dd className="mt-1 truncate text-sm text-ivory lg:mt-0">{spec.value}</dd>
              </div>
            ))}
            <div className="hidden lg:flex lg:items-baseline lg:justify-between lg:gap-6 lg:py-3.5">
              <dt className="text-[12px] tracking-[0.2em] uppercase text-muted">{copy.price}</dt>
              <dd className={`text-sm tabular-nums ${price ? 'text-champagne' : 'text-muted'}`}>
                {price ?? copy.priceOnRequest}
              </dd>
            </div>
          </dl>
        )}

        <Link
          href={href}
          className="group mt-6 flex min-h-12 w-full items-center justify-center gap-3 border border-bronze/50 bg-ink/70 px-6 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne active:bg-champagne active:text-ink lg:mt-8 lg:inline-flex lg:w-auto lg:justify-start lg:border-0 lg:bg-transparent lg:px-0"
        >
          {copy.viewDetails}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
