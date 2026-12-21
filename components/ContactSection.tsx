import { ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import type { Contact } from '@/lib/inventory';
import { telHref, whatsappHref } from '@/lib/format';
import { directionsUrl, FACEBOOK_URL, mapEmbedUrl } from '@/lib/site';
import { getMessages, type CopyBag, type Locale } from '@/lib/i18n';

export function ContactRows({ contact, locale, copy: override }: { contact: Contact; locale: Locale; copy?: CopyBag }) {
  const copy = override ?? getMessages(locale);
  const facebookUrl = contact.facebookUrl === undefined ? FACEBOOK_URL : contact.facebookUrl;
  const rows = [
    { label: copy.phone, value: contact.phoneDisplay, href: telHref(contact.phone) },
    { label: copy.alternatePhone, value: contact.secondaryPhoneDisplay, href: telHref(contact.secondaryPhone) },
    { label: copy.whatsapp, value: contact.phoneDisplay, href: whatsappHref(contact.whatsapp), external: true },
    ...(facebookUrl ? [{ label: 'Facebook', value: 'Auto Salloni VALI', href: facebookUrl, external: true }] : []),
    ...(contact.instagramUrl ? [{ label: 'Instagram', value: 'Auto Salloni VALI', href: contact.instagramUrl, external: true }] : []),
    { label: copy.location, value: contact.location, href: directionsUrl(contact.location), external: true },
  ];

  return (
    <dl className="mt-8 divide-y divide-ivory/10 border-y border-ivory/10 sm:mt-12">
      {rows.map((row) => (
        <div key={row.label} className="py-4 sm:py-5">
          <dt className="text-[11px] tracking-[0.2em] uppercase text-bronze sm:text-[12px]">{row.label}</dt>
          <dd className="mt-1.5 sm:mt-2">
            <a
              href={row.href}
              target={row.external ? '_blank' : undefined}
              rel={row.external ? 'noopener noreferrer' : undefined}
              className="group inline-flex min-h-11 items-center gap-2 font-display figures text-xl text-ivory transition-colors duration-300 hover:text-champagne active:text-champagne sm:text-2xl"
            >
              {row.value}
              {row.external && (
                <ArrowUpRight
                  className="h-4 w-4 text-muted transition-colors group-hover:text-champagne"
                  aria-hidden
                />
              )}
            </a>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ContactSection({ contact, locale, copy: override }: { contact: Contact; locale: Locale; copy?: CopyBag }) {
  const copy = override ?? getMessages(locale);

  return (
    <section id="kontakt" className="border-t border-ivory/10 bg-surface">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-6 sm:py-24 lg:px-12 lg:py-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-6 shrink-0 bg-bronze/80" />
              <p className="eyebrow text-bronze">{copy.contact}</p>
            </div>
            <h2 className="mt-4 font-display text-4xl leading-[1.05] text-ivory sm:mt-5 lg:text-6xl">
              {copy.contactTitle}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:mt-6">
              {copy.contactDescription}
            </p>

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
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-bronze/60 bg-ink/60 px-4 text-xs tracking-[0.16em] uppercase text-ivory transition-colors active:border-champagne active:text-champagne"
              >
                <MessageCircle className="h-3.5 w-3.5 text-champagne" aria-hidden />
                WhatsApp
              </a>
            </div>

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
              className="h-[260px] w-full border border-ivory/10 sm:h-[360px] lg:h-full lg:min-h-[560px]"
            />
            <a
              href={directionsUrl(contact.location)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-[12px] tracking-[0.2em] uppercase text-ivory/80 transition-colors hover:text-champagne active:text-champagne lg:hidden"
            >
              {copy.openMap}
              <ArrowUpRight className="h-4 w-4 text-bronze" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
