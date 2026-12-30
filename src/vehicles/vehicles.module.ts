import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersModule } from '../customers/customers.module.js';
import { VehiclesService } from './application/vehicles.service.js';
import { VEHICLE_REPOSITORY } from './domain/vehicle.repository.js';
import { TypeOrmVehicleRepository } from './infrastructure/typeorm-vehicle.repository.js';
import { Vehicle as OrmVehicle } from './infrastructure/vehicles.entity.js';
import { VehiclesController } from './presentation/vehicles.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([OrmVehicle]), CustomersModule],
  controllers: [VehiclesController],
  providers: [
    VehiclesService,
    { provide: VEHICLE_REPOSITORY, useClass: TypeOrmVehicleRepository },
  ],
  exports: [VehiclesService],
})
export class VehiclesModule {}
