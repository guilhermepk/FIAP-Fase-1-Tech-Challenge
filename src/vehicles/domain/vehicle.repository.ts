import type { Vehicle } from './vehicle.entity.js';

export const VEHICLE_REPOSITORY = Symbol('VEHICLE_REPOSITORY');

export interface VehicleRepository {
  save(vehicle: Vehicle): Promise<Vehicle>;
  findAll(customerId?: string): Promise<Vehicle[]>;
  findById(id: string): Promise<Vehicle | null>;
  findByPlate(plate: string): Promise<Vehicle | null>;
  delete(id: string): Promise<boolean>;
}
