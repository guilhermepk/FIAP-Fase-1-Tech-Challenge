import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import type { Customer as DomainCustomer } from '../domain/customer.entity.js';
import type { CustomerRepository } from '../domain/customer.repository.js';
import { Customer as OrmCustomer } from './customer.entity.js';
import { CustomerMapper } from './customer.mapper.js';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
  constructor(
    @InjectRepository(OrmCustomer)
    private readonly repo: Repository<OrmCustomer>,
  ) {}

  async save(customer: DomainCustomer): Promise<DomainCustomer> {
    const saved = await this.repo.save(CustomerMapper.toPersistence(customer));
    return CustomerMapper.toDomain(saved);
  }

  async findAll(): Promise<DomainCustomer[]> {
    const entities = await this.repo.find({ order: { createdAt: 'DESC' } });
    return entities.map((entity) => CustomerMapper.toDomain(entity));
  }

  async findById(id: string): Promise<DomainCustomer | null> {
    const entity = await this.repo.findOneBy({ id });
    return entity ? CustomerMapper.toDomain(entity) : null;
  }

  async findByDocument(document: string): Promise<DomainCustomer | null> {
    const entity = await this.repo.findOneBy({ document });
    return entity ? CustomerMapper.toDomain(entity) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
