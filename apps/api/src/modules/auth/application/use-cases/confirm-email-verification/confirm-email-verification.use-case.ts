import { UsersService } from 'src/modules/users/application/services/users.service';
import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import { InvalidAuthTokenError } from 'src/modules/auth/domain/errors/invalid-auth-token.error';
import type { AuthTokenRepositoryPort } from '../../ports/auth-token.repository.port';
import type { TokenGeneratorPort } from '../../ports/token-generator.port';

export interface ConfirmEmailVerificationInput {
  token: string;
}

export class ConfirmEmailVerificationUseCase {
  constructor(
    private readonly usersService: UsersService,
    private readonly authTokens: AuthTokenRepositoryPort,
    private readonly tokenGenerator: TokenGeneratorPort,
  ) {}

  async execute(input: ConfirmEmailVerificationInput): Promise<void> {
    const now = new Date();
    const tokenHash = this.tokenGenerator.hash(input.token);
    const record = await this.authTokens.findValidByHash(
      tokenHash,
      AuthTokenPurpose.EMAIL_VERIFICATION,
      now,
    );

    if (!record) {
      throw new InvalidAuthTokenError();
    }

    // Verify first so a failed markUsed cannot burn the token without verifying.
    await this.usersService.markEmailVerified(record.userId);

    const marked = await this.authTokens.markUsed(record.id, now);

    if (!marked) {
      throw new InvalidAuthTokenError();
    }
  }
}
