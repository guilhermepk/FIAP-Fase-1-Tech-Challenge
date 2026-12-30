import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AuthModule } from '../auth/auth.module.js';
import { ACCESS_TOKEN_COOKIE } from '../auth/jwt-auth.guard.js';
import { AllExceptionsFilter } from '../common/all-exceptions.filter.js';
import {
  Customer,
  type Customer as OrmCustomer,
} from '../customers/infrastructure/customer.entity.js';
import { Role, User } from '../users/infrastructure/user.entity.js';
import {
  Vehicle,
  type Vehicle as OrmVehicle,
} from './infrastructure/vehicles.entity.js';
import { VehiclesModule } from './vehicles.module.js';

function cloneCustomer(entity: OrmCustomer): OrmCustomer {
  return Object.assign(new Customer(), entity);
}

function cloneVehicle(entity: OrmVehicle): OrmVehicle {
  return Object.assign(new Vehicle(), entity);
}

function createInMemoryCustomerRepo(initial: OrmCustomer[]) {
  const store = new Map(initial.map((c) => [c.id, cloneCustomer(c)]));
  return {
    save: async (entity: OrmCustomer) => {
      const copy = cloneCustomer(entity);
      store.set(copy.id, copy);
      return cloneCustomer(copy);
    },
    find: async () => Array.from(store.values()).map(cloneCustomer),
    findOneBy: async (where: Partial<OrmCustomer>) => {
      for (const item of store.values()) {
        if (where.id && item.id === where.id) return cloneCustomer(item);
        if (where.document && item.document === where.document) {
          return cloneCustomer(item);
        }
      }
      return null;
    },
    delete: async (id: string) => ({ affected: store.delete(id) ? 1 : 0 }),
  };
}

function createInMemoryVehicleRepo() {
  const store = new Map<string, OrmVehicle>();
  return {
    save: async (entity: OrmVehicle) => {
      const copy = cloneVehicle(entity);
      store.set(copy.id, copy);
      return cloneVehicle(copy);
    },
    find: async (options?: { where?: { customerId?: string } }) => {
      const items = Array.from(store.values()).map(cloneVehicle);
      const customerId = options?.where?.customerId;
      return (
        customerId ? items.filter((v) => v.customerId === customerId) : items
      ).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    },
    findOneBy: async (where: Partial<OrmVehicle>) => {
      for (const item of store.values()) {
        if (where.id && item.id === where.id) return cloneVehicle(item);
        if (where.plate && item.plate === where.plate) {
          return cloneVehicle(item);
        }
      }
      return null;
    },
    delete: async (id: string) => ({ affected: store.delete(id) ? 1 : 0 }),
  };
}

