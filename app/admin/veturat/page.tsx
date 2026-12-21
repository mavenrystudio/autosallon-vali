import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus } from 'lucide-react';
import { AdminVehicleActions } from '@/components/AdminVehicleActions';
import { getAdminSession } from '@/lib/admin';
import {
  PAGE_SIZES,
  getAdminBrands,
  getAdminInventoryStats,
  parseAdminVehicleFilters,
  queryAdminVehicles,
  type AdminVehicleFilters,
  type SearchParams,
} from '@/lib/admin-vehicles';
import { formatPrice, STATUS_LABEL } from '@/lib/format';
import { fromDatabaseVehicle } from '@/lib/inventory';

export const dynamic = 'force-dynamic';

const fieldClass =
  'mt-2 w-full border border-ivory/15 bg-ink px-3 py-2.5 text-sm text-ivory focus:border-champagne';
const selectClass =
  'mt-2 w-full border border-ivory/15 bg-ink py-2.5 pl-3 pr-9 text-sm text-ivory focus:border-champagne';

const STATUS_OPTIONS = [
  { value: '', label: 'Të gjitha statuset' },
  { value: 'AVAILABLE', label: STATUS_LABEL.available },
  { value: 'RESERVED', label: STATUS_LABEL.reserved },
  { value: 'SOLD', label: STATUS_LABEL.sold },
  { value: 'UNVERIFIED', label: STATUS_LABEL.unverified },
];

