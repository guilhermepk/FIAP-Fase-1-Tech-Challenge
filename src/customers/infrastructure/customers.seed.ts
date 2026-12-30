import { fakerPT_BR as faker } from '@faker-js/faker';
import type { DataSource } from 'typeorm';
import { Customer } from './customer.entity.js';

const FAKE_CUSTOMER_COUNT = 10;

function cpf(): string {
  const digits = Array.from({ length: 9 }, () => faker.number.int(9));
  for (const length of [9, 10]) {
    const sum = digits.reduce(
      (acc, digit, i) => acc + digit * (length + 1 - i),
      0,
    );
    digits.push(((sum * 10) % 11) % 10);
  }
  return digits.join('');
}

export async function seedCustomers(dataSource: DataSource) {
  const customers = Array.from({ length: FAKE_CUSTOMER_COUNT }, () => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = faker.internet.email({ firstName, lastName }).toLowerCase();
    return {
      id: faker.string.uuid(),
      name: `${firstName} ${lastName}`,
      document: cpf(),
      phone: faker.phone.number({ style: 'national' }),
      email: faker.helpers.maybe(() => email, { probability: 0.8 }) ?? null,
    };
  });

  await dataSource
    .createQueryBuilder()
    .insert()
    .into(Customer)
    .values(customers)
    .orIgnore()
    .execute();
  return customers;
}
