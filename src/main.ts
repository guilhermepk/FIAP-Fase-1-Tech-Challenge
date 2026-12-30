import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { ACCESS_TOKEN_COOKIE } from './auth/jwt-auth.guard.js';
import { AllExceptionsFilter } from './_common/all-exceptions.filter.js';

if (existsSync('.env')) process.loadEnvFile();

const app = await NestFactory.create(AppModule);
app.useGlobalFilters(new AllExceptionsFilter());

const swaggerConfig = new DocumentBuilder()
  .setTitle('Oficina')
  .setDescription(
    'Log in with POST /auth/login: the JWT is stored in an HttpOnly cookie.',
  )
  .setVersion('0.0.1')
  .addCookieAuth(ACCESS_TOKEN_COOKIE)
  .build();
SwaggerModule.setup('swagger', app, () =>
  SwaggerModule.createDocument(app, swaggerConfig),
);

await app.listen(process.env.PORT ?? 3000);
