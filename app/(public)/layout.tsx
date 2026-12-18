import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getContact } from '@/lib/inventory';
import { openGraph, SITE_NAME, siteOrigin } from '@/lib/site';
import { getMessages } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import '../globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const [locale, origin] = await Promise.all([getLocale(), siteOrigin()]);
  const copy = getMessages(locale);
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title: {
      default: `${SITE_NAME} — ${copy.siteTitle}`,
      template: `%s | ${SITE_NAME}`,
    },
    description: copy.siteDescription,
    openGraph: openGraph(locale, { description: copy.siteDescription }),
  };
}

export const dynamic = 'force-dynamic';

// viewport-fit=cover lets the layout reach the physical screen edges; the
// safe-area insets in globals.css keep the content clear of the notch and the
// home indicator. Without it env(safe-area-inset-*) resolves to 0 on iOS.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b0d0f',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [contact, locale] = await Promise.all([getContact(), getLocale()]);
  const copy = getMessages(locale);

  return (
    // The marker script in the body touches the document element outside React.
    <html
      lang={locale === 'en' ? 'en' : 'sq'}
      className={`${cormorant.variable} ${inter.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-ink text-ivory">
        {/* Runs before the sections below are parsed, so the reveal styles in
            globals.css only hide content once a script is actually available. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.setAttribute('data-scripted','1')",
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ivory focus:px-4 focus:py-2 focus:text-sm focus:tracking-wide focus:text-ink"
        >
          {copy.skipToContent}
        </a>
        <SiteHeader contact={contact} locale={locale} />
        {/* Focusable target so the skip link actually moves focus, not just the scroll. */}
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter contact={contact} locale={locale} />
      </body>
    </html>
  );
}
