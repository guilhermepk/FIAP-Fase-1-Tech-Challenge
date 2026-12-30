import { existsSync } from 'node:fs';
import { DataSource, type DataSourceOptions } from 'typeorm';

if (existsSync('.env')) {
  process.loadEnvFile();
}

export const databaseOptions = (): DataSourceOptions => ({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [`${import.meta.dirname}/../**/*.entity.js`],
  migrations: [`${import.meta.dirname}/migrations/*.js`],
  migrationsRun: true,
  migrationsTransactionMode: 'each',
  synchronize: false,
});

export default new DataSource(databaseOptions());
