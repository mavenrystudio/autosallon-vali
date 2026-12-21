import type { Vehicle, VehicleStatus } from './inventory';
import { formatMileage, formatPrice } from './format';
import { getMessages, getStatusLabel, type Locale } from './i18n';

export const PAGE_SIZE = 24;

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'year-desc' | 'year-asc';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Më të rejat' },
  { value: 'price-asc', label: 'Çmimi: nga më i liri' },
  { value: 'price-desc', label: 'Çmimi: nga më i shtrenjti' },
  { value: 'year-desc', label: 'Viti: nga më i riu' },
  { value: 'year-asc', label: 'Viti: nga më i vjetri' },
];

export interface CatalogFilters {
  q: string;
  brand: string;
  model: string;
  status: VehicleStatus | '';
  fuel: string;
  transmission: string;
  minYear: number | null;
  maxYear: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  maxMileage: number | null;
  sort: SortKey;
  page: number;
}

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined): string =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? '';

const num = (v: string | string[] | undefined): number | null => {
  const raw = first(v);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const SORT_KEYS = new Set(SORT_OPTIONS.map((o) => o.value));
const STATUS_KEYS = new Set<VehicleStatus>(['available', 'reserved', 'sold', 'unverified']);

export function parseFilters(params: SearchParams): CatalogFilters {
  const sort = first(params.rendit);
  return {
    q: first(params.q),
    brand: first(params.marka),
    model: first(params.modeli),
    status: STATUS_KEYS.has(first(params.status) as VehicleStatus)
      ? (first(params.status) as VehicleStatus)
      : '',
    fuel: first(params.karburanti),
    transmission: first(params.transmisioni),
    minYear: num(params.vitiNga),
    maxYear: num(params.vitiDeri),
    minPrice: num(params.cmimiNga),
    maxPrice: num(params.cmimiDeri),
    maxMileage: num(params.kmDeri),
    sort: SORT_KEYS.has(sort as SortKey) ? (sort as SortKey) : 'newest',
    page: Math.max(1, num(params.faqja) ?? 1),
  };
}

/** Folds diacritics so a search for "skoda" finds "Škoda" and "caddy" finds "Caddy". */
function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function matchesQuery(v: Vehicle, q: string): boolean {
  if (!q) return true;
  const haystack = fold(`${v.brand} ${v.model} ${v.trim ?? ''} ${v.year ?? ''}`);
  return fold(q)
    .split(/\s+/)
    .every((token) => haystack.includes(token));
}

export function applyFilters(vehicles: Vehicle[], f: CatalogFilters): Vehicle[] {
  const result = vehicles.filter((v) => {
    if (!matchesQuery(v, f.q)) return false;
    if (f.brand && v.brand !== f.brand) return false;
    if (f.model && v.model !== f.model) return false;
    if (f.status && v.status !== f.status) return false;
    if (f.fuel && v.fuel !== f.fuel) return false;
    if (f.transmission && v.transmission !== f.transmission) return false;
    if (f.minYear != null && (v.year == null || v.year < f.minYear)) return false;
    if (f.maxYear != null && (v.year == null || v.year > f.maxYear)) return false;
    if (f.minPrice != null && (!v.pricePublished || !v.currency || v.price == null || v.price < f.minPrice)) return false;
    if (f.maxPrice != null && (!v.pricePublished || !v.currency || v.price == null || v.price > f.maxPrice)) return false;
    if (f.maxMileage != null && (v.mileageKm == null || v.mileageKm > f.maxMileage)) return false;
    return true;
  });

  const byPrice = (dir: 1 | -1) => (a: Vehicle, b: Vehicle) => {
    const aCurrency = a.pricePublished && a.currency ? a.currency : null;
    const bCurrency = b.pricePublished && b.currency ? b.currency : null;
    const aPrice = aCurrency ? a.price : null;
    const bPrice = bCurrency ? b.price : null;
    if (aPrice == null && bPrice == null) return 0;
    if (aPrice == null) return 1;
    if (bPrice == null) return -1;
    if (aCurrency !== bCurrency) return (aCurrency ?? '').localeCompare(bCurrency ?? '');
    return (aPrice - bPrice) * dir;
  };
  const byYear = (dir: 1 | -1) => (a: Vehicle, b: Vehicle) => {
    if (a.year == null && b.year == null) return 0;
    if (a.year == null) return 1;
    if (b.year == null) return -1;
    return (a.year - b.year) * dir;
  };

  const sorted = [...result];
  switch (f.sort) {
    case 'price-asc':
      sorted.sort(byPrice(1));
      break;
    case 'price-desc':
      sorted.sort(byPrice(-1));
      break;
    case 'year-desc':
      sorted.sort(byYear(-1));
      break;
    case 'year-asc':
      sorted.sort(byYear(1));
      break;
    default:
      sorted.sort((a, b) => ((a.postedAt ?? '') < (b.postedAt ?? '') ? 1 : -1));
  }
  return sorted;
}

export function paginate<T>(items: T[], page: number) {
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  return { items: items.slice(start, start + PAGE_SIZE), page: current, pages, total: items.length };
}

export function catalogOptions(vehicles: Vehicle[]) {
  const unique = (values: (string | null)[]) =>
    [...new Set(values.filter((v): v is string => Boolean(v)))].sort();
  const years = vehicles.map((v) => v.year).filter((y): y is number => y != null);
  const prices = vehicles
    .filter((vehicle) => vehicle.pricePublished && vehicle.currency)
    .map((vehicle) => vehicle.price)
    .filter((price): price is number => price != null);

  return {
    brands: unique(vehicles.map((v) => v.brand)),
    fuels: unique(vehicles.map((v) => v.fuel)),
    transmissions: unique(vehicles.map((v) => v.transmission)),
    minYear: Math.min(...years),
    maxYear: Math.max(...years),
    prices,
  };
}

/** Model names worth offering: the ones that actually exist for the chosen make. */
export function modelOptions(vehicles: Vehicle[], brand: string): string[] {
  const pool = brand ? vehicles.filter((v) => v.brand === brand) : vehicles;
  return [...new Set(pool.map((v) => v.model).filter((m): m is string => Boolean(m)))].sort();
}

/** Builds a query string for a page link, dropping empty values. */
export function buildQuery(f: CatalogFilters, overrides: Partial<CatalogFilters> = {}): string {
  const merged = { ...f, ...overrides };
  const params = new URLSearchParams();
  const set = (key: string, value: string | number | null) => {
    if (value !== null && value !== '') params.set(key, String(value));
  };
  set('q', merged.q);
  set('marka', merged.brand);
  set('modeli', merged.model);
  set('status', merged.status);
  set('karburanti', merged.fuel);
  set('transmisioni', merged.transmission);
  set('vitiNga', merged.minYear);
  set('vitiDeri', merged.maxYear);
  set('cmimiNga', merged.minPrice);
  set('cmimiDeri', merged.maxPrice);
  set('kmDeri', merged.maxMileage);
  if (merged.sort !== 'newest') set('rendit', merged.sort);
  if (merged.page > 1) set('faqja', merged.page);
  const qs = params.toString();
  return qs ? `/veturat?${qs}` : '/veturat';
}

export function hasActiveFilters(f: CatalogFilters): boolean {
  return Boolean(
    f.q ||
      f.brand ||
      f.model ||
      f.status ||
      f.fuel ||
      f.transmission ||
      f.minYear != null ||
      f.maxYear != null ||
      f.minPrice != null ||
      f.maxPrice != null ||
      f.maxMileage != null,
  );
}

export interface FilterChip {
  key: string;
  label: string;
  value: string;
  overrides: Partial<CatalogFilters>;
}

/** The filters a reader actually set, each with the overrides that remove it.
 *  Clearing a make also clears its model, because the model list is derived from
 *  the make and would otherwise leave an impossible combination behind. */
export function filterChips(f: CatalogFilters, locale: Locale): FilterChip[] {
  const copy = getMessages(locale);
  const chips: FilterChip[] = [];
  const add = (chip: Omit<FilterChip, 'key'> & { key: string }) => chips.push(chip);

  if (f.q) add({ key: 'q', label: copy.searchQuery, value: f.q, overrides: { q: '' } });
  if (f.brand)
    add({ key: 'brand', label: copy.brand, value: f.brand, overrides: { brand: '', model: '' } });
  if (f.model) add({ key: 'model', label: copy.model, value: f.model, overrides: { model: '' } });
  if (f.status)
    add({
      key: 'status',
      label: copy.availability,
      value: getStatusLabel(f.status, locale),
      overrides: { status: '' },
    });
  if (f.fuel) add({ key: 'fuel', label: copy.fuel, value: f.fuel, overrides: { fuel: '' } });
  if (f.transmission)
    add({ key: 'transmission', label: copy.transmission, value: f.transmission, overrides: { transmission: '' } });
  if (f.minYear != null)
    add({ key: 'minYear', label: copy.yearFrom, value: String(f.minYear), overrides: { minYear: null } });
  if (f.maxYear != null)
    add({ key: 'maxYear', label: copy.yearTo, value: String(f.maxYear), overrides: { maxYear: null } });
  if (f.minPrice != null)
    add({
      key: 'minPrice',
      label: copy.priceFromShort,
      value: formatPrice(f.minPrice, null, locale) ?? String(f.minPrice),
      overrides: { minPrice: null },
    });
  if (f.maxPrice != null)
    add({
      key: 'maxPrice',
      label: copy.priceToShort,
      value: formatPrice(f.maxPrice, null, locale) ?? String(f.maxPrice),
      overrides: { maxPrice: null },
    });
  if (f.maxMileage != null)
    add({
      key: 'maxMileage',
      label: copy.mileageTo,
      value: formatMileage(f.maxMileage, locale) ?? String(f.maxMileage),
      overrides: { maxMileage: null },
    });
  return chips;
}

/** Page numbers to offer, with a gap marker where the sequence is cut. */
export function pageWindow(page: number, pages: number): (number | 'gap')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const window: (number | 'gap')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) window.push('gap');
  for (let n = start; n <= end; n += 1) window.push(n);
  if (end < pages - 1) window.push('gap');
  window.push(pages);
  return window;
}

/** Ranks other listings by how much they have in common with this one. */
export function similarVehicles(vehicle: Vehicle, all: Vehicle[], limit = 4): Vehicle[] {
  const family = vehicle.model.split(/\s+/)[0];
  return all
    .filter((other) => other.slug !== vehicle.slug)
    .map((other) => {
      let score = 0;
      if (other.brand === vehicle.brand) score += 3;
      if (other.model.split(/\s+/)[0] === family) score += 2;
      if (other.fuel && other.fuel === vehicle.fuel) score += 1;
      if (other.transmission && other.transmission === vehicle.transmission) score += 1;
      if (vehicle.year && other.year && Math.abs(other.year - vehicle.year) <= 2) score += 1;
      return { other, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.other);
}
