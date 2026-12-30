import { randomUUID } from 'node:crypto';
import { DomainValidationError } from '../../common/domain-validation.error.js';
import { LicensePlate } from './license-plate.vo.js';

const MIN_VEHICLE_YEAR = 1900;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface VehicleProps {
  id: string;
  plate: LicensePlate;
  brand: string;
  model: string;
  year: number;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateVehicleProps {
  plate: string;
  brand: string;
  model: string;
  year: number;
  customerId: string;
}

export interface UpdateVehicleProps {
  plate?: string;
  brand?: string;
  model?: string;
  year?: number;
  customerId?: string;
}

function validateNonEmptyText(raw: string, fieldName: string): string {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    throw new DomainValidationError(`Vehicle ${fieldName} is required`);
  }
  return raw.trim();
}

function validateYear(year: number): number {
  const maxYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < MIN_VEHICLE_YEAR || year > maxYear) {
    throw new DomainValidationError(
      `Vehicle year must be an integer between ${MIN_VEHICLE_YEAR} and ${maxYear}`,
    );
  }
  return year;
}

function validateCustomerId(customerId: string): string {
  if (typeof customerId !== 'string' || !UUID_PATTERN.test(customerId.trim())) {
    throw new DomainValidationError('Valid customerId (UUID) is required');
  }
  return customerId.trim();
}

export class Vehicle {
  private _plate: LicensePlate;
  private _brand: string;
  private _model: string;
  private _year: number;
  private _customerId: string;
  private _updatedAt: Date;

  private constructor(
    readonly id: string,
    plate: LicensePlate,
    brand: string,
    model: string,
    year: number,
    customerId: string,
    readonly createdAt: Date,
    updatedAt: Date,
  ) {
    this._plate = plate;
    this._brand = brand;
    this._model = model;
    this._year = year;
    this._customerId = customerId;
    this._updatedAt = updatedAt;
  }

  static create(input: CreateVehicleProps): Vehicle {
    const now = new Date();
    return new Vehicle(
      randomUUID(),
      LicensePlate.create(input.plate),
      validateNonEmptyText(input.brand, 'brand'),
      validateNonEmptyText(input.model, 'model'),
      validateYear(input.year),
      validateCustomerId(input.customerId),
      now,
      now,
    );
  }

  static reconstitute(props: VehicleProps): Vehicle {
    return new Vehicle(
      props.id,
      props.plate,
      props.brand,
      props.model,
      props.year,
      props.customerId,
      props.createdAt,
      props.updatedAt,
    );
  }

  get plate(): LicensePlate {
    return this._plate;
  }

  get brand(): string {
    return this._brand;
  }

  get model(): string {
    return this._model;
  }

  get year(): number {
    return this._year;
  }

  get customerId(): string {
    return this._customerId;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  update(input: UpdateVehicleProps): void {
    const nextPlate =
      input.plate !== undefined
        ? LicensePlate.create(input.plate)
        : this._plate;
    const nextBrand =
      input.brand !== undefined
        ? validateNonEmptyText(input.brand, 'brand')
        : this._brand;
    const nextModel =
      input.model !== undefined
        ? validateNonEmptyText(input.model, 'model')
        : this._model;
    const nextYear =
      input.year !== undefined ? validateYear(input.year) : this._year;
    const nextCustomerId =
      input.customerId !== undefined
        ? validateCustomerId(input.customerId)
        : this._customerId;

    this._plate = nextPlate;
    this._brand = nextBrand;
    this._model = nextModel;
    this._year = nextYear;
    this._customerId = nextCustomerId;
    this._updatedAt = new Date();
  }
}
