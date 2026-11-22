import { UsersService } from 'src/modules/users/application/services/users.service';
import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import { InvalidAuthTokenError } from 'src/modules/auth/domain/errors/invalid-auth-token.error';
import type { AuthTokenRepositoryPort } from '../../ports/auth-token.repository.port';
import type { PasswordHasherPort } from '../../ports/password-hasher.port';
import type { RefreshSessionRepositoryPort } from '../../ports/refresh-session.repository.port';
import type { TokenGeneratorPort } from '../../ports/token-generator.port';

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export class ResetPasswordUseCase {
  constructor(
    private readonly usersService: UsersService,
    private readonly authTokens: AuthTokenRepositoryPort,
    private readonly tokenGenerator: TokenGeneratorPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly sessions: RefreshSessionRepositoryPort,
  ) {}

  async execute(input: ResetPasswordInput): Promise<void> {
    const now = new Date();
    const tokenHash = this.tokenGenerator.hash(input.token);
    const record = await this.authTokens.findValidByHash(
      tokenHash,
      AuthTokenPurpose.PASSWORD_RESET,
      now,
    );

    if (!record) {
      throw new InvalidAuthTokenError();
    }

    const marked = await this.authTokens.markUsed(record.id, now);

    if (!marked) {
      throw new InvalidAuthTokenError();
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    // Revoke before password update so a failed revoke cannot leave old
    // sessions valid under the new password.
    await this.sessions.revokeAllByUserId(record.userId, now);
    await this.usersService.setPasswordHash(record.userId, passwordHash);
  }
}
