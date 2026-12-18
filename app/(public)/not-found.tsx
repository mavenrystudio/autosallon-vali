import Link from 'next/link';
import { getMessages, localizeHref } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';

export const dynamic = 'force-dynamic';

export default async function NotFound() {
  const locale = await getLocale();
  const copy = getMessages(locale);
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[1440px] flex-col justify-center px-5 py-28 sm:px-6 lg:px-12 lg:py-32">
      <p className="eyebrow text-bronze">404</p>
      <h1 className="mt-4 font-display text-4xl leading-[1.02] text-ivory sm:mt-5 sm:text-5xl lg:text-7xl">
        {copy.notFound}
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted sm:mt-6">
        {copy.notFoundDescription}
      </p>
      <Link
        href={localizeHref('/veturat', locale)}
        className="mt-8 inline-flex min-h-12 w-fit items-center border border-ivory/25 px-7 py-3.5 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne sm:mt-10"
      >
        {copy.allVehicles}
      </Link>
    </div>
  );
}
