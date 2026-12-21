import { z } from 'zod';
import { vehicleImageSchema } from '@/lib/vehicle-schema';

const nullableNumber = (min: number, max: number) =>
  z.number().int().min(min).max(max).nullable();

export const vehicleInputSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  brand: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(120),
  year: nullableNumber(1900, 2100),
  mileageKm: nullableNumber(0, 2_000_000),
  engine: z.string().trim().max(80).nullable(),
  fuel: z.string().trim().max(40).nullable(),
  transmission: z.string().trim().max(40).nullable(),
  price: nullableNumber(0, 10_000_000),
  currency: z.string().regex(/^[A-Z]{3}$/).nullable(),
  pricePublished: z.boolean(),
  status: z.enum(['available', 'reserved', 'sold', 'unverified']),
  published: z.boolean().default(false),
  archived: z.boolean().default(false),
  description: z.string().trim().max(10_000),
  equipment: z.array(z.string().trim().min(1).max(120)).max(60),
  sourceUrl: z.union([
    z.literal(''),
    z.string().url().max(500).refine((value) => new URL(value).protocol === 'https:'),
  ]).optional(),
  postedAt: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  images: z.array(vehicleImageSchema).max(30),
}).strict().superRefine((value, context) => {
  if (value.published && value.archived) {
    context.addIssue({ code: 'custom', path: ['published'], message: 'Archived vehicles cannot be published.' });
  }
  if (value.pricePublished && (value.price == null || value.currency == null)) {
    context.addIssue({ code: 'custom', path: ['pricePublished'], message: 'Price visibility requires an entered price and currency.' });
  }
});

export type VehicleInput = z.infer<typeof vehicleInputSchema>;

export function slugifyVehicle(brand: string, model: string, year: number | null): string {
  const raw = [brand, model, year].filter(Boolean).join(' ');
  const slug = raw
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 110)
    .replace(/-+$/g, '');
  if (!slug) throw new Error('A vehicle slug could not be generated from the provided name.');
  return slug;
}
