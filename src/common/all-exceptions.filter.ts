import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import { DomainValidationError } from './domain-validation.error.js';

const PG_UNIQUE_VIOLATION = '23505';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const { statusCode, message } = toErrorResponse(error);
    if (statusCode >= 500) this.logger.error(error);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message });
  }
}

function toErrorResponse(error: unknown): {
  statusCode: number;
  message: unknown;
} {
  if (error instanceof HttpException) {
    const body = error.getResponse();
    const message =
      typeof body === 'string' ? body : (body as { message?: unknown }).message;
    return { statusCode: error.getStatus(), message: message ?? error.message };
  }
  if (error instanceof DomainValidationError) {
    return { statusCode: 400, message: error.message };
  }
  if (
    error instanceof QueryFailedError &&
    error.driverError?.code === PG_UNIQUE_VIOLATION
  ) {
    return { statusCode: 409, message: 'Record already exists' };
  }
  if (error instanceof EntityNotFoundError) {
    return { statusCode: 404, message: 'Record not found' };
  }
  return { statusCode: 500, message: 'Internal server error' };
}
