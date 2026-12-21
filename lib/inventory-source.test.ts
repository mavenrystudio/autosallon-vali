import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  initialInventoryState,
  parseSourceInventory,
  publicInventoryVehicles,
  readSourceInventory,
  validateVehicleImageReferences,
} from './inventory-source';

test('all source vehicles are retained; only archived records stay off the public site', async () => {
  const inventory = await readSourceInventory();
  const vehicles = inventory.vehicles.map(initialInventoryState);
  const publicVehicles = publicInventoryVehicles(vehicles);

  assert.equal(vehicles.length, 168);
  assert.equal(new Set(vehicles.map((vehicle) => vehicle.id)).size, 168);
  assert.equal(vehicles.filter((vehicle) => vehicle.archived).length, 6);
  assert.equal(publicVehicles.length, 162);
  assert.equal(vehicles.filter((vehicle) => vehicle.featured).length, 0);
});

test('publication and price visibility are explicit defaults without inventing source values', async () => {
  const inventory = await readSourceInventory();
  const vehicles = inventory.vehicles.map(initialInventoryState);

  for (const [source, imported] of inventory.vehicles.map((vehicle, index) => [vehicle, vehicles[index]] as const)) {
    assert.equal(imported.published, !source.archived);
    assert.equal(imported.featured, false);
    assert.equal(imported.pricePublished, false);
    assert.equal(imported.currency, source.currency ?? null);
    assert.equal(imported.price, source.price);
  }
});

test('duplicate source IDs are rejected', async () => {
  const inventory = await readSourceInventory();
  assert.throws(
    () => parseSourceInventory({ ...inventory, vehicles: [...inventory.vehicles, inventory.vehicles[0]] }),
    /duplicate vehicle ID/,
  );
});

test('local source images are checked and missing files are reported', async () => {
  const inventory = await readSourceInventory();
  const missingImages = inventory.vehicles.flatMap((vehicle) =>
    validateVehicleImageReferences(
      vehicle,
      (publicPath) => existsSync(path.resolve(process.cwd(), publicPath)),
    ),
  );
  assert.deepEqual(missingImages, []);

  const vehicle = inventory.vehicles.find((entry) => entry.images.some((image) => image.file.startsWith('/images/')));
  assert.ok(vehicle);
  assert.match(
    validateVehicleImageReferences(vehicle, () => false).join('\n'),
    new RegExp(vehicle.id),
  );
});
