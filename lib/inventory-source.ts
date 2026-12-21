import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { vehicleImageSchema, type Contact, type Vehicle } from './vehicle-schema';

const sourceContactSchema = z.object({
  phone: z.string(),
  phoneDisplay: z.string(),
  whatsapp: z.string(),
  secondaryPhone: z.string(),
  secondaryPhoneDisplay: z.string(),
  location: z.string(),
}).passthrough();

const sourceVehicleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  canonicalId: z.string().min(1),
  sourceUrl: z.string().nullable(),
  postedAt: z.string().nullable(),
  brand: z.string(),
  model: z.string(),
  trim: z.string().nullable(),
  year: z.number().int().nullable(),
  month: z.number().int().nullable(),
  mileageKm: z.number().int().nullable(),
  mileageNote: z.string().nullable().optional(),
  engine: z.string().nullable(),
  power: z.number().int().nullable(),
  fuel: z.string().nullable(),
  transmission: z.string().nullable(),
  price: z.number().int().nullable(),
  currency: z.string().nullable().optional(),
  pricePublished: z.boolean(),
  status: z.enum(['available', 'reserved', 'sold', 'unverified']),
  featured: z.boolean(),
  equipment: z.array(z.string()),
  description: z.string(),
  sourceCaption: z.string(),
  clusterKey: z.string(),
  archived: z.boolean(),
  duplicateOf: z.string().nullable().optional(),
  archivedReason: z.string().nullable().optional(),
  alsoAdvertised: z.string().nullable().optional(),
  galleryNote: z.string().nullable().optional(),
  images: z.array(vehicleImageSchema),
}).passthrough();

const sourceInventorySchema = z.object({
  generatedAt: z.string(),
  contact: sourceContactSchema,
  vehicles: z.array(sourceVehicleSchema),
}).passthrough();

export interface SourceInventory {
  generatedAt: string;
  contact: Contact;
  vehicles: Vehicle[];
}

export function parseSourceInventory(value: unknown): SourceInventory {
  const parsed = sourceInventorySchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(`data/inventory.json is invalid: ${parsed.error.issues.map((issue) => issue.message).join('; ')}`);
  }

  const ids = new Set<string>();
  for (const vehicle of parsed.data.vehicles) {
    if (ids.has(vehicle.id)) throw new Error(`data/inventory.json contains duplicate vehicle ID ${vehicle.id}.`);
    ids.add(vehicle.id);
  }

  return {
    generatedAt: parsed.data.generatedAt,
    contact: parsed.data.contact,
    vehicles: parsed.data.vehicles as Vehicle[],
  };
}

export async function readSourceInventory(): Promise<SourceInventory> {
  const filename = path.resolve(process.cwd(), 'data', 'inventory.json');
  const source = JSON.parse(await readFile(filename, 'utf8')) as unknown;
  return parseSourceInventory(source);
}

export function validateVehicleImageReferences(
  vehicle: Vehicle,
  fileExists: (publicPath: string) => boolean,
): string[] {
  const errors: string[] = [];
  const references = new Set(
    vehicle.images.flatMap((image) => [
      image.file,
      image.webp,
      image.avif,
      ...image.variants.flatMap((variant) => [variant.jpg, variant.webp, variant.avif]),
    ]),
  );

  for (const reference of references) {
    if (!reference.startsWith('/images/')) continue;
    let decoded: string;
    try {
      decoded = decodeURIComponent(reference);
    } catch {
      errors.push(`${vehicle.id}: invalid image path ${reference}`);
      continue;
    }
    if (decoded.includes('\\') || decoded.split('/').some((part) => part === '..' || part === '.')) {
      errors.push(`${vehicle.id}: unsafe image path ${reference}`);
      continue;
    }
    if (!fileExists(`public${decoded}`)) errors.push(`${vehicle.id}: missing image ${reference}`);
  }
  return errors;
}

export function initialInventoryState(vehicle: Vehicle): Vehicle {
  return {
    ...vehicle,
    currency: vehicle.currency ?? null,
    pricePublished: false,
    published: !vehicle.archived,
    featured: false,
    featuredOrder: null,
  };
}

export function publicInventoryVehicles(vehicles: Vehicle[]): Vehicle[] {
  return vehicles.filter((vehicle) => vehicle.published === true && !vehicle.archived);
}
