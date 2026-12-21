import type { Vehicle } from './inventory';
import type { Locale } from './i18n';

/** Albanian writes thousands with a dot, so 197000 reads as 197.000. */
export function formatMileage(km: number | null, locale: Locale = 'sq'): string | null {
  const number = new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'de-DE').format(km ?? 0);
  return km == null ? null : `${number} km`;
}

export function formatPrice(amount: number | null, currency: string | null, locale: Locale = 'sq'): string | null {
  if (amount == null) return null;
  const numberLocale = locale === 'en' ? 'en-GB' : 'sq-AL';
  if (!currency) return new Intl.NumberFormat(numberLocale).format(amount);
  return new Intl.NumberFormat(numberLocale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatYear(v: Pick<Vehicle, 'year' | 'month'>): string | null {
  if (v.year == null) return null;
  return v.month == null ? String(v.year) : `${String(v.month).padStart(2, '0')}/${v.year}`;
}

/** Publication dates are stored as plain calendar days; they are read in UTC so the
 *  day never shifts with the reader's time zone. */export function formatDate(value: string | null, locale: Locale = 'sq'): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'sq-AL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function vehicleName(v: Pick<Vehicle, 'brand' | 'model'>): string {
  return `${v.brand} ${v.model}`;
}

/** Staff timestamps are rendered by both the server and the browser, and Node's
 *  Albanian locale data differs from a browser's, so the pieces are assembled by
 *  hand. Same text on both sides means no hydration mismatch. */
export function formatTimestamp(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Belgrade',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')} ${get('hour')}:${get('minute')}`;
}

export const UNPUBLISHED = 'E papublikuar';

export const STATUS_LABEL: Record<Vehicle['status'], string> = {
  available: 'Në shitje',
  reserved: 'E rezervuar',
  sold: 'E shitur',
  unverified: 'Disponueshmëria për t’u konfirmuar',
};

export interface Spec {
  label: string;
  value: string;
}

/** The figures listings are compared by, shown as the panel beside the photographs. */
export function vehicleKeyFigures(v: Vehicle, locale: Locale = 'sq'): Spec[] {
  const rows: Spec[] = [];
  const year = formatYear(v);
  const mileage = formatMileage(v.mileageKm, locale);
  if (year) rows.push({ label: locale === 'en' ? 'Registered' : 'Regjistrimi', value: year });
  if (mileage) rows.push({ label: locale === 'en' ? 'Mileage' : 'Kilometrazhi', value: mileage });
  if (v.fuel) rows.push({ label: locale === 'en' ? 'Fuel' : 'Karburanti', value: v.fuel });
  if (v.transmission) rows.push({ label: locale === 'en' ? 'Transmission' : 'Transmisioni', value: v.transmission });
  return rows;
}

/** The mechanical detail, kept apart so the panel above stays readable at a glance. */
export function vehicleTechnical(v: Vehicle, locale: Locale = 'sq'): Spec[] {
  const rows: Spec[] = [];
  if (v.engine) rows.push({ label: locale === 'en' ? 'Engine' : 'Motori', value: v.engine });
  if (v.power != null) rows.push({ label: locale === 'en' ? 'Power' : 'Fuqia', value: `${v.power} ${locale === 'en' ? 'hp' : 'KF'}` });
  return rows;
}

export function vehicleSpecs(v: Vehicle, locale: Locale = 'sq'): Spec[] {
  return [...vehicleKeyFigures(v, locale), ...vehicleTechnical(v, locale)];
}

export function whatsappHref(phone: string, text?: string): string {
  const base = `https://wa.me/${phone.replace(/\D/g, '')}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
