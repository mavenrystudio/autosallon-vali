import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { Prisma, PrismaClient, UserRole, VehicleStatus } from './generated/client';
import { initialInventoryState, readSourceInventory, validateVehicleImageReferences } from '../lib/inventory-source';
import { FACEBOOK_URL } from '../lib/site';
import type { Vehicle } from '../lib/vehicle-schema';

const statusMap: Record<Vehicle['status'], VehicleStatus> = {
  available: VehicleStatus.AVAILABLE,
  reserved: VehicleStatus.RESERVED,
  sold: VehicleStatus.SOLD,
  unverified: VehicleStatus.UNVERIFIED,
};

function toPrismaVehicleData(sourceVehicle: Vehicle): Prisma.VehicleCreateManyInput {
  const vehicle = initialInventoryState(sourceVehicle);
  const { images, status, ...fields } = vehicle;
  const jsonImages: Prisma.InputJsonArray = images.map((image) => ({
    file: image.file,
    webp: image.webp,
    avif: image.avif,
    variants: image.variants.map((variant) => ({
      width: variant.width,
      jpg: variant.jpg,
      webp: variant.webp,
      avif: variant.avif,
    })),
    width: image.width,
    height: image.height,
    alt: image.alt,
    sourcePhotoUrl: image.sourcePhotoUrl,
  }));

  return {
    ...fields,
    currency: vehicle.currency ?? null,
    pricePublished: false,
    published: !vehicle.archived,
    featured: false,
    featuredOrder: null,
    status: statusMap[status],
    images: jsonImages,
  };
}

async function seedFullInventory(
  prisma: PrismaClient,
  inventory: Awaited<ReturnType<typeof readSourceInventory>>,
  email: string,
  password: string,
): Promise<{ created: number; preserved: number }> {
  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  const existingSettings = await prisma.siteSettings.findUnique({ where: { id: 'default' }, select: { id: true } });
  const passwordHash = existingUser ? null : await hash(password, 12);

  return prisma.$transaction(async (transaction) => {
    if (!existingUser && passwordHash) {
      await transaction.user.create({
        data: { email, passwordHash, role: UserRole.ADMIN },
      });
    }

    if (!existingSettings) {
      await transaction.siteSettings.create({
        data: {
          id: 'default',
          ...inventory.contact,
          facebookUrl: FACEBOOK_URL,
          availableLanguages: ['sq', 'en'],
        },
      });
    }

    const ids = inventory.vehicles.map((vehicle) => vehicle.id);
    const existingVehicles = await transaction.vehicle.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    const existingIds = new Set(existingVehicles.map((vehicle) => vehicle.id));

    const newVehicles = inventory.vehicles
      .filter((vehicle) => !existingIds.has(vehicle.id))
      .map(toPrismaVehicleData);
    const result = await transaction.vehicle.createMany({ data: newVehicles });

    return { created: result.count, preserved: existingVehicles.length };
  }, { maxWait: 10_000, timeout: 60_000 });
}

export async function runSeed(): Promise<void> {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const connectionString = process.env.DATABASE_URL;
  if (!email || !password || password.length < 16) {
    throw new Error('Set ADMIN_BOOTSTRAP_EMAIL and a unique ADMIN_BOOTSTRAP_PASSWORD of at least 16 characters.');
  }
  if (!connectionString) throw new Error('DATABASE_URL is required to run the seed.');

  const inventory = await readSourceInventory();
  const imageErrors = inventory.vehicles.flatMap((vehicle) =>
    validateVehicleImageReferences(
      vehicle,
      (publicPath) => existsSync(path.resolve(process.cwd(), publicPath)),
    ),
  );
  if (imageErrors.length) {
    throw new Error(`Inventory contains invalid or missing images:\n${imageErrors.join('\n')}`);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    const result = await seedFullInventory(prisma, inventory, email, password);
    console.log(
      `Full inventory seed complete: ${result.created} vehicles created; ${result.preserved} existing vehicle records preserved; no existing vehicle records were updated.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';
if (import.meta.url === invokedPath) {
  runSeed().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
