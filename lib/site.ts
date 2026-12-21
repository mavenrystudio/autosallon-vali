import { headers } from 'next/headers';
import type { Metadata } from 'next';

// The canonical origin. Set it to the public domain for production; in
// development the address the browser used is the only one that works for both
// localhost and a LAN IP, so nothing is hardcoded here.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || undefined;

export async function siteOrigin(): Promise<string | undefined> {
  if (process.env.NODE_ENV !== 'production') {
    try {
      const requestHeaders = await headers();
      const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
      if (host) {
        const forwardedProto = requestHeaders.get('x-forwarded-proto');
        return `${forwardedProto ?? 'http'}://${host}`;
      }
    } catch {
      // Metadata routes can render outside a request; fall back to the config.
    }
  }
  return SITE_URL;
}

export const SITE_NAME = 'Auto Salloni VALI';

// A shared card is the dealership itself rather than its logo: the photograph is
// the dealership’s own, cropped to the 1.91:1 that social platforms prefer.
const SOCIAL_IMAGE: SocialImage = {
  url: '/images/dealership/lot-wide-og.jpg',
  width: 1200,
  height: 630,
  alt: 'Auto Salloni VALI — salloni në Çagllavicë me veturat e parkuara',
};

// A page that declares openGraph replaces the layout's object outright, so every
// page builds its card through this helper instead of losing site_name, locale
// and the fallback image.
type SocialImage = { url: string; width?: number; height?: number; alt?: string };

export function openGraph(
  locale: 'sq' | 'en',
  input: { title?: string; description?: string; images?: SocialImage[] },
): Metadata['openGraph'] {
  return {
    type: 'website',
    locale: locale === 'en' ? 'en_US' : 'sq_AL',
    siteName: SITE_NAME,
    images: input.images ?? [SOCIAL_IMAGE],
    ...(input.title ? { title: input.title } : {}),
    ...(input.description ? { description: input.description } : {}),
  };
}

export const FACEBOOK_URL = 'https://www.facebook.com/p/Auto-Salloni-VALI-61564401827268/';

export const MAPS_QUERY = 'Çagllavicë, Prishtinë, Kosovë';

export const DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`;

export const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

export function directionsUrl(location: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export function mapEmbedUrl(location: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(location)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}
