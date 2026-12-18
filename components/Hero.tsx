import Link from 'next/link';
import { ArrowDown, ArrowRight, Phone } from 'lucide-react';
import { VehicleImage } from './VehicleImage';
import type { VehicleImage as VehicleImageData } from '@/lib/inventory';
import { telHref } from '@/lib/format';
import { getMessages, localizeHref, type CopyBag, type Locale } from '@/lib/i18n';

interface Props {
  // The dealership's own photograph of the lot, not a vehicle listing.
  photo: VehicleImageData;
  total: number;
  phone: string;
  phoneDisplay: string;
  locale: Locale;
  // Stored wording from the admin panel; the shipped copy is the fallback.
  copy?: CopyBag;
}

export function Hero({ photo, total, phone, phoneDisplay, locale, copy: override }: Props) {
  const copy = override ?? getMessages(locale);
  return (
    <section className="relative min-h-viewport w-full overflow-hidden bg-ink">
      <div className="absolute inset-0">
        <VehicleImage
          image={photo}
          sizes="100vw"
          priority
          className="hero-photo h-full w-full object-cover object-[46%_44%] sm:object-[50%_40%] lg:object-[52%_38%]"
        />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25 sm:via-ink/65" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/92 via-ink/50 to-transparent" />

      <div className="relative mx-auto flex min-h-viewport max-w-[1440px] flex-col justify-end px-5 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-14 lg:px-12 lg:pt-36 lg:pb-24">
        <div className="hero-rise flex items-center gap-3" style={{ animationDelay: '0.05s' }}>
          <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/85" />
          <p className="eyebrow text-ivory/80">{copy.heroLocation}</p>
        </div>

        <h1
          className="hero-rise mt-4 max-w-4xl font-display text-[clamp(2.2rem,9.2vw,6.25rem)] font-light uppercase leading-[1.01] tracking-[0.01em] text-ivory sm:mt-5 lg:mt-6"
          style={{ animationDelay: '0.18s' }}
        >
          {copy.heroTitleFirst}
          <br />
          <span className="text-champagne">{copy.heroTitleSecond}</span>
        </h1>

        <p
          className="hero-rise mt-5 max-w-xl text-sm leading-relaxed text-ivory/80 sm:mt-6 sm:text-base lg:mt-8"
          style={{ animationDelay: '0.32s' }}
        >
          {copy.heroDescription.replace('{total}', String(total))}
        </p>

        <div
          className="hero-rise mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-5 lg:mt-10"
          style={{ animationDelay: '0.44s' }}
        >
          <Link
            href={localizeHref('/veturat', locale)}
            className="group inline-flex min-h-12 items-center justify-center gap-3 bg-ivory px-7 py-3.5 text-[12px] font-medium tracking-[0.22em] uppercase text-ink transition-colors duration-300 hover:bg-champagne active:scale-[0.99] active:bg-champagne"
          >
            {copy.heroBrowse}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
          <Link
            href={localizeHref('/rreth-nesh', locale)}
            className="inline-flex min-h-12 items-center justify-center gap-3 border border-ivory/30 bg-ink/40 px-7 py-3.5 text-[12px] tracking-[0.22em] uppercase text-ivory backdrop-blur-sm transition-colors duration-300 hover:border-champagne hover:text-champagne active:border-champagne"
          >
            {copy.heroAbout}
          </Link>
        </div>

        <div
          className="hero-rise mt-8 flex items-center justify-between gap-4 border-t border-ivory/15 pt-4 sm:mt-10 sm:pt-6 lg:mt-14 lg:gap-8"
          style={{ animationDelay: '0.6s' }}
        >
          <a
            href={localizeHref('/#veturat', locale)}
            className="group inline-flex min-h-11 items-center gap-2.5 text-[11px] tracking-[0.22em] uppercase text-ivory/65 transition-colors hover:text-champagne sm:text-[12px]"
          >
            <ArrowDown className="h-3.5 w-3.5 text-bronze transition-transform duration-500 group-hover:translate-y-1" aria-hidden />
            {copy.heroScroll}
          </a>
          <a
            href={telHref(phone)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap text-[12px] tabular-nums tracking-[0.16em] uppercase text-ivory/75 transition-colors hover:text-champagne"
          >
            <Phone className="h-3.5 w-3.5 text-champagne" aria-hidden />
            {phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
