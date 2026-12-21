import type { Metadata } from 'next';
import { ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import { ContactRows } from '@/components/ContactSection';
import { InquiryForm } from '@/components/InquiryForm';
import { getContact } from '@/lib/inventory';
import { telHref, whatsappHref } from '@/lib/format';
import { localizeHref } from '@/lib/i18n';
import { getPageCopy } from '@/lib/content';
import { getLocale } from '@/lib/i18n-server';
import { autoDealerSchema } from '@/lib/structured-data';
import { directionsUrl, mapEmbedUrl, openGraph, siteOrigin } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const [locale] = await Promise.all([getLocale(), siteOrigin()]);
  const copy = await getPageCopy('contact', locale);
  const path = '/kontakt';
  return {
    title: copy.contactPageTitle,
    description: copy.contactPageDescription,
    alternates: {
      canonical: localizeHref(path, locale),
      languages: { sq: localizeHref(path, 'sq'), en: localizeHref(path, 'en') },
    },
    openGraph: openGraph(locale, { title: `${copy.contactPageTitle} | Auto Salloni VALI`, description: copy.contactPageDescription }),
  };
}

export const dynamic = 'force-dynamic';

function Note({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-ivory/10 bg-surface/50 p-5 sm:border-0 sm:border-l sm:bg-transparent sm:p-0 sm:pl-8 sm:first:border-l-0 sm:first:pl-0">
      <h3 className="font-display text-xl text-ivory">{title}</h3>
      <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-muted sm:mt-3">{body}</p>
    </div>
  );
}

export default async function ContactPage() {
  const [contact, locale, origin] = await Promise.all([getContact(), getLocale(), siteOrigin()]);
  const copy = await getPageCopy('contact', locale);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-24 sm:px-6 sm:pb-32 sm:pt-32 lg:px-12 lg:pb-36 lg:pt-40">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(autoDealerSchema(locale, origin, contact)) }}
      />

      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
        <p className="eyebrow text-bronze">{copy.contact}</p>
      </div>
      <h1 className="mt-4 font-display text-4xl leading-[1.02] text-ivory sm:mt-5 sm:text-6xl lg:text-7xl">
        {copy.contactPageTitle}
      </h1>
      <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-muted sm:mt-8 lg:text-lg">{copy.contactPageLede}</p>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:hidden">
        <a
          href={telHref(contact.phone)}
          className="inline-flex min-h-12 items-center justify-center gap-2 bg-ivory px-4 text-xs font-medium tracking-[0.16em] uppercase text-ink transition-colors active:bg-champagne"
        >
          <Phone className="h-3.5 w-3.5" aria-hidden />
          {copy.callNow}
        </a>
        <a
          href={whatsappHref(contact.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2 border border-bronze/60 bg-surface/60 px-4 text-xs tracking-[0.16em] uppercase text-ivory transition-colors active:border-champagne active:text-champagne"
        >
          <MessageCircle className="h-3.5 w-3.5 text-champagne" aria-hidden />
          WhatsApp
        </a>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 className="text-micro uppercase tracking-[0.2em] text-bronze">{copy.contactWays}</h2>
          <ContactRows contact={contact} locale={locale} copy={copy} />
        </div>

        <div className="lg:col-span-7">
          <iframe
            src={mapEmbedUrl(contact.location)}
            title={locale === 'en'
              ? 'Map showing Auto Salloni VALI in Çagllavicë, Prishtina'
              : 'Harta e vendndodhjes së Auto Salloni VALI në Çagllavicë, Prishtinë'}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[260px] w-full border border-ivory/10 sm:h-[420px] lg:h-full lg:min-h-[520px]"
          />
          <a
            href={directionsUrl(contact.location)}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 inline-flex min-h-11 items-center gap-2 text-[12px] tracking-[0.22em] uppercase text-ivory transition-colors hover:text-champagne sm:mt-5"
          >
            {copy.contactDirections}
            <ArrowUpRight className="h-4 w-4 text-bronze transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
          </a>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:mt-20 sm:grid-cols-3 sm:gap-8 lg:mt-28">
        <Note title={copy.contactWhere} body={copy.contactWhereBody} />
        <Note title={copy.contactHours} body={copy.contactHoursBody} />
        <Note title={copy.contactWritten} body={copy.contactWrittenBody} />
      </div>

      <section id="formulari" className="mt-14 border-t border-ivory/10 pt-10 sm:mt-20 sm:pt-14 lg:mt-28 lg:grid lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h2 className="font-display text-3xl leading-tight text-ivory lg:text-4xl">{copy.contactForm}</h2>
          <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-muted">{copy.contactFormBody}</p>
        </div>
        <div className="lg:col-span-8 lg:max-w-3xl">
          <InquiryForm locale={locale} />
        </div>
      </section>
    </div>
  );
}
