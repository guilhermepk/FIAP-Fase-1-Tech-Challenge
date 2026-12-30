import { fakerPT_BR as faker } from '@faker-js/faker';
import type { DataSource } from 'typeorm';
import { hashPassword } from '../../auth/password.js';
import { Role, User } from './user.entity.js';

export const DEMO_PASSWORD = 'SenhaDeAcesso123!';
const FAKE_USER_COUNT = 10;

export async function seedUsers(dataSource: DataSource) {
  const users = [
    { name: 'Admin', email: 'admin@oficina.com', role: Role.ADMIN },
    ...Array.from({ length: FAKE_USER_COUNT }, () => {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      return {
        name: `${firstName} ${lastName}`,
        email: faker.internet
          .email({ firstName, lastName, provider: 'oficina.com' })
          .toLowerCase(),
        role: Role.CUSTOMER,
      };
    }),
  ];

  await dataSource
    .createQueryBuilder()
    .insert()
    .into(User)
    .values(
      await Promise.all(
        users.map(async (user) => ({
          ...user,
          passwordHash: await hashPassword(DEMO_PASSWORD),
        })),
      ),
    )
    .orIgnore()
    .execute();
  return users;
}
