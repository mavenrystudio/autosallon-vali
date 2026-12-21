import type { Vehicle } from './inventory';
import type { Contact } from './inventory';
import type { Locale } from './i18n';
import { localizeHref } from './i18n';
import { FACEBOOK_URL, SITE_NAME } from './site';

function absolute(path: string, origin: string | undefined): string {
  if (/^https?:\/\//.test(path) || !origin) return path;
  return `${origin.replace(/\/$/, '')}${path}`;
}

const availabilityByStatus: Record<Vehicle['status'], string | null> = {
  available: 'https://schema.org/InStock',
  reserved: 'https://schema.org/LimitedAvailability',
  sold: 'https://schema.org/SoldOut',
  // The listing has not been confirmed yet, so no availability is asserted.
  unverified: null,
};
export function autoDealerSchema(locale: Locale, origin: string | undefined, contact: Contact) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: SITE_NAME,
    url: absolute(localizeHref('/', locale), origin),
    telephone: contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.location,
      addressLocality: 'Çagllavicë',
      addressRegion: 'Prishtinë',
      addressCountry: 'KX',
    },
    areaServed: 'Kosovë',
    sameAs: [
      contact.facebookUrl === undefined ? FACEBOOK_URL : contact.facebookUrl,
      contact.instagramUrl,
    ].filter((url): url is string => Boolean(url)),
  };
}

export function vehicleSchema(vehicle: Vehicle, locale: Locale, origin?: string) {
  const name = `${vehicle.brand} ${vehicle.model}`;
  const url = absolute(localizeHref(`/veturat/${encodeURIComponent(vehicle.slug)}`, locale), origin);
  const availability = availabilityByStatus[vehicle.status];
  const canOffer = vehicle.pricePublished && vehicle.price !== null && Boolean(vehicle.currency);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Vehicle',
    name: `${name}${vehicle.year ? ` ${vehicle.year}` : ''}`,
    url,
    brand: { '@type': 'Brand', name: vehicle.brand },
    model: vehicle.model,
    image: vehicle.images.slice(0, 4).map((image) => absolute(image.file, origin)),
    vehicleIdentificationNumber: vehicle.canonicalId,
  };

  if (vehicle.year) {
    schema.vehicleModelDate = vehicle.month ? `${vehicle.year}-${String(vehicle.month).padStart(2, '0')}` : String(vehicle.year);
  }
  if (vehicle.mileageKm !== null) {
    schema.mileageFromOdometer = { '@type': 'QuantitativeValue', value: vehicle.mileageKm, unitCode: 'KMT' };
  }
  if (vehicle.fuel) schema.fuelType = vehicle.fuel;
  if (vehicle.transmission) schema.vehicleTransmission = vehicle.transmission;
  if (vehicle.power !== null) schema.vehicleEnginePower = { '@type': 'QuantitativeValue', value: vehicle.power, unitCode: 'BHP' };

  if (canOffer) {
    const offer: Record<string, unknown> = {
      '@type': 'Offer',
      price: vehicle.price,
      priceCurrency: vehicle.currency,
      itemCondition: 'https://schema.org/UsedCondition',
      url,
      seller: { '@type': 'Organization', name: SITE_NAME },
    };
    // Availability is only stated when the status confirms it.
    if (availability) offer.availability = availability;
    schema.offers = offer;
  }

  return schema;
}

export function vehicleListSchema(vehicles: Vehicle[], locale: Locale, origin?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: vehicles.length,
    itemListElement: vehicles.map((vehicle, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absolute(localizeHref(`/veturat/${encodeURIComponent(vehicle.slug)}`, locale), origin),
      name: `${vehicle.brand} ${vehicle.model}`,
    })),
  };
}
