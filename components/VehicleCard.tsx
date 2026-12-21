import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { VehicleImage } from './VehicleImage';
import type { Vehicle } from '@/lib/inventory';
import { formatMileage, formatPrice, formatYear } from '@/lib/format';
import { getMessages, getStatusLabel, localizeHref, type Locale } from '@/lib/i18n';

// The card grids are a single column on a phone, two columns from the sm
// breakpoint and three or four from lg, so the mobile slot is the full width
// of the screen. A 50vw slot on a 3x iPhone would pick the 640w variant and
// upscale it, so the fallback stays at 100vw.
export const CARD_SIZES = {
  wide: '(min-width: 1280px) 890px, (min-width: 1024px) 60vw, 100vw',
  half: '(min-width: 1280px) 660px, (min-width: 1024px) 48vw, 100vw',
  third: '(min-width: 1280px) 430px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw',
  quarter: '(min-width: 1280px) 320px, (min-width: 1024px) 23vw, (min-width: 640px) 50vw, 100vw',
} as const;

interface Props {
  vehicle: Vehicle;
  sizes?: string;
  aspectClass?: string;
  large?: boolean;
  priority?: boolean;
  showFeatured?: boolean;
  locale?: Locale;
}

export function VehicleCard({
  vehicle,
  sizes = CARD_SIZES.third,
  aspectClass = 'aspect-4/3',
  large = false,
  priority = false,
  showFeatured = false,
  locale = 'sq',
}: Props) {
  const image = vehicle.images[0];
  const year = formatYear(vehicle);
  const mileage = formatMileage(vehicle.mileageKm, locale);
  const price = vehicle.pricePublished && vehicle.currency
    ? formatPrice(vehicle.price, vehicle.currency, locale)
    : null;
  const details = [mileage, vehicle.fuel, vehicle.transmission].filter(Boolean);
  const copy = getMessages(locale);

  const exception = vehicle.status === 'reserved' || vehicle.status === 'sold';
  const badge = exception
    ? getStatusLabel(vehicle.status, locale)
    : showFeatured && vehicle.featured
      ? copy.featured
      : null;

  return (
    <Link
      href={localizeHref(`/veturat/${vehicle.slug}`, locale)}
      className="group flex h-full flex-col border border-ivory/10 bg-surface transition-colors duration-300 hover:border-bronze/60 active:border-champagne/70 active:bg-raised"
    >
      <div className={`relative overflow-hidden bg-ink ${aspectClass}`}>
        {image && (
          <VehicleImage
            image={image}
            sizes={sizes}
            priority={priority}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface/75 via-surface/20 to-transparent"
        />
        {badge && (
          <span className="absolute left-3 top-3 border border-bronze/45 bg-ink/90 px-2.5 py-1 text-[10px] tracking-[0.18em] uppercase text-champagne backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3 sm:text-[11px]">
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] tracking-[0.18em] uppercase text-muted">
              {vehicle.brand}
              {year ? ` · ${year}` : ''}
            </p>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-bronze/80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-champagne"
              aria-hidden
            />
          </div>

          <h3
            className={`mt-1.5 font-display leading-[1.12] text-ivory transition-colors duration-300 group-hover:text-champagne ${
              large ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-[1.45rem] sm:text-2xl'
            }`}
          >
            {vehicle.brand} {vehicle.model}
          </h3>
        </div>

        <div className="mt-4 border-t border-ivory/10 pt-3.5">
          {details.length > 0 && (
            <p className="text-xs leading-relaxed text-muted">{details.join('  ·  ')}</p>
          )}

          <div className="mt-2.5 flex items-baseline justify-between gap-3">
            <p
              className={
                price
                  ? 'font-display figures text-xl text-champagne sm:text-2xl'
                  : 'text-xs tracking-[0.12em] uppercase text-muted'
              }
            >
              {price ?? copy.priceOnRequest}
            </p>
            <span className="text-[11px] tracking-[0.16em] uppercase text-ivory/70 transition-colors group-hover:text-champagne">
              {copy.viewDetails}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
