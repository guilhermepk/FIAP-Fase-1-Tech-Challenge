import { Customer as DomainCustomer } from '../domain/customer.entity.js';
import { Document } from '../domain/document.vo.js';
import { Customer as OrmCustomer } from './customer.entity.js';

export const CustomerMapper = {
  toDomain(entity: OrmCustomer): DomainCustomer {
    return DomainCustomer.reconstitute({
      id: entity.id,
      name: entity.name,
      document: Document.create(entity.document),
      phone: entity.phone,
      email: entity.email,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  },

  toPersistence(customer: DomainCustomer): OrmCustomer {
    const entity = new OrmCustomer();
    entity.id = customer.id;
    entity.name = customer.name;
    entity.document = customer.document.value;
    entity.phone = customer.phone;
    entity.email = customer.email;
    entity.createdAt = customer.createdAt;
    entity.updatedAt = customer.updatedAt;
    return entity;
  },
};