const CUSTOMER_1_ID = '550e8400-e29b-41d4-a716-446655440001';
const CUSTOMER_2_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('Vehicles (HTTP integration)', () => {
  let app: INestApplication<App>;
  let adminCookie: string;
  let customerCookie: string;

  beforeEach(async () => {
    const now = new Date();
    const seededCustomers: OrmCustomer[] = [
      {
        id: CUSTOMER_1_ID,
        name: 'Maria Silva',
        document: '52998224725',
        phone: '11999998888',
        email: 'maria@email.com',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: CUSTOMER_2_ID,
        name: 'Carlos Pereira',
        document: '11222333000181',
        phone: '11988887777',
        email: null,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule, VehiclesModule],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue({ findOneBy: async () => null })
      .overrideProvider(getRepositoryToken(Customer))
      .useValue(createInMemoryCustomerRepo(seededCustomers))
      .overrideProvider(getRepositoryToken(Vehicle))
      .useValue(createInMemoryVehicleRepo())
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    const jwt = moduleRef.get(JwtService);
    adminCookie = `${ACCESS_TOKEN_COOKIE}=${await jwt.signAsync({
      sub: 'admin-id',
      email: 'admin@oficina.com',
      role: Role.ADMIN,
    })}`;
    customerCookie = `${ACCESS_TOKEN_COOKIE}=${await jwt.signAsync({
      sub: 'customer-id',
      email: 'customer@oficina.com',
      role: Role.CUSTOMER,
    })}`;
  });

  afterEach(() => app.close());

  it('rejects unauthenticated and non-admin requests', async () => {
    await request(app.getHttpServer()).get('/vehicles').expect(401);
    await request(app.getHttpServer())
      .get('/vehicles')
      .set('Cookie', customerCookie)
      .expect(403);
  });

  it('creates, lists, filters, finds by id/plate, updates, and deletes a vehicle', async () => {
    const created = await request(app.getHttpServer())
      .post('/vehicles')
      .set('Cookie', adminCookie)
      .send({
        plate: 'abc-1234',
        brand: 'Toyota',
        model: 'Corolla',
        year: 2023,
        customerId: CUSTOMER_1_ID,
      })
      .expect(201);

    expect(created.body).toMatchObject({
      plate: 'ABC1234',
      plateFormat: 'OLD',
      brand: 'Toyota',
      model: 'Corolla',
      year: 2023,
      customerId: CUSTOMER_1_ID,
    });

    const id = created.body.id as string;

    const all = await request(app.getHttpServer())
      .get('/vehicles')
      .set('Cookie', adminCookie)
      .expect(200);
    expect(all.body).toHaveLength(1);

    const byCustomer = await request(app.getHttpServer())
      .get(`/vehicles?customerId=${CUSTOMER_1_ID}`)
      .set('Cookie', adminCookie)
      .expect(200);
    expect(byCustomer.body).toHaveLength(1);

    const byOtherCustomer = await request(app.getHttpServer())
      .get(`/vehicles?customerId=${CUSTOMER_2_ID}`)
      .set('Cookie', adminCookie)
      .expect(200);
    expect(byOtherCustomer.body).toHaveLength(0);

    const byPlate = await request(app.getHttpServer())
      .get('/vehicles/plate/abc-1234')
      .set('Cookie', adminCookie)
      .expect(200);
    expect(byPlate.body.id).toBe(id);

    const byId = await request(app.getHttpServer())
      .get(`/vehicles/${id}`)
      .set('Cookie', adminCookie)
      .expect(200);
    expect(byId.body.plate).toBe('ABC1234');

    const updated = await request(app.getHttpServer())
      .patch(`/vehicles/${id}`)
      .set('Cookie', adminCookie)
      .send({
        plate: 'bra2e19',
        model: 'Corolla Cross',
        year: 2024,
        customerId: CUSTOMER_2_ID,
      })
      .expect(200);

    expect(updated.body).toMatchObject({
      plate: 'BRA2E19',
      plateFormat: 'MERCOSUL',
      model: 'Corolla Cross',
      year: 2024,
      customerId: CUSTOMER_2_ID,
    });

    await request(app.getHttpServer())
      .delete(`/vehicles/${id}`)
      .set('Cookie', adminCookie)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/vehicles/${id}`)
      .set('Cookie', adminCookie)
      .expect(404);
  });

  it('validates plate, customer existence, and duplicate plates', async () => {
    await request(app.getHttpServer())
      .post('/vehicles')
      .set('Cookie', adminCookie)
      .send({
        plate: 'INVALID',
        brand: 'Fiat',
        model: 'Argo',
        year: 2022,
        customerId: CUSTOMER_1_ID,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/vehicles')
      .set('Cookie', adminCookie)
      .send({
        plate: 'ABC1D23',
        brand: 'Fiat',
        model: 'Argo',
        year: 2022,
        customerId: '550e8400-e29b-41d4-a716-446655440099',
      })
      .expect(404);

    const first = await request(app.getHttpServer())
      .post('/vehicles')
      .set('Cookie', adminCookie)
      .send({
        plate: 'ABC1D23',
        brand: 'Fiat',
        model: 'Argo',
        year: 2022,
        customerId: CUSTOMER_1_ID,
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/vehicles')
      .set('Cookie', adminCookie)
      .send({
        plate: 'abc1d23',
        brand: 'Fiat',
        model: 'Strada',
        year: 2023,
        customerId: CUSTOMER_1_ID,
      })
      .expect(409);

    const second = await request(app.getHttpServer())
      .post('/vehicles')
      .set('Cookie', adminCookie)
      .send({
        plate: 'XYZ9876',
        brand: 'Honda',
        model: 'Civic',
        year: 2021,
        customerId: CUSTOMER_1_ID,
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/vehicles/${second.body.id}`)
      .set('Cookie', adminCookie)
      .send({ plate: first.body.plate })
      .expect(409);

    await request(app.getHttpServer())
      .get('/vehicles/plate/ZZZ9999')
      .set('Cookie', adminCookie)
      .expect(404);

    await request(app.getHttpServer())
      .delete('/vehicles/550e8400-e29b-41d4-a716-446655440099')
      .set('Cookie', adminCookie)
      .expect(404);
  });
});
