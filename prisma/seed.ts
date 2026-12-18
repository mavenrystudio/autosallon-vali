import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { Prisma, PrismaClient, VehicleStatus, UserRole } from './generated/client';
import type { Contact, Vehicle } from '../lib/inventory';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const statusMap: Record<Vehicle['status'], VehicleStatus> = {
  available: VehicleStatus.AVAILABLE,
  reserved: VehicleStatus.RESERVED,
  sold: VehicleStatus.SOLD,
  unverified: VehicleStatus.UNVERIFIED,
};

async function main() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password || password.length < 16) {
    throw new Error('Set ADMIN_BOOTSTRAP_EMAIL and a unique ADMIN_BOOTSTRAP_PASSWORD of at least 16 characters.');
  }

  const inventoryPath = path.join(process.cwd(), 'data', 'inventory.json');
  const inventory = JSON.parse(await readFile(inventoryPath, 'utf8')) as {
    contact: Contact;
    vehicles: Vehicle[];
  };
  const passwordHash = await hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, role: UserRole.ADMIN },
  });

  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default', ...inventory.contact },
  });

  for (const vehicle of inventory.vehicles) {
    const images: Prisma.InputJsonArray = vehicle.images.map((image) => ({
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
    const data = {
      ...vehicle,
      status: statusMap[vehicle.status],
      images,
    };
    await prisma.vehicle.upsert({
      where: { id: vehicle.id },
      update: {},
      create: data,
    });
  }

  console.log(`Seeded ${inventory.vehicles.length} vehicles and the admin account.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
