import { fakerPT_BR as faker } from '@faker-js/faker';
import { seedCustomers } from '../customers/infrastructure/customers.seed.js';
import {
  DEMO_PASSWORD,
  seedUsers,
} from '../users/infrastructure/users.seed.js';
import { seedVehicles } from '../vehicles/infrastructure/vehicles.seed.js';
import dataSource from './data-source.js';

faker.seed(42);

await dataSource.initialize();
const users = await seedUsers(dataSource);
const customers = await seedCustomers(dataSource);
const vehicles = await seedVehicles(dataSource, customers);
await dataSource.destroy();

console.log(
  `Seeded ${users.length} users, ${customers.length} customers and ${vehicles.length} vehicles.`,
);

console.log(`Password for all users: ${DEMO_PASSWORD}`);
