import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import {
  type CreateCustomerProps,
  Customer,
  type UpdateCustomerProps,
} from '../domain/customer.entity.js';
import {
  CUSTOMER_REPOSITORY,
  type CustomerRepository,
} from '../domain/customer.repository.js';
import { Document } from '../domain/document.vo.js';

const PG_FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class CustomersService {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customers: CustomerRepository,
  ) {}

  async create(input: CreateCustomerProps): Promise<Customer> {
    const customer = Customer.create(input);
    const existing = await this.customers.findByDocument(
      customer.document.value,
    );
    if (existing) {
      throw new ConflictException('Customer with this document already exists');
    }
    return this.customers.save(customer);
  }

  async findAll(): Promise<Customer[]> {
    return this.customers.findAll();
  }

  async findById(id: string): Promise<Customer> {
    const customer = await this.customers.findById(id);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }

  async findByDocument(rawDocument: string): Promise<Customer> {
    const document = Document.create(rawDocument);
    const customer = await this.customers.findByDocument(document.value);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }

  async update(id: string, input: UpdateCustomerProps): Promise<Customer> {
    const customer = await this.findById(id);
    const previousDocument = customer.document.value;
    customer.update(input);

    if (customer.document.value !== previousDocument) {
      const existing = await this.customers.findByDocument(
        customer.document.value,
      );
      if (existing && existing.id !== customer.id) {
        throw new ConflictException(
          'Customer with this document already exists',
        );
      }
    }

    return this.customers.save(customer);
  }

  async remove(id: string): Promise<void> {
    try {
      const deleted = await this.customers.delete(id);
      if (!deleted) {
        throw new NotFoundException('Customer not found');
      }
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === PG_FOREIGN_KEY_VIOLATION
      ) {
        throw new ConflictException(
          'Cannot delete customer with associated vehicles',
        );
      }
      throw error;
    }
  }
}
