import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { getContact } from '@/lib/inventory';
import { telHref, whatsappHref } from '@/lib/format';
import { localizeHref } from '@/lib/i18n';
import { getPageCopy } from '@/lib/content';
import { getLocale } from '@/lib/i18n-server';
import { openGraph, siteOrigin } from '@/lib/site';
import { Reveal } from '@/components/Reveal';

export async function generateMetadata(): Promise<Metadata> {
  const [locale] = await Promise.all([getLocale(), siteOrigin()]);
  const copy = await getPageCopy('services', locale);
  const path = '/sherbimet';
  return {
    title: copy.servicesTitle,
    description: copy.servicesDescription,
    alternates: {
      canonical: localizeHref(path, locale),
      languages: { sq: localizeHref(path, 'sq'), en: localizeHref(path, 'en') },
    },
    openGraph: openGraph(locale, { title: `${copy.servicesTitle} | Auto Salloni VALI`, description: copy.servicesDescription }),
  };
}

export const dynamic = 'force-dynamic';

function ServiceBlock({
  title,
  tag,
  published,
  body,
  index,
}: {
  title: string;
  tag: string;
  published: boolean;
  body: string;
  index: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 border border-ivory/10 bg-surface/55 p-5 sm:p-7 lg:grid-cols-12 lg:gap-10 lg:border-0 lg:border-t lg:bg-transparent lg:px-0 lg:py-10">
      <div className="lg:col-span-4">
        <p className="text-[11px] tabular-nums tracking-[0.2em] text-bronze lg:hidden">0{index + 1}</p>
        <h2 className="mt-2 font-display text-2xl leading-tight text-ivory lg:mt-0 lg:text-3xl">{title}</h2>
        <p
          className={`mt-3 inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase ${
            published ? 'text-champagne/85' : 'text-signal'
          }`}
        >
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
          {tag}
        </p>
      </div>
      <p className="max-w-[62ch] text-[15px] leading-relaxed text-ivory/75 lg:col-span-8">{body}</p>
    </div>
  );
}

export default async function ServicesPage() {
  const [contact, locale] = await Promise.all([getContact(), getLocale()]);
  const copy = await getPageCopy('services', locale);
  const ask = locale === 'en'
    ? 'Hello, I would like to ask about a vehicle at Auto Salloni VALI.'
    : 'Përshëndetje, do të doja të pyesja për një veturë te Auto Salloni VALI.';

  const blocks = [
    { title: copy.servicesVisit, tag: copy.servicesFromPosts, published: true, body: copy.servicesVisitBody },
    { title: copy.servicesImport, tag: copy.servicesFromPosts, published: true, body: copy.servicesImportBody },
    { title: copy.servicesHistory, tag: copy.servicesFromPosts, published: true, body: copy.servicesHistoryBody },
    { title: copy.servicesNot, tag: copy.servicesNotPublished, published: false, body: copy.servicesNotBody },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-24 sm:px-6 sm:pb-32 sm:pt-32 lg:px-12 lg:pb-36 lg:pt-40">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
        <p className="eyebrow text-bronze">{copy.navServices}</p>
      </div>
      <h1 className="mt-4 max-w-[16ch] font-display text-4xl leading-[1.02] text-ivory sm:mt-5 sm:text-6xl lg:text-7xl">
        {copy.servicesTitle}
      </h1>
      <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-muted sm:mt-8 lg:text-lg">{copy.servicesLede}</p>

      <div className="mt-10 space-y-4 sm:mt-14 lg:space-y-0">
        {blocks.map((block, index) => (
          <ServiceBlock key={block.title} index={index} {...block} />
        ))}
      </div>

      <Reveal className="mt-14 border-t border-ivory/10 pt-10 sm:mt-20 sm:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl leading-tight text-ivory lg:text-4xl">{copy.servicesAsk}</h2>
            <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted">{copy.servicesAskBody}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
            <a
              href={whatsappHref(contact.whatsapp, ask)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-ivory px-6 text-[12px] font-medium tracking-[0.2em] uppercase text-ink transition-colors duration-300 hover:bg-champagne active:bg-champagne"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              {copy.askWhatsApp}
            </a>
            <a
              href={telHref(contact.phone)}
              className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-bronze/50 bg-surface/50 px-6 text-[12px] tracking-[0.2em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne active:border-champagne"
            >
              <Phone className="h-4 w-4 text-champagne" aria-hidden />
              {contact.phoneDisplay}
            </a>
          </div>
        </div>
      </Reveal>

      <Link
        href={localizeHref('/veturat', locale)}
        className="group mt-10 inline-flex min-h-11 items-center gap-3 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors hover:text-champagne sm:mt-12"
      >
        {copy.allVehicles}
        <ArrowRight className="h-4 w-4 text-bronze transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
      </Link>
    </div>
  );
}
