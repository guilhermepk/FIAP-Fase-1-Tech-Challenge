import { DomainValidationError } from '../../common/domain-validation.error.js';
import { LicensePlate } from './license-plate.vo.js';

describe('LicensePlate Value Object', () => {
  it('accepts old Brazilian plate with or without hyphen', () => {
    const withHyphen = LicensePlate.create('abc-1234');
    const plain = LicensePlate.create('ABC1234');

    expect(withHyphen.value).toBe('ABC1234');
    expect(withHyphen.format).toBe('OLD');
    expect(withHyphen.equals(plain)).toBe(true);
  });

  it('accepts Mercosul plate and normalizes to uppercase', () => {
    const plate = LicensePlate.create('bra2e19');

    expect(plate.value).toBe('BRA2E19');
    expect(plate.format).toBe('MERCOSUL');
  });

  it.each([
    ['empty string', ''],
    ['too short', 'ABC123'],
    ['too long', 'ABC12345'],
    ['numbers in prefix', '1BC1234'],
    ['invalid Mercosul letter position', 'ABC12D4'],
    ['special characters', 'ABC@123'],
  ])('rejects %s', (_, value) => {
    expect(() => LicensePlate.create(value)).toThrow(DomainValidationError);
  });

  it('rejects non-string input', () => {
    expect(() => LicensePlate.create(undefined as unknown as string)).toThrow(
      DomainValidationError,
    );
  });
});
