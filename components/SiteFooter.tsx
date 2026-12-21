import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Contact } from '@/lib/inventory';
import { telHref, whatsappHref } from '@/lib/format';
import { directionsUrl, FACEBOOK_URL, SITE_NAME } from '@/lib/site';
import { getMessages, localizeHref, type Locale } from '@/lib/i18n';

export function SiteFooter({ contact, locale }: { contact: Contact; locale: Locale }) {
  const year = new Date().getFullYear();
  const copy = getMessages(locale);
  const facebookUrl = contact.facebookUrl === undefined ? FACEBOOK_URL : contact.facebookUrl;

  return (
    <footer className="border-t border-ivory/10 bg-ink">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-16 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <img
              src="/images/branding/wordmark.png"
              width={600}
              height={174}
              alt={SITE_NAME}
              className="h-9 w-auto sm:h-11"
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {copy.footerDescription}
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="eyebrow text-bronze">{copy.contact}</h2>
            <ul className="mt-4 space-y-1 text-sm sm:mt-5">
              <li>
                <a href={telHref(contact.phone)} className="inline-flex min-h-11 items-center text-ivory transition-colors hover:text-champagne">
                  {contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={telHref(contact.secondaryPhone)}
                  className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne"
                >
                  {contact.secondaryPhoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref(contact.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={directionsUrl(contact.location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne"
                >
                  {contact.location}
                </a>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-4 lg:grid-cols-2">
            <div>
              <h2 className="eyebrow text-bronze">{copy.pages}</h2>
              <ul className="mt-4 space-y-1 text-sm sm:mt-5">
                <li>
                  <Link href={localizeHref('/veturat', locale)} className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne">
                    {copy.navInventory}
                  </Link>
                </li>
                <li>
                  <Link href={localizeHref('/rreth-nesh', locale)} className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne">
                    {copy.navAbout}
                  </Link>
                </li>
                <li>
                  <Link href={localizeHref('/sherbimet', locale)} className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne">
                    {copy.navServices}
                  </Link>
                </li>
                <li>
                  <Link href={localizeHref('/kontakt', locale)} className="inline-flex min-h-11 items-center text-ivory/80 transition-colors hover:text-champagne">
                    {copy.navContact}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="eyebrow text-bronze">{copy.networks}</h2>
              <ul className="mt-4 space-y-1 text-sm sm:mt-5">
                {facebookUrl && (
                  <li>
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-ivory/80 transition-colors hover:text-champagne"
                    >
                      Facebook
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </li>
                )}
                {contact.instagramUrl && (
                  <li>
                    <a
                      href={contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-ivory/80 transition-colors hover:text-champagne"
                    >
                      Instagram
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory/10 pt-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between lg:mt-16">
          <p>© {year} {SITE_NAME}. {locale === 'en' ? 'All rights reserved.' : 'Të gjitha të drejtat e rezervuara.'}</p>
          <p className="max-w-lg leading-relaxed">{copy.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
