import { DomainValidationError } from '../../common/domain-validation.error.js';

export type PlateFormat = 'OLD' | 'MERCOSUL';

const OLD_PLATE_PATTERN = /^[A-Z]{3}\d{4}$/;
const MERCOSUL_PLATE_PATTERN = /^[A-Z]{3}\d[A-Z]\d{2}$/;

export class LicensePlate {
  private constructor(
    readonly value: string,
    readonly format: PlateFormat,
  ) {}

  static create(raw: string): LicensePlate {
    if (typeof raw !== 'string') {
      throw new DomainValidationError('License plate must be a string');
    }
    const normalized = raw.replace(/[\s-]/g, '').toUpperCase();
    if (OLD_PLATE_PATTERN.test(normalized)) {
      return new LicensePlate(normalized, 'OLD');
    }
    if (MERCOSUL_PLATE_PATTERN.test(normalized)) {
      return new LicensePlate(normalized, 'MERCOSUL');
    }
    throw new DomainValidationError(
      'Invalid license plate (expected AAA0000 or Mercosul AAA0A00)',
    );
  }

  equals(other: LicensePlate): boolean {
    return this.value === other.value;
  }
}
