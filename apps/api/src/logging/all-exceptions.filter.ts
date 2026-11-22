import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { extractRequestId } from './extract-request-id';
import { logMappedException } from './log-mapped-exception';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request & { id?: string }>();
    const requestId = extractRequestId(request);

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      logMappedException(this.logger, exception, statusCode, requestId);

      response.status(statusCode).json(
        typeof exceptionResponse === 'string'
          ? {
              statusCode,
              message: exceptionResponse,
              error: exception.name,
            }
          : exceptionResponse,
      );
      return;
    }

    const error =
      exception instanceof Error ? exception : new Error(String(exception));

    logMappedException(
      this.logger,
      error,
      HttpStatus.INTERNAL_SERVER_ERROR,
      requestId,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      error: 'InternalServerError',
    });
  }
}
