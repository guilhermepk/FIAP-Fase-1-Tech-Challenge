import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import type { Vehicle as DomainVehicle } from '../domain/vehicle.entity.js';
import type { VehicleRepository } from '../domain/vehicle.repository.js';
import { VehicleMapper } from './vehicle.mapper.js';
import { Vehicle as OrmVehicle } from './vehicles.entity.js';

@Injectable()
export class TypeOrmVehicleRepository implements VehicleRepository {
  constructor(
    @InjectRepository(OrmVehicle)
    private readonly repo: Repository<OrmVehicle>,
  ) {}

  async save(vehicle: DomainVehicle): Promise<DomainVehicle> {
    const saved = await this.repo.save(VehicleMapper.toPersistence(vehicle));
    return VehicleMapper.toDomain(saved);
  }

  async findAll(customerId?: string): Promise<DomainVehicle[]> {
    const entities = await this.repo.find({
      where: customerId ? { customerId } : undefined,
      order: { createdAt: 'DESC' },
    });
    return entities.map((entity) => VehicleMapper.toDomain(entity));
  }

  async findById(id: string): Promise<DomainVehicle | null> {
    const entity = await this.repo.findOneBy({ id });
    return entity ? VehicleMapper.toDomain(entity) : null;
  }

  async findByPlate(plate: string): Promise<DomainVehicle | null> {
    const entity = await this.repo.findOneBy({ plate });
    return entity ? VehicleMapper.toDomain(entity) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
