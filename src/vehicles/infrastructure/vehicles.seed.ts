import { fakerPT_BR as faker } from '@faker-js/faker';
import type { DataSource } from 'typeorm';
import { Vehicle } from './vehicles.entity.js';

const CARS = [
  ['Fiat', 'Argo'],
  ['Fiat', 'Strada'],
  ['Volkswagen', 'Gol'],
  ['Volkswagen', 'Polo'],
  ['Chevrolet', 'Onix'],
  ['Hyundai', 'HB20'],
  ['Toyota', 'Corolla'],
  ['Honda', 'Civic'],
  ['Renault', 'Kwid'],
  ['Jeep', 'Renegade'],
] as const;

export async function seedVehicles(
  dataSource: DataSource,
  customers: { id: string }[],
) {
  const vehicles = customers.flatMap((customer) =>
    Array.from({ length: faker.number.int({ min: 1, max: 2 }) }, () => {
      const [brand, model] = faker.helpers.arrayElement(CARS);
      return {
        plate: faker.helpers.replaceSymbols('???#?##'),
        brand,
        model,
        year: faker.number.int({ min: 2008, max: 2026 }),
        customerId: customer.id,
      };
    }),
  );

  await dataSource
    .createQueryBuilder()
    .insert()
    .into(Vehicle)
    .values(vehicles)
    .orIgnore()
    .execute();
  return vehicles;
}
