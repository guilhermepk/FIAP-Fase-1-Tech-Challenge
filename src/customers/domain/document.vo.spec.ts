import { DomainValidationError } from '../../common/domain-validation.error.js';
import { Document } from './document.vo.js';

describe('Document Value Object', () => {
  it('accepts a valid CPF with or without mask and normalizes to digits', () => {
    const raw = Document.create('52998224725');
    const masked = Document.create('529.982.247-25');

    expect(raw.value).toBe('52998224725');
    expect(raw.type).toBe('CPF');
    expect(masked.value).toBe('52998224725');
    expect(raw.equals(masked)).toBe(true);
  });

  it('accepts a valid CNPJ with or without mask and normalizes to digits', () => {
    const raw = Document.create('11222333000181');
    const masked = Document.create('11.222.333/0001-81');

    expect(raw.value).toBe('11222333000181');
    expect(raw.type).toBe('CNPJ');
    expect(masked.value).toBe('11222333000181');
    expect(raw.equals(masked)).toBe(true);
  });

  it.each([
    ['empty string', ''],
    ['short number', '123456'],
    ['repeated CPF digits', '11111111111'],
    ['invalid CPF check digit', '52998224726'],
    ['repeated CNPJ digits', '00000000000000'],
    ['invalid CNPJ check digit', '11222333000182'],
    ['invalid length', '123456789012'],
  ])('rejects %s', (_, value) => {
    expect(() => Document.create(value)).toThrow(DomainValidationError);
  });

  it('rejects non-string input', () => {
    expect(() => Document.create(null as unknown as string)).toThrow(
      DomainValidationError,
    );
  });
});
