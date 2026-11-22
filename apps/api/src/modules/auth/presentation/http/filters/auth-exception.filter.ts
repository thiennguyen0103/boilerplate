import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { GoogleSignInNotConfiguredError } from 'src/modules/auth/application/errors/google-sign-in-not-configured.error';
import { InvalidGoogleTokenError } from 'src/modules/auth/application/errors/invalid-google-token.error';
import { CannotRemoveLastLoginMethodError } from 'src/modules/auth/domain/errors/cannot-remove-last-login-method.error';
import { InvalidAuthTokenError } from 'src/modules/auth/domain/errors/invalid-auth-token.error';
import { InvalidOAuthAccountError } from 'src/modules/auth/domain/errors/invalid-oauth-account.error';
import { InvalidRefreshTokenError } from 'src/modules/auth/domain/errors/invalid-refresh-token.error';
import { OAuthAccountAlreadyLinkedError } from 'src/modules/auth/domain/errors/oauth-account-already-linked.error';
import { OAuthAccountLinkRequiredError } from 'src/modules/auth/domain/errors/oauth-account-link-require.error';
import { OAuthProviderAlreadyConnectedError } from 'src/modules/auth/domain/errors/oauth-provider-already-connected.error';
import { extractRequestId } from 'src/logging/extract-request-id';
import { logMappedException } from 'src/logging/log-mapped-exception';

type ErrorClass = new (...args: never[]) => Error;

const STATUS_BY_ERROR = new Map<ErrorClass, HttpStatus>([
  [InvalidRefreshTokenError, HttpStatus.UNAUTHORIZED],
  [InvalidGoogleTokenError, HttpStatus.UNAUTHORIZED],
  [InvalidOAuthAccountError, HttpStatus.UNAUTHORIZED],
  [InvalidAuthTokenError, HttpStatus.BAD_REQUEST],
  [OAuthAccountLinkRequiredError, HttpStatus.CONFLICT],
  [OAuthAccountAlreadyLinkedError, HttpStatus.CONFLICT],
  [OAuthProviderAlreadyConnectedError, HttpStatus.CONFLICT],
  [CannotRemoveLastLoginMethodError, HttpStatus.CONFLICT],
  [GoogleSignInNotConfiguredError, HttpStatus.SERVICE_UNAVAILABLE],
]);

@Catch(...STATUS_BY_ERROR.keys())
export class AuthExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AuthExceptionFilter.name);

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
