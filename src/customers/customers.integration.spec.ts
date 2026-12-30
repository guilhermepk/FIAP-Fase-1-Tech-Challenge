import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { QueryFailedError } from 'typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ACCESS_TOKEN_COOKIE } from '../auth/jwt-auth.guard.js';
import { AllExceptionsFilter } from '../common/all-exceptions.filter.js';
import { Role, User } from '../users/infrastructure/user.entity.js';
import { CustomersModule } from './customers.module.js';
import type { Customer as OrmCustomer } from './infrastructure/customer.entity.js';
import { Customer } from './infrastructure/customer.entity.js';

function cloneCustomer(entity: OrmCustomer): OrmCustomer {
  return Object.assign(new Customer(), entity);
}

function createInMemoryCustomerRepo() {
  const store = new Map<string, OrmCustomer>();
  let blockDeleteForId: string | null = null;

  return {
    setBlockDelete(id: string | null) {
      blockDeleteForId = id;
    },
    save: async (entity: OrmCustomer) => {
      const copy = cloneCustomer(entity);
      store.set(copy.id, copy);
      return cloneCustomer(copy);
    },
    find: async () =>
      Array.from(store.values())
        .map(cloneCustomer)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    findOneBy: async (where: Partial<OrmCustomer>) => {
      for (const item of store.values()) {
        if (where.id && item.id === where.id) return cloneCustomer(item);
        if (where.document && item.document === where.document) {
          return cloneCustomer(item);
        }
      }
      return null;
    },
    delete: async (id: string) => {
      if (blockDeleteForId === id) {
        throw new QueryFailedError(
          'DELETE FROM customers',
          [id],
          Object.assign(new Error('foreign key violation'), { code: '23503' }),
        );
      }
      return { affected: store.delete(id) ? 1 : 0 };
    },
  };
}

describe('Customers (HTTP integration)', () => {
  let app: INestApplication<App>;
  let adminCookie: string;
  let customerCookie: string;
  let repoMock: ReturnType<typeof createInMemoryCustomerRepo>;

  beforeEach(async () => {
    repoMock = createInMemoryCustomerRepo();

    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule, CustomersModule],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue({ findOneBy: async () => null })
      .overrideProvider(getRepositoryToken(Customer))
      .useValue(repoMock)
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
    await request(app.getHttpServer()).get('/customers').expect(401);
    await request(app.getHttpServer())
      .get('/customers')
      .set('Cookie', customerCookie)
      .expect(403);
  });

  it('creates, lists, finds by id/document, updates, and deletes a customer', async () => {
    const created = await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Maria Silva',
        document: '529.982.247-25',
        phone: '(11) 99999-8888',
        email: 'Maria@Email.com',
      })
      .expect(201);

    expect(created.body).toMatchObject({
      name: 'Maria Silva',
      document: '52998224725',
      documentType: 'CPF',
      phone: '(11) 99999-8888',
      email: 'maria@email.com',
    });

    const id = created.body.id as string;

    const listed = await request(app.getHttpServer())
      .get('/customers')
      .set('Cookie', adminCookie)
      .expect(200);
    expect(listed.body).toHaveLength(1);

    const byDocument = await request(app.getHttpServer())
      .get('/customers/document/529.982.247-25')
      .set('Cookie', adminCookie)
      .expect(200);
    expect(byDocument.body.id).toBe(id);

    const byId = await request(app.getHttpServer())
      .get(`/customers/${id}`)
      .set('Cookie', adminCookie)
      .expect(200);
    expect(byId.body.document).toBe('52998224725');

    const updated = await request(app.getHttpServer())
      .patch(`/customers/${id}`)
      .set('Cookie', adminCookie)
      .send({
        name: 'Oficina Parceira LTDA',
        document: '11.222.333/0001-81',
      })
      .expect(200);
    expect(updated.body).toMatchObject({
      name: 'Oficina Parceira LTDA',
      document: '11222333000181',
      documentType: 'CNPJ',
    });

    await request(app.getHttpServer())
      .delete(`/customers/${id}`)
      .set('Cookie', adminCookie)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/customers/${id}`)
      .set('Cookie', adminCookie)
      .expect(404);
  });

  it('returns 400 for invalid CPF/CNPJ and 409 for duplicate document', async () => {
    await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Invalid',
        document: '11111111111',
        phone: '11999998888',
      })
      .expect(400);

    const first = await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Maria',
        document: '52998224725',
        phone: '11999998888',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Outra Maria',
        document: '529.982.247-25',
        phone: '11988887777',
      })
      .expect(409);

    const second = await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Empresa',
        document: '11222333000181',
        phone: '1133334444',
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/customers/${second.body.id}`)
      .set('Cookie', adminCookie)
      .send({ document: first.body.document })
      .expect(409);
  });

  it('returns 404 when searching or deleting non-existent customer and 409 on FK violation', async () => {
    await request(app.getHttpServer())
      .get('/customers/document/52998224725')
      .set('Cookie', adminCookie)
      .expect(404);

    await request(app.getHttpServer())
      .delete('/customers/550e8400-e29b-41d4-a716-446655440099')
      .set('Cookie', adminCookie)
      .expect(404);

    const created = await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Com Veiculo',
        document: '52998224725',
        phone: '11999998888',
      })
      .expect(201);

    repoMock.setBlockDelete(created.body.id as string);

    await request(app.getHttpServer())
      .delete(`/customers/${created.body.id}`)
      .set('Cookie', adminCookie)
      .expect(409);
  });
});
