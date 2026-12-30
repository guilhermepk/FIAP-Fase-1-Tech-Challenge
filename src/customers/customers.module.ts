import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersService } from './application/customers.service.js';
import { CUSTOMER_REPOSITORY } from './domain/customer.repository.js';
import { Customer as OrmCustomer } from './infrastructure/customer.entity.js';
import { TypeOrmCustomerRepository } from './infrastructure/typeorm-customer.repository.js';
import { CustomersController } from './presentation/customers.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([OrmCustomer])],
  controllers: [CustomersController],
  providers: [
    CustomersService,
    { provide: CUSTOMER_REPOSITORY, useClass: TypeOrmCustomerRepository },
  ],
  exports: [CustomersService],
})
export class CustomersModule {}
