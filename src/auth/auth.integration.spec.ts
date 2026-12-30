import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AllExceptionsFilter } from '../_common/all-exceptions.filter.js';
import { AuthModule } from './auth.module.js';
import { Roles } from './jwt-auth.guard.js';
import { hashPassword, verifyPassword } from './password.js';
import { Role, User } from '../users/infrastructure/user.entity.js';

const PASSWORD = 'SenhaDeAcesso123!';
const MECHANIC = 'MECHANIC' as Role;

@Controller('test')
class TestController {
  @Get('any-user')
  anyUser() {
    return { ok: true };
  }

  @Roles(Role.ADMIN)
  @Get('admin-only')
  adminOnly() {
    return { ok: true };
  }
}

async function inMemoryUserRepository() {
  const passwordHash = await hashPassword(PASSWORD);
  const users = new Map([
    [
      'admin@oficina.com',
      { id: 'u1', email: 'admin@oficina.com', passwordHash, role: Role.ADMIN },
    ],
    [
      'mechanic@oficina.com',
      { id: 'u2', email: 'mechanic@oficina.com', passwordHash, role: MECHANIC },
    ],
  ]);
  return {
    findOneBy: async ({ email }: { email: string }) => users.get(email) ?? null,
  };
}

describe('Auth (HTTP integration)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule],
      controllers: [TestController],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue(await inMemoryUserRepository())
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const login = (body: object) =>
    request(app.getHttpServer()).post('/auth/login').send(body);

  async function cookieFor(email: string) {
    const response = await login({ email, password: PASSWORD }).expect(200);
    return String(response.headers['set-cookie']).split(';')[0];
  }

  it('login returns the JWT in an HttpOnly cookie that unlocks protected routes', async () => {
    const response = await login({
      email: 'admin@oficina.com',
      password: PASSWORD,
    }).expect(200);

    const cookie = String(response.headers['set-cookie']);
    expect(cookie).toMatch(/access_token=[\w-]+\.[\w-]+\.[\w-]+/);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');

    const token = /access_token=([^;]+)/.exec(cookie)![1];
    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', `other=1; access_token=${token}`)
      .expect(200);
    expect(me.body).toMatchObject({
      sub: 'u1',
      email: 'admin@oficina.com',
      role: 'ADMIN',
    });
  });

  it.each([
    ['a wrong password', { email: 'admin@oficina.com', password: 'wrong' }],
    ['an unknown email', { email: 'nobody@oficina.com', password: PASSWORD }],
    ['an empty body', {}],
  ])('rejects login with %s', async (_, body) => {
    const response = await login(body).expect(401);
    expect(response.body).toEqual({
      statusCode: 401,
      message: 'Invalid credentials',
    });
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('protected route without cookie returns 401', async () => {
    const response = await request(app.getHttpServer())
      .get('/test/any-user')
      .expect(401);
    expect(response.body).toEqual({
      statusCode: 401,
      message: 'Not authenticated',
    });
  });

  it('protected route with an invalid token returns 401', async () => {
    const tokenFromAnotherSecret = await new JwtService({
      secret: 'other',
    }).signAsync({ sub: 'x' });
    const response = await request(app.getHttpServer())
      .get('/test/any-user')
      .set('Cookie', `access_token=${tokenFromAnotherSecret}`)
      .expect(401);
    expect(response.body.message).toBe('Invalid or expired token');
  });

  it('any logged-in user can access routes without @Roles', async () => {
    const cookie = await cookieFor('mechanic@oficina.com');
    await request(app.getHttpServer())
      .get('/test/any-user')
      .set('Cookie', cookie)
      .expect(200);
  });

  it('@Roles blocks users without the required role with 403', async () => {
    const mechanic = await cookieFor('mechanic@oficina.com');
    const admin = await cookieFor('admin@oficina.com');

    const denied = await request(app.getHttpServer())
      .get('/test/admin-only')
      .set('Cookie', mechanic)
      .expect(403);
    expect(denied.body).toEqual({
      statusCode: 403,
      message: 'Insufficient permissions',
    });
    await request(app.getHttpServer())
      .get('/test/admin-only')
      .set('Cookie', admin)
      .expect(200);
  });

  it('logout clears the cookie', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/logout')
      .expect(200);
    expect(String(response.headers['set-cookie'])).toMatch(
      /access_token=;.*Expires=Thu, 01 Jan 1970/,
    );
  });
});

describe('password', () => {
  it('hashes with a random salt and verifies', async () => {
    const [first, second] = [
      await hashPassword('secret'),
      await hashPassword('secret'),
    ];
    expect(first).not.toBe(second);
    expect(await verifyPassword('secret', first)).toBe(true);
    expect(await verifyPassword('wrong', first)).toBe(false);
  });

  it('rejects a malformed hash', async () => {
    expect(await verifyPassword('anything', 'no-separator')).toBe(false);
  });
});
