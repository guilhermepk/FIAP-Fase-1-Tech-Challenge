import { DomainValidationError } from '../../common/domain-validation.error.js';
import { Vehicle } from './vehicle.entity.js';

const CUSTOMER_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('Vehicle Domain Entity', () => {
  it('creates a valid vehicle with normalized plate and trimmed text', () => {
    const vehicle = Vehicle.create({
      plate: 'abc-1234',
      brand: ' Toyota ',
      model: ' Corolla ',
      year: 2023,
      customerId: CUSTOMER_ID,
    });

    expect(vehicle.id).toBeTruthy();
    expect(vehicle.plate.value).toBe('ABC1234');
    expect(vehicle.plate.format).toBe('OLD');
    expect(vehicle.brand).toBe('Toyota');
    expect(vehicle.model).toBe('Corolla');
    expect(vehicle.year).toBe(2023);
    expect(vehicle.customerId).toBe(CUSTOMER_ID);
  });

  it('updates fields and validates invariants atomically', () => {
    const vehicle = Vehicle.create({
      plate: 'ABC1234',
      brand: 'Toyota',
      model: 'Corolla',
      year: 2023,
      customerId: CUSTOMER_ID,
    });

    vehicle.update({
      plate: 'bra2e19',
      brand: 'Honda',
      model: 'Civic',
      year: 2024,
    });

    expect(vehicle.plate.value).toBe('BRA2E19');
    expect(vehicle.plate.format).toBe('MERCOSUL');
    expect(vehicle.brand).toBe('Honda');
    expect(vehicle.model).toBe('Civic');
    expect(vehicle.year).toBe(2024);

    expect(() => vehicle.update({ brand: 'Ford', year: 1800 })).toThrow(
      DomainValidationError,
    );
    expect(vehicle.brand).toBe('Honda');
  });

  it.each([
    [
      'invalid plate',
      {
        plate: 'INVALID',
        brand: 'Fiat',
        model: 'Argo',
        year: 2022,
        customerId: CUSTOMER_ID,
      },
    ],
    [
      'blank brand',
      {
        plate: 'ABC1D23',
        brand: ' ',
        model: 'Argo',
        year: 2022,
        customerId: CUSTOMER_ID,
      },
    ],
    [
      'blank model',
      {
        plate: 'ABC1D23',
        brand: 'Fiat',
        model: '',
        year: 2022,
        customerId: CUSTOMER_ID,
      },
    ],
    [
      'year below minimum',
      {
        plate: 'ABC1D23',
        brand: 'Fiat',
        model: 'Argo',
        year: 1899,
        customerId: CUSTOMER_ID,
      },
    ],
    [
      'non-integer year',
      {
        plate: 'ABC1D23',
        brand: 'Fiat',
        model: 'Argo',
        year: 2022.5,
        customerId: CUSTOMER_ID,
      },
    ],
    [
      'invalid customerId',
      {
        plate: 'ABC1D23',
        brand: 'Fiat',
        model: 'Argo',
        year: 2022,
        customerId: 'not-a-uuid',
      },
    ],
  ])('rejects %s', (_, input) => {
    expect(() => Vehicle.create(input)).toThrow(DomainValidationError);
  });
});
