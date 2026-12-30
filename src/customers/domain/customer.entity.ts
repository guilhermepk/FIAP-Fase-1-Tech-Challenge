import { randomUUID } from 'node:crypto';
import { DomainValidationError } from '../../common/domain-validation.error.js';
import { Document } from './document.vo.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CustomerProps {
  id: string;
  name: string;
  document: Document;
  phone: string;
  email: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCustomerProps {
  name: string;
  document: string;
  phone: string;
  email?: string | null;
}

export interface UpdateCustomerProps {
  name?: string;
  document?: string;
  phone?: string;
  email?: string | null;
}

function validateName(raw: string): string {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    throw new DomainValidationError('Customer name is required');
  }
  return raw.trim();
}

function validatePhone(raw: string): string {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    throw new DomainValidationError('Customer phone is required');
  }
  const normalized = raw.trim();
  if (normalized.length > 20) {
    throw new DomainValidationError(
      'Customer phone must be at most 20 characters',
    );
  }
  return normalized;
}

function validateEmail(raw?: string | null): string | null {
  if (raw === undefined || raw === null || raw.trim().length === 0) {
    return null;
  }
  const normalized = raw.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new DomainValidationError('Invalid customer email');
  }
  return normalized;
}

export class Customer {
  private _name: string;
  private _document: Document;
  private _phone: string;
  private _email: string | null;
  private _updatedAt: Date;

  private constructor(
    readonly id: string,
    name: string,
    document: Document,
    phone: string,
    email: string | null,
    readonly createdAt: Date,
    updatedAt: Date,
  ) {
    this._name = name;
    this._document = document;
    this._phone = phone;
    this._email = email;
    this._updatedAt = updatedAt;
  }

  static create(input: CreateCustomerProps): Customer {
    const now = new Date();
    return new Customer(
      randomUUID(),
      validateName(input.name),
      Document.create(input.document),
      validatePhone(input.phone),
      validateEmail(input.email),
      now,
      now,
    );
  }

  static reconstitute(props: CustomerProps): Customer {
    return new Customer(
      props.id,
      props.name,
      props.document,
      props.phone,
      props.email,
      props.createdAt,
      props.updatedAt,
    );
  }

  get name(): string {
    return this._name;
  }

  get document(): Document {
    return this._document;
  }

  get phone(): string {
    return this._phone;
  }

  get email(): string | null {
    return this._email;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  update(input: UpdateCustomerProps): void {
    const nextName =
      input.name !== undefined ? validateName(input.name) : this._name;
    const nextDocument =
      input.document !== undefined
        ? Document.create(input.document)
        : this._document;
    const nextPhone =
      input.phone !== undefined ? validatePhone(input.phone) : this._phone;
    const nextEmail =
      input.email !== undefined ? validateEmail(input.email) : this._email;

    this._name = nextName;
    this._document = nextDocument;
    this._phone = nextPhone;
    this._email = nextEmail;
    this._updatedAt = new Date();
  }
}
