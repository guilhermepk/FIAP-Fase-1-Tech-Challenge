import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CustomersService } from '../../customers/application/customers.service.js';
import { LicensePlate } from '../domain/license-plate.vo.js';
import {
  type CreateVehicleProps,
  type UpdateVehicleProps,
  Vehicle,
} from '../domain/vehicle.entity.js';
import {
  VEHICLE_REPOSITORY,
  type VehicleRepository,
} from '../domain/vehicle.repository.js';

@Injectable()
export class VehiclesService {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicles: VehicleRepository,
    private readonly customers: CustomersService,
  ) {}

  async create(input: CreateVehicleProps): Promise<Vehicle> {
    const vehicle = Vehicle.create(input);
    await this.customers.findById(vehicle.customerId);

    const existing = await this.vehicles.findByPlate(vehicle.plate.value);
    if (existing) {
      throw new ConflictException('Vehicle with this plate already exists');
    }

    return this.vehicles.save(vehicle);
  }

  async findAll(customerId?: string): Promise<Vehicle[]> {
    return this.vehicles.findAll(customerId);
  }

  async findById(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicles.findById(id);
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    return vehicle;
  }

  async findByPlate(rawPlate: string): Promise<Vehicle> {
    const plate = LicensePlate.create(rawPlate);
    const vehicle = await this.vehicles.findByPlate(plate.value);
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    return vehicle;
  }

  async update(id: string, input: UpdateVehicleProps): Promise<Vehicle> {
    const vehicle = await this.findById(id);
    const previousPlate = vehicle.plate.value;
    const previousCustomerId = vehicle.customerId;

    vehicle.update(input);

    if (vehicle.customerId !== previousCustomerId) {
      await this.customers.findById(vehicle.customerId);
    }

    if (vehicle.plate.value !== previousPlate) {
      const existing = await this.vehicles.findByPlate(vehicle.plate.value);
      if (existing && existing.id !== vehicle.id) {
        throw new ConflictException('Vehicle with this plate already exists');
      }
    }

    return this.vehicles.save(vehicle);
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.vehicles.delete(id);
    if (!deleted) {
      throw new NotFoundException('Vehicle not found');
    }
  }
}
