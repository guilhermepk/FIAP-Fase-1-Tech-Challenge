import { DomainValidationError } from '../../common/domain-validation.error.js';
import { Customer } from './customer.entity.js';

describe('Customer Domain Entity', () => {
  it('creates a valid customer with normalized fields', () => {
    const customer = Customer.create({
      name: '  Maria Silva  ',
      document: '529.982.247-25',
      phone: ' (11) 99999-8888 ',
      email: ' MARIA@Email.com ',
    });

    expect(customer.id).toBeTruthy();
    expect(customer.name).toBe('Maria Silva');
    expect(customer.document.value).toBe('52998224725');
    expect(customer.document.type).toBe('CPF');
    expect(customer.phone).toBe('(11) 99999-8888');
    expect(customer.email).toBe('maria@email.com');
  });

  it('allows null or omitted email', () => {
    const customer = Customer.create({
      name: 'João Souza',
      document: '11.222.333/0001-81',
      phone: '11988887777',
    });

    expect(customer.email).toBeNull();
    expect(customer.document.type).toBe('CNPJ');
  });

  it('updates fields while preserving invariants', () => {
    const customer = Customer.create({
      name: 'Maria Silva',
      document: '52998224725',
      phone: '11999998888',
      email: 'maria@email.com',
    });

    customer.update({
      name: 'Maria Oliveira',
      document: '11.222.333/0001-81',
      phone: '11977776666',
      email: null,
    });

    expect(customer.name).toBe('Maria Oliveira');
    expect(customer.document.value).toBe('11222333000181');
    expect(customer.phone).toBe('11977776666');
    expect(customer.email).toBeNull();
  });

  it('does not partially mutate when update validation fails', () => {
    const customer = Customer.create({
      name: 'Maria Silva',
      document: '52998224725',
      phone: '11999998888',
    });

    expect(() =>
      customer.update({ name: 'Novo Nome', email: 'email-invalido' }),
    ).toThrow(DomainValidationError);
    expect(customer.name).toBe('Maria Silva');
  });

  it.each([
    ['blank name', { name: '  ', document: '52998224725', phone: '1199999' }],
    ['blank phone', { name: 'Maria', document: '52998224725', phone: '' }],
    [
      'phone too long',
      {
        name: 'Maria',
        document: '52998224725',
        phone: '123456789012345678901',
      },
    ],
    [
      'invalid email',
      {
        name: 'Maria',
        document: '52998224725',
        phone: '1199999',
        email: 'not-an-email',
      },
    ],
    ['invalid document', { name: 'Maria', document: '123', phone: '1199999' }],
  ])('rejects %s', (_, input) => {
    expect(() => Customer.create(input)).toThrow(DomainValidationError);
  });
});
