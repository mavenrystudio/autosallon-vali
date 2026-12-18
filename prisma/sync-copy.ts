import { readFile } from 'node:fs/promises';
import path from 'node:path';
import nextEnv from '@next/env';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/client';

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

interface InventoryVehicle {
  id: string;
  slug: string;
  description: string;
  equipment: string[];
}

async function main() {
  const inventory = JSON.parse(
    await readFile(path.join(process.cwd(), 'data', 'inventory.json'), 'utf8'),
  ) as { vehicles: InventoryVehicle[] };

  const rows = await prisma.vehicle.findMany({
    select: { id: true, slug: true, description: true, equipment: true },
  });
  const byId = new Map(inventory.vehicles.map((vehicle) => [vehicle.id, vehicle]));

  let updated = 0;
  let unchanged = 0;
  let missing = 0;

  for (const row of rows) {
    const source = byId.get(row.id);
    if (!source) {
      missing += 1;
      continue;
    }
    const descriptionChanged = row.description !== source.description;
    const equipmentChanged = JSON.stringify(row.equipment) !== JSON.stringify(source.equipment);
    if (!descriptionChanged && !equipmentChanged) {
      unchanged += 1;
      continue;
    }

    await prisma.$transaction([
      prisma.vehicle.update({
        where: { id: row.id },
        data: { description: source.description, equipment: source.equipment },
      }),
      prisma.vehicleFeature.deleteMany({ where: { vehicleId: row.id } }),
      prisma.vehicleFeature.createMany({
        data: source.equipment.map((name, position) => ({ vehicleId: row.id, name, position })),
      }),
    ]);
    updated += 1;
  }

  console.log(`vehicles in database: ${rows.length}`);
  console.log(`copy fields updated: ${updated}`);
  console.log(`copy fields unchanged: ${unchanged}`);
  console.log(`database rows without a source entry: ${missing}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
