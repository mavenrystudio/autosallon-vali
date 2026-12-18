import { Prisma, VehicleStatus } from '@/prisma/generated/client';
import { prisma } from '@/lib/prisma';

export const PAGE_SIZES = [25, 50, 100] as const;

export type SortKey = 'newest' | 'oldest' | 'price-asc' | 'price-desc' | 'name';

export const SORT_KEYS: SortKey[] = ['newest', 'oldest', 'price-asc', 'price-desc', 'name'];

export type ListingFilter = 'all' | 'live' | 'draft' | 'archived';

export interface AdminVehicleFilters {
  q: string;
  brand: string;
  status: string;
  listing: ListingFilter;
  priceMin: string;
  priceMax: string;
  yearMin: string;
  yearMax: string;
  sort: SortKey;
  page: number;
  perPage: number;
}

export type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

function toInteger(value: string): number | null {
  if (!/^-?\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parseAdminVehicleFilters(params: SearchParams): AdminVehicleFilters {
  const perPage = toInteger(first(params.perPage));
  const page = toInteger(first(params.page));
  const sort = first(params.sort) as SortKey;
  const listing = first(params.listing) as ListingFilter;
  return {
    q: first(params.q).slice(0, 120),
    brand: first(params.brand).slice(0, 80),
    status: first(params.status),
    listing: ['all', 'live', 'draft', 'archived'].includes(listing) ? listing : 'all',
    priceMin: first(params.priceMin),
    priceMax: first(params.priceMax),
    yearMin: first(params.yearMin),
    yearMax: first(params.yearMax),
    sort: SORT_KEYS.includes(sort) ? sort : 'newest',
    page: page && page > 0 ? page : 1,
    perPage: perPage && (PAGE_SIZES as readonly number[]).includes(perPage) ? perPage : PAGE_SIZES[0],
  };
}

function buildWhere(filters: AdminVehicleFilters): Prisma.VehicleWhereInput {
  const where: Prisma.VehicleWhereInput = {};
  const and: Prisma.VehicleWhereInput[] = [];

  if (filters.q) {
    and.push({
      OR: [
        { brand: { contains: filters.q, mode: 'insensitive' } },
        { model: { contains: filters.q, mode: 'insensitive' } },
        { trim: { contains: filters.q, mode: 'insensitive' } },
        { slug: { contains: filters.q, mode: 'insensitive' } },
      ],
    });
  }
  if (filters.brand) and.push({ brand: filters.brand });
  if (filters.status in VehicleStatus) and.push({ status: filters.status as VehicleStatus });

  if (filters.listing === 'live') and.push({ published: true, archived: false });
  if (filters.listing === 'draft') and.push({ published: false });
  if (filters.listing === 'archived') and.push({ archived: true });

  const price: Prisma.IntNullableFilter = {};
  const priceMin = toInteger(filters.priceMin);
  const priceMax = toInteger(filters.priceMax);
  if (priceMin != null) price.gte = priceMin;
  if (priceMax != null) price.lte = priceMax;
  if (Object.keys(price).length) and.push({ price });

  const year: Prisma.IntNullableFilter = {};
  const yearMin = toInteger(filters.yearMin);
  const yearMax = toInteger(filters.yearMax);
  if (yearMin != null) year.gte = yearMin;
  if (yearMax != null) year.lte = yearMax;
  if (Object.keys(year).length) and.push({ year });

  if (and.length) where.AND = and;
  return where;
}

function buildOrderBy(sort: SortKey): Prisma.VehicleOrderByWithRelationInput[] {
  switch (sort) {
    case 'oldest':
      return [{ createdAt: 'asc' }, { id: 'asc' }];
    case 'price-asc':
      return [{ price: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }];
    case 'price-desc':
      return [{ price: { sort: 'desc', nulls: 'last' } }, { id: 'asc' }];
    case 'name':
      return [{ brand: 'asc' }, { model: 'asc' }, { year: 'desc' }, { id: 'asc' }];
    default:
      return [{ createdAt: 'desc' }, { id: 'asc' }];
  }
}

export async function queryAdminVehicles(filters: AdminVehicleFilters) {
  const where = buildWhere(filters);
  const total = await prisma.vehicle.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / filters.perPage));
  const page = Math.min(filters.page, pageCount);
  const rows = await prisma.vehicle.findMany({
    where,
    orderBy: buildOrderBy(filters.sort),
    skip: (page - 1) * filters.perPage,
    take: filters.perPage,
  });
  return { rows, total, page, pageCount, perPage: filters.perPage };
}

/** Counts every record in the database, never the page that happens to be loaded. */
export async function getAdminInventoryStats() {
  const [total, grouped, draft, archived, live] = await Promise.all([
    prisma.vehicle.count(),
    prisma.vehicle.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.vehicle.count({ where: { published: false } }),
    prisma.vehicle.count({ where: { archived: true } }),
    prisma.vehicle.count({ where: { published: true, archived: false } }),
  ]);
  const byStatus = new Map(grouped.map((row) => [row.status, row._count._all]));
  return {
    total,
    available: byStatus.get(VehicleStatus.AVAILABLE) ?? 0,
    reserved: byStatus.get(VehicleStatus.RESERVED) ?? 0,
    sold: byStatus.get(VehicleStatus.SOLD) ?? 0,
    unverified: byStatus.get(VehicleStatus.UNVERIFIED) ?? 0,
    draft,
    archived,
    live,
  };
}

export async function getAdminBrands(): Promise<string[]> {
  const rows = await prisma.vehicle.findMany({
    distinct: ['brand'],
    select: { brand: true },
    orderBy: { brand: 'asc' },
  });
  return rows.map((row) => row.brand);
}
