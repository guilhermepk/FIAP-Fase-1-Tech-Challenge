import { LicensePlate } from '../domain/license-plate.vo.js';
import { Vehicle as DomainVehicle } from '../domain/vehicle.entity.js';
import { Vehicle as OrmVehicle } from './vehicles.entity.js';

export const VehicleMapper = {
  toDomain(entity: OrmVehicle): DomainVehicle {
    return DomainVehicle.reconstitute({
      id: entity.id,
      plate: LicensePlate.create(entity.plate),
      brand: entity.brand,
      model: entity.model,
      year: entity.year,
      customerId: entity.customerId,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  },

  toPersistence(vehicle: DomainVehicle): OrmVehicle {
    const entity = new OrmVehicle();
    entity.id = vehicle.id;
    entity.plate = vehicle.plate.value;
    entity.brand = vehicle.brand;
    entity.model = vehicle.model;
    entity.year = vehicle.year;
    entity.customerId = vehicle.customerId;
    entity.createdAt = vehicle.createdAt;
    entity.updatedAt = vehicle.updatedAt;
    return entity;
  },
};
