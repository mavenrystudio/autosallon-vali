import {
  VehicleStatus as DbVehicleStatus,
  type Vehicle as DbVehicle,
} from '@/prisma/generated/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { initialInventoryState, publicInventoryVehicles, readSourceInventory } from '@/lib/inventory-source';
import { vehicleImageSchema } from '@/lib/vehicle-schema';
import type { Contact, Vehicle, VehicleStatus } from '@/lib/vehicle-schema';

export { vehicleImageSchema } from '@/lib/vehicle-schema';
export type { Contact, ImageVariant, Vehicle, VehicleImage, VehicleStatus } from '@/lib/vehicle-schema';

export interface InventoryFile {
  generatedAt: string;
  contact: Contact;
  vehicles: Vehicle[];
}

const statusFromDatabase: Record<DbVehicleStatus, VehicleStatus> = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  SOLD: 'sold',
  UNVERIFIED: 'unverified',
};

const statusToDatabase: Record<VehicleStatus, DbVehicleStatus> = {
  available: DbVehicleStatus.AVAILABLE,
  reserved: DbVehicleStatus.RESERVED,
  sold: DbVehicleStatus.SOLD,
  unverified: DbVehicleStatus.UNVERIFIED,
};

async function readFileInventory(): Promise<InventoryFile> {
  const inventory = await readSourceInventory();
  return {
    ...inventory,
    vehicles: inventory.vehicles.map(initialInventoryState),
  };
}

async function readDatabaseInventory(): Promise<InventoryFile> {
  const [settings, rows] = await prisma.$transaction([
    prisma.siteSettings.findUnique({ where: { id: 'default' } }),
    prisma.vehicle.findMany({ orderBy: [{ postedAt: 'desc' }, { id: 'asc' }] }),
  ]);
  if (!settings) throw new Error('Site contact settings are missing; run the database seed.');

  const vehicles = rows.map(fromDatabaseVehicle);

  return {
    generatedAt: new Date().toISOString(),
    contact: {
      phone: settings.phone,
      phoneDisplay: settings.phoneDisplay,
      whatsapp: settings.whatsapp,
      secondaryPhone: settings.secondaryPhone,
      secondaryPhoneDisplay: settings.secondaryPhoneDisplay,
      location: settings.location,
      facebookUrl: settings.facebookUrl,
      instagramUrl: settings.instagramUrl,
      availableLanguages: settings.availableLanguages,
    },
    vehicles,
  };
}

export function fromDatabaseVehicle(row: DbVehicle): Vehicle {
  const { createdAt: _createdAt, updatedAt: _updatedAt, status, images, ...vehicle } = row;
  return {
    ...vehicle,
    status: statusFromDatabase[status],
    images: z.array(vehicleImageSchema).parse(images),
  };
}

async function readInventory(): Promise<InventoryFile> {
  if (process.env.INVENTORY_SOURCE === 'file') return readFileInventory();
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('DATABASE_URL is required in production. Set INVENTORY_SOURCE=file only for a static demo.');
    }
    return readFileInventory();
  }
  return readDatabaseInventory();
}

export async function getContact(): Promise<Contact> {
  return (await readInventory()).contact;
}

export async function getPublishedVehicles(): Promise<Vehicle[]> {
  return publicInventoryVehicles((await readInventory()).vehicles);
}

export async function getArchivedVehicles(): Promise<Vehicle[]> {
  return (await readInventory()).vehicles.filter((vehicle) => vehicle.archived);
}

export async function getVehicleBySlug(slug: string): Promise<Vehicle | undefined> {
  return (await getPublishedVehicles()).find((vehicle) => vehicle.slug === slug);
}

export async function getFeaturedVehicles(): Promise<Vehicle[]> {
  return (await getPublishedVehicles())
    .filter((vehicle) => vehicle.featured)
    .sort((left, right) => (left.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (right.featuredOrder ?? Number.MAX_SAFE_INTEGER));
}

export async function getBrands(): Promise<string[]> {
  return [...new Set((await getPublishedVehicles()).map((vehicle) => vehicle.brand))].sort();
}

export async function getInventoryStats() {
  const vehicles = await getPublishedVehicles();
  return {
    total: vehicles.length,
    brands: new Set(vehicles.map((vehicle) => vehicle.brand)).size,
    photographs: vehicles.reduce((sum, vehicle) => sum + vehicle.images.length, 0),
  };
}

export function toDatabaseStatus(status: VehicleStatus): DbVehicleStatus {
  return statusToDatabase[status];
}
