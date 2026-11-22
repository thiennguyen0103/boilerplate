import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CookieOptions, Request, Response } from 'express';

import { AuthResult } from 'src/modules/auth/application/contracts/auth-result';
import { AuthService } from 'src/modules/auth/application/services/auth.service';
import { ErrorResponseDto } from 'src/shared/http/dto/error-response.dto';
import { SuccessResponseDto } from 'src/shared/http/dto/success-response.dto';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { AuthTokenResponseDto } from './dto/auth-token-response.dto';
import { AuthUserDto } from './dto/auth-user.dto';
import { EmailDto } from './dto/email.dto';
import { GoogleLoginDto } from './dto/google-login.dto';
import { LoginDto } from './dto/login.dto';
import { DataMeResponseDto, MeDto } from './dto/me-response.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import {
  DataRevokedCountResponseDto,
  DataSessionsResponseDto,
  SessionResponseDto,
} from './dto/session-response.dto';
import { TokenDto } from './dto/token.dto';
import { AuthenticatedUser } from './guards/access-token.guard';

const CREDENTIALS_THROTTLE = { default: { limit: 10, ttl: 60_000 } };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly refreshCookieName: string;
  private readonly refreshCookiePath: string;
  private readonly refreshCookieMaxAgeMs: number;
  private readonly refreshCookieSecure: boolean;
  private readonly refreshCookieSameSite: CookieOptions['sameSite'];
  private readonly refreshCookieDomain: string | undefined;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.refreshCookieName = this.configService.getOrThrow<string>(
      'auth.cookies.refreshTokenName',
    );

    const apiPrefix = this.configService
      .getOrThrow<string>('app.prefix')
      .replace(/^\/+|\/+$/g, '');
    this.refreshCookiePath = `/${apiPrefix}/auth`;

    this.refreshCookieMaxAgeMs =
      this.configService.getOrThrow<number>('auth.refreshTokenTtlDays') *
      24 *
      60 *
      60 *
      1000;

    this.refreshCookieSecure = this.configService.getOrThrow<boolean>(
      'auth.cookies.secure',
    );
    this.refreshCookieSameSite = this.configService.getOrThrow<
      CookieOptions['sameSite']
    >('auth.cookies.sameSite');

    const domain = this.configService.get<string | undefined>(
      'auth.cookies.domain',
    );
    this.refreshCookieDomain =
      typeof domain === 'string' && domain.length > 0 ? domain : undefined;
  }

  private getRefreshCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.refreshCookieSecure,
      sameSite: this.refreshCookieSameSite,
      path: this.refreshCookiePath,
      maxAge: this.refreshCookieMaxAgeMs,
      ...(this.refreshCookieDomain ? { domain: this.refreshCookieDomain } : {}),
    };
  }

  private setRefreshCookie(response: Response, refreshToken: string): void {
    response.cookie(
      this.refreshCookieName,
      refreshToken,
      this.getRefreshCookieOptions(),
    );
  }

  private clearRefreshCookie(response: Response): void {
    const { maxAge: _maxAge, ...options } = this.getRefreshCookieOptions();

    response.clearCookie(this.refreshCookieName, options);
  }

  private getRequestMetadata(request: Request) {
    return {
      userAgent: request.headers['user-agent'] ?? null,
      ipAddress: request.ip ?? null,
    };
  }

  private getRefreshToken(request: Request): string {
    const token = request.cookies?.[this.refreshCookieName];

    if (typeof token !== 'string' || !token) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    return token;
  }

  private toAuthResponse(
    result: AuthResult,
    response: Response,
  ): AuthTokenResponseDto {
    this.setRefreshCookie(response, result.refreshToken);

    return {
      user: AuthUserDto.fromAuthUser(result.user),
      accessToken: result.accessToken,
      tokenType: 'Bearer',
      expiresIn: result.expiresIn,
    };
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register with email and password',
    description:
      'Public. Sets the refresh_token HttpOnly cookie; returns the access token in the body.',
  })
  @ApiCreatedResponse({ type: AuthTokenResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 409, type: ErrorResponseDto })
  async register(
    @Body() dto: RegisterDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthTokenResponseDto> {
    const result = await this.authService.register({
      ...dto,
      ...this.getRequestMetadata(request),
    });

    return this.toAuthResponse(result, response);
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with email and password',
    description:
      'Public. Sets the refresh_token HttpOnly cookie; returns the access token in the body.',
  })
  @ApiOkResponse({ type: AuthTokenResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthTokenResponseDto> {
    const result = await this.authService.login({
      ...dto,
      ...this.getRequestMetadata(request),
    });

    return this.toAuthResponse(result, response);
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login or register with Google',
    description:
      'Public. Sets the refresh_token HttpOnly cookie; returns the access token in the body.',
  })
  @ApiOkResponse({ type: AuthTokenResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 503, type: ErrorResponseDto })
  async googleLogin(
    @Body() dto: GoogleLoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthTokenResponseDto> {
    const result = await this.authService.googleLogin({
      idToken: dto.idToken,
      ...this.getRequestMetadata(request),
    });

    return this.toAuthResponse(result, response);
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('email/verification/request')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Request an email verification link',
    description:
      'Public. Always returns 204. Sends mail only when the account exists and is unverified.',
  })
  @ApiNoContentResponse()
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  async requestEmailVerification(@Body() dto: EmailDto): Promise<void> {
    await this.authService.requestEmailVerification({ email: dto.email });
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('email/verification/confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Confirm email verification',
    description:
      'Public. Marks the account email as verified when the token is valid.',
  })
  @ApiNoContentResponse()
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  async confirmEmailVerification(@Body() dto: TokenDto): Promise<void> {
    await this.authService.confirmEmailVerification({ token: dto.token });
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('password/forgot')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Request a password reset link',
    description:
      'Public. Always returns 204. Sends mail only when the account has a password.',
  })
  @ApiNoContentResponse()
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  async forgotPassword(@Body() dto: EmailDto): Promise<void> {
    await this.authService.forgotPassword({ email: dto.email });
  }

  @Public()
  @Throttle(CREDENTIALS_THROTTLE)
  @Post('password/reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Reset password with a token',
    description:
      'Public. Sets a new password and revokes all refresh sessions. Does not sign the user in.',
  })
  @ApiNoContentResponse()
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.authService.resetPassword({
      token: dto.token,
      password: dto.password,
    });
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh the access token',
    description:
      'Public. Requires refresh_token HttpOnly cookie; rotates the cookie and returns a new access token.',
  })
  @ApiOkResponse({ type: AuthTokenResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthTokenResponseDto> {
    const refreshToken = this.getRefreshToken(request);

    const result = await this.authService.refresh({
      refreshToken,
      ...this.getRequestMetadata(request),
    });

    return this.toAuthResponse(result, response);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Logout current session',
    description:
      'Public. Revokes the refresh_token cookie session when present and clears the cookie.',
  })
  @ApiNoContentResponse()
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = request.cookies?.[this.refreshCookieName];

    if (typeof token === 'string' && token) {
      await this.authService.logout({
        refreshToken: token,
      });
    }

    this.clearRefreshCookie(response);
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Logout all sessions',
    description: 'Revokes every refresh session for the current user.',
  })
  @ApiNoContentResponse()
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  async logoutAll(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.authService.logoutAll({
      userId: user.id,
    });

    this.clearRefreshCookie(response);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get the current user',
    description: 'Returns profile, roles, and permissions.',
  })
  @ApiOkResponse({ type: DataMeResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async getMe(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<DataMeResponseDto> {
    const currentUser = await this.authService.getMe(user.id);
    const data: MeDto = {
      id: currentUser.id,
      email: currentUser.email,
      name: currentUser.name,
      status: currentUser.status,
      emailVerified: currentUser.emailVerified,
      createdAt: currentUser.createdAt,
      updatedAt: currentUser.updatedAt,
      roles: currentUser.roles,
      permissions: currentUser.permissions,
    };

    return { data };
  }

  @Get('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List active sessions for the current user' })
  @ApiOkResponse({ type: DataSessionsResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  async listSessions(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<DataSessionsResponseDto> {
    const sessions = await this.authService.listSessions({
      userId: user.id,
      currentSessionId: user.sessionId,
    });

    return {
      data: sessions.map(SessionResponseDto.fromSession),
    };
  }

  @Delete('sessions/others')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Revoke all other sessions',
    description: 'Keeps the current session; revokes the rest.',
  })
  @ApiOkResponse({ type: DataRevokedCountResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  async revokeOtherSessions(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<DataRevokedCountResponseDto> {
    const revokedCount = await this.authService.revokeOtherSessions({
      userId: user.id,
      currentSessionId: user.sessionId,
    });

    return {
      data: {
        revokedCount,
      },
    };
  }

  @Delete('sessions/:sessionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a specific session' })
  @ApiNoContentResponse()
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ): Promise<void> {
    await this.authService.revokeSession({
      userId: user.id,
      sessionId,
    });
  }

  @Post('oauth/google/link')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Link a Google account to the current user' })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 409, type: ErrorResponseDto })
  @ApiResponse({ status: 503, type: ErrorResponseDto })
  async linkGoogle(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() dto: GoogleLoginDto,
  ): Promise<SuccessResponseDto> {
    await this.authService.linkGoogle({
      userId: currentUser.id,
      idToken: dto.idToken,
    });

    return { success: true };
  }

  @Delete('oauth/google/link')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Unlink Google from the current user' })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  async unlinkGoogle(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<SuccessResponseDto> {
    await this.authService.unlinkGoogle(currentUser.id);

    return { success: true };
  }
}
