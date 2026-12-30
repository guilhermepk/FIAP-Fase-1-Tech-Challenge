import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { databaseOptions } from './database/data-source.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: databaseOptions }),
    AuthModule,
    CustomersModule,
    VehiclesModule,
  ],
})
export class AppModule {}
