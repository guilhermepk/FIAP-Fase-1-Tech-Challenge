import {
  type ArgumentsHost,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import { AllExceptionsFilter } from './all-exceptions.filter.js';
import { DomainValidationError } from './domain-validation.error.js';

function respond(error: unknown) {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  const host = {
    switchToHttp: () => ({ getResponse: () => res }),
  } as unknown as ArgumentsHost;
  new AllExceptionsFilter().catch(error, host);
  return {
    status: res.status.mock.calls[0][0],
    body: res.json.mock.calls[0][0],
  };
}

const queryFailed = (code: string) =>
  new QueryFailedError(
    'INSERT ...',
    [],
    Object.assign(new Error('db error'), { code }),
  );

describe('AllExceptionsFilter', () => {
  let logError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });

  it('keeps the status and message of an HttpException', () => {
    expect(respond(new NotFoundException('Vehicle not found'))).toEqual({
      status: 404,
      body: { statusCode: 404, message: 'Vehicle not found' },
    });
  });

  it('keeps the list of validation messages', () => {
    const { body } = respond(
      new BadRequestException(['invalid plate', 'invalid year']),
    );
    expect(body.message).toEqual(['invalid plate', 'invalid year']);
  });

  it('maps DomainValidationError to 400', () => {
    expect(respond(new DomainValidationError('Invalid CPF or CNPJ'))).toEqual({
      status: 400,
      body: { statusCode: 400, message: 'Invalid CPF or CNPJ' },
    });
  });

  it('maps a unique constraint violation to 409', () => {
    expect(respond(queryFailed('23505'))).toEqual({
      status: 409,
      body: { statusCode: 409, message: 'Record already exists' },
    });
  });

  it('maps EntityNotFoundError (findOneOrFail) to 404', () => {
    expect(respond(new EntityNotFoundError('User', { email: 'x' }))).toEqual({
      status: 404,
      body: { statusCode: 404, message: 'Record not found' },
    });
  });

  it.each([
    ['another database error', queryFailed('23503')],
    ['an unexpected error', new Error('db password: 123')],
  ])('turns %s into a 500 without leaking details and logs it', (_, error) => {
    expect(respond(error)).toEqual({
      status: 500,
      body: { statusCode: 500, message: 'Internal server error' },
    });
    expect(logError).toHaveBeenCalled();
  });
});
