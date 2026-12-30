import { DomainValidationError } from '../../common/domain-validation.error.js';

export type DocumentType = 'CPF' | 'CNPJ';

const REPEATED_DIGITS = /^(\d)\1+$/;

function isValidCpf(digits: string): boolean {
  if (digits.length !== 11 || REPEATED_DIGITS.test(digits)) return false;

  const numbers = Array.from(digits, Number);
  for (const length of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += numbers[i] * (length + 1 - i);
    }
    const expected = ((sum * 10) % 11) % 10;
    if (numbers[length] !== expected) return false;
  }
  return true;
}

function isValidCnpj(digits: string): boolean {
  if (digits.length !== 14 || REPEATED_DIGITS.test(digits)) return false;

  const numbers = Array.from(digits, Number);
  const weightSets = [
    [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
  ];

  for (let check = 0; check < 2; check++) {
    const weights = weightSets[check];
    const sum = weights.reduce(
      (acc, weight, i) => acc + numbers[i] * weight,
      0,
    );
    const remainder = sum % 11;
    const expected = remainder < 2 ? 0 : 11 - remainder;
    if (numbers[12 + check] !== expected) return false;
  }
  return true;
}

export class Document {
  private constructor(
    readonly value: string,
    readonly type: DocumentType,
  ) {}

  static create(raw: string): Document {
    if (typeof raw !== 'string') {
      throw new DomainValidationError('Document must be a string');
    }
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 11 && isValidCpf(digits)) {
      return new Document(digits, 'CPF');
    }
    if (digits.length === 14 && isValidCnpj(digits)) {
      return new Document(digits, 'CNPJ');
    }
    throw new DomainValidationError('Invalid CPF or CNPJ');
  }

  equals(other: Document): boolean {
    return this.value === other.value;
  }
}