const LISTING_OPTIONS = [
  { value: 'all', label: 'Të gjitha regjistrimet' },
  { value: 'live', label: 'Në faqe' },
  { value: 'draft', label: 'Skicë (e papublikuar)' },
  { value: 'archived', label: 'Arkivuar' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Më të rejat' },
  { value: 'oldest', label: 'Më të vjetrat' },
  { value: 'price-asc', label: 'Çmimi: nga më i ulëti' },
  { value: 'price-desc', label: 'Çmimi: nga më i larti' },
  { value: 'name', label: 'Sipas emrit' },
];

function listingLabel(published: boolean, archived: boolean): string {
  if (archived) return 'Arkivuar';
  return published ? 'Në faqe' : 'Skicë';
}

function priceLabel(price: number | null, currency: string | null | undefined): string {
  const formatted = formatPrice(price, currency ?? null);
  if (!formatted) return 'Pa çmim';
  return currency ? formatted : `${formatted} · Pa valutë`;
}

function pageHref(filters: AdminVehicleFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.status) params.set('status', filters.status);
  if (filters.listing !== 'all') params.set('listing', filters.listing);
  if (filters.priceMin) params.set('priceMin', filters.priceMin);
  if (filters.priceMax) params.set('priceMax', filters.priceMax);
  if (filters.yearMin) params.set('yearMin', filters.yearMin);
  if (filters.yearMax) params.set('yearMax', filters.yearMax);
  if (filters.sort !== 'newest') params.set('sort', filters.sort);
  if (filters.perPage !== PAGE_SIZES[0]) params.set('perPage', String(filters.perPage));
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/admin/veturat?${query}` : '/admin/veturat';
}

export default async function AdminVehiclesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  if (!process.env.DATABASE_URL) {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Veturat</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Administrimi i inventarit kërkon PostgreSQL. Konfiguroni DATABASE_URL, aplikoni migrimet
          dhe ekzekutoni seed-in para se të menaxhoni listimet.
        </p>
      </>
    );
  }

  const filters = parseAdminVehicleFilters(await searchParams);
  const [{ rows, total, page, pageCount, perPage }, stats, brands] = await Promise.all([
    queryAdminVehicles(filters),
    getAdminInventoryStats(),
    getAdminBrands(),
  ]);
  const vehicles = rows.map(fromDatabaseVehicle);
  const isAdmin = session.user.role === 'ADMIN';

  const figures = [
    { label: 'Gjithsej', value: stats.total },
    { label: 'Në shitje', value: stats.available },
    { label: 'E rezervuar', value: stats.reserved },
    { label: 'E shitur', value: stats.sold },
    { label: 'Skicë', value: stats.draft },
    { label: 'Arkivuar', value: stats.archived },
    { label: 'Në faqe', value: stats.live },
  ];
  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);
  const hasFilters = Boolean(
    filters.q
      || filters.brand
      || filters.status
      || filters.listing !== 'all'
      || filters.priceMin
      || filters.priceMax
      || filters.yearMin
      || filters.yearMax
      || filters.sort !== 'newest'
      || filters.perPage !== PAGE_SIZES[0],
  );

  return (
    <>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Administrimi</p>
          <h1 className="mt-4 font-display text-5xl text-ivory">Veturat</h1>
          <p className="mt-3 text-sm text-muted">
            {stats.total} regjistrime gjithsej në bazën e të dhënave
          </p>
        </div>
        <Link
          href="/admin/veturat/new"
          className="inline-flex min-h-11 items-center gap-2 bg-ivory px-5 py-3 text-xs tracking-[0.16em] uppercase text-ink transition-colors hover:bg-champagne"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Shto veturë
        </Link>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-px border border-ivory/10 bg-ivory/10 sm:grid-cols-4 lg:grid-cols-7">
        {figures.map((figure) => (
          <div key={figure.label} className="bg-ink px-4 py-4">
            <dd className="figures font-display text-3xl text-champagne">{figure.value}</dd>
            <dt className="mt-1 text-[11px] tracking-[0.16em] uppercase text-muted">{figure.label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted">
        Shifrat numërojnë çdo regjistrim në bazën e të dhënave, jo vetëm faqen e shfaqur.
      </p>

      <details open={hasFilters} className="mt-8 border-y border-ivory/10">
        <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-4 text-xs tracking-[0.16em] uppercase text-ivory">
          Filtrat e kërkimit
          <span className="text-muted">{hasFilters ? 'aktiv' : 'shfaq'}</span>
        </summary>
        <form method="get" action="/admin/veturat" className="pb-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="eyebrow">Kërko</span>
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Marka, modeli ose slug-u"
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="eyebrow">Marka</span>
            <select name="brand" defaultValue={filters.brand} className={selectClass}>
              <option value="">Të gjitha markat</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow">Statusi</span>
            <select name="status" defaultValue={filters.status} className={selectClass}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow">Listimi</span>
            <select name="listing" defaultValue={filters.listing} className={selectClass}>
              {LISTING_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow">Çmimi nga (€)</span>
            <input type="number" name="priceMin" min={0} step={1} defaultValue={filters.priceMin} className={fieldClass} />
          </label>
          <label className="block">
            <span className="eyebrow">Çmimi deri (€)</span>
            <input type="number" name="priceMax" min={0} step={1} defaultValue={filters.priceMax} className={fieldClass} />
          </label>
          <label className="block">
            <span className="eyebrow">Viti nga</span>
            <input type="number" name="yearMin" min={1900} max={2100} step={1} defaultValue={filters.yearMin} className={fieldClass} />
          </label>
          <label className="block">
            <span className="eyebrow">Viti deri</span>
            <input type="number" name="yearMax" min={1900} max={2100} step={1} defaultValue={filters.yearMax} className={fieldClass} />
          </label>
          <label className="block">
            <span className="eyebrow">Rendit</span>
            <select name="sort" defaultValue={filters.sort} className={selectClass}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow">Për faqe</span>
            <select name="perPage" defaultValue={String(filters.perPage)} className={selectClass}>
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="min-h-11 bg-ivory px-6 py-3 text-xs tracking-[0.16em] uppercase text-ink transition-colors hover:bg-champagne"
          >
            Filtro
          </button>
          <Link href="/admin/veturat" className="inline-flex min-h-11 items-center text-xs tracking-[0.16em] uppercase text-muted hover:text-ivory">
            Pastro filtrat
          </Link>
        </div>
        </form>
      </details>

      <p className="mt-6 text-sm text-muted">
        {total === 0
          ? 'Asnjë veturë nuk përputhet me filtrat.'
          : `Shfaqur ${from}–${to} nga ${total} regjistrime`}
      </p>

      <ul className="mt-6 space-y-3 md:hidden">
        {vehicles.map((vehicle) => (
          <li
            key={vehicle.id}
            className={`border border-ivory/10 bg-surface p-4 ${vehicle.archived || vehicle.published === false ? 'opacity-70' : ''}`}
          >
            <Link
              href={`/admin/veturat/${encodeURIComponent(vehicle.id)}`}
              className="inline-flex min-h-11 items-center font-display text-xl text-ivory"
            >
              {vehicle.brand} {vehicle.model} {vehicle.year ?? ''}
            </Link>
            <p className="mt-1 text-xs text-muted">
              {priceLabel(vehicle.price, vehicle.currency)} · {vehicle.images.length} fotografi ·{' '}
                {listingLabel(vehicle.published === true, vehicle.archived)}
              {vehicle.featured ? ' · E përzgjedhur' : ''}
            </p>
            <div className="mt-3 border-t border-ivory/10 pt-3">
              <AdminVehicleActions
                id={vehicle.id}
                slug={vehicle.slug}
                status={vehicle.status}
                archived={vehicle.archived}
                canArchive={isAdmin}
                canDelete={isAdmin}
              />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 hidden overflow-x-auto border-y border-ivory/10 md:block">
        <table className="w-full min-w-[860px] text-left">
          <thead className="text-[11px] tracking-[0.18em] uppercase text-muted">
            <tr>
              <th className="py-4 pr-4 font-normal">Vetura</th>
              <th className="py-4 pr-4 font-normal">Çmimi</th>
              <th className="py-4 pr-4 font-normal">Statusi</th>
              <th className="py-4 pr-4 font-normal">Fotografi</th>
              <th className="py-4 pr-4 font-normal">Listimi</th>
              <th className="py-4 font-normal">Veprime</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory/10">
            {vehicles.map((vehicle) => (
              <tr key={vehicle.id} className={vehicle.archived || vehicle.published === false ? 'opacity-70' : ''}>
                <td className="py-4 pr-4">
                  <Link
                    href={`/admin/veturat/${encodeURIComponent(vehicle.id)}`}
                    className="inline-flex min-h-11 items-center font-display text-xl text-ivory transition-colors hover:text-champagne"
                  >
                    {vehicle.brand} {vehicle.model} {vehicle.year ?? ''}
                  </Link>
                  {vehicle.featured && (
                    <span className="ml-3 text-[11px] uppercase tracking-wide text-champagne">E përzgjedhur</span>
                  )}
                </td>
                <td className="py-4 pr-4 text-xs whitespace-nowrap text-muted">{priceLabel(vehicle.price, vehicle.currency)}</td>
                <td className="py-4 pr-4 text-xs text-muted">{STATUS_LABEL[vehicle.status]}</td>
                <td className="py-4 pr-4 text-xs text-muted">{vehicle.images.length}</td>
                <td className="py-4 pr-4 text-xs text-muted">
                  {listingLabel(vehicle.published === true, vehicle.archived)}
                </td>
                <td className="py-4">
                  <AdminVehicleActions
                    id={vehicle.id}
                    slug={vehicle.slug}
                    status={vehicle.status}
                    archived={vehicle.archived}
                    canArchive={isAdmin}
                    canDelete={isAdmin}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <nav aria-label="Faqet e listës" className="mt-8 flex flex-wrap items-center gap-4">
          {page > 1 ? (
            <Link
              href={pageHref(filters, page - 1)}
              className="inline-flex min-h-11 items-center border border-ivory/25 px-5 text-xs tracking-[0.16em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne"
            >
              Para
            </Link>
          ) : (
            <span className="inline-flex min-h-11 items-center border border-ivory/10 px-5 text-xs tracking-[0.16em] uppercase text-muted/50">
              Para
            </span>
          )}
          <span className="text-xs text-muted">
            Faqja {page} nga {pageCount}
          </span>
          {page < pageCount ? (
            <Link
              href={pageHref(filters, page + 1)}
              className="inline-flex min-h-11 items-center border border-ivory/25 px-5 text-xs tracking-[0.16em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne"
            >
              Tjetër
            </Link>
          ) : (
            <span className="inline-flex min-h-11 items-center border border-ivory/10 px-5 text-xs tracking-[0.16em] uppercase text-muted/50">
              Tjetër
            </span>
          )}
        </nav>
      )}
    </>
  );
}
