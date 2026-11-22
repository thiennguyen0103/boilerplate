import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

import {
  ProtectedRoleAssignmentError,
  RoleAssignmentNotAllowedError,
  RoleNotFoundError,
  SelfRoleAssignmentNotAllowedError,
  UserRoleNotFoundError,
} from 'src/modules/authorization/domain/errors/authorization.errors';
import { extractRequestId } from 'src/logging/extract-request-id';
import { logMappedException } from 'src/logging/log-mapped-exception';

type ErrorClass = new (...args: never[]) => Error;

const STATUS_BY_ERROR = new Map<ErrorClass, HttpStatus>([
  [RoleNotFoundError, HttpStatus.NOT_FOUND],
  [UserRoleNotFoundError, HttpStatus.NOT_FOUND],
  [SelfRoleAssignmentNotAllowedError, HttpStatus.FORBIDDEN],
  [ProtectedRoleAssignmentError, HttpStatus.FORBIDDEN],
  [RoleAssignmentNotAllowedError, HttpStatus.FORBIDDEN],
]);

@Catch(...STATUS_BY_ERROR.keys())
export class AuthorizationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AuthorizationExceptionFilter.name);

  catch(error: Error, host: ArgumentsHost): void {
    const statusCode =
      STATUS_BY_ERROR.get(error.constructor as ErrorClass) ??
      HttpStatus.INTERNAL_SERVER_ERROR;

    const request = host.switchToHttp().getRequest<Request & { id?: string }>();

    logMappedException(
      this.logger,
      error,
      statusCode,
      extractRequestId(request),
    );

    host.switchToHttp().getResponse<Response>().status(statusCode).json({
      statusCode,
      message: error.message,
      error: error.name,
    });
  }
}
