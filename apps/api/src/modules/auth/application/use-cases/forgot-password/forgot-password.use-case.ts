import { UsersService } from 'src/modules/users/application/services/users.service';
import { EmailService } from 'src/modules/email/application/services/email.service';
import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import type { AuthTokenRepositoryPort } from '../../ports/auth-token.repository.port';
import type { IdGeneratorPort } from '../../ports/id-generator.port';
import type { TokenGeneratorPort } from '../../ports/token-generator.port';

export interface ForgotPasswordInput {
  email: string;
}

export class ForgotPasswordUseCase {
  constructor(
    private readonly usersService: UsersService,
    private readonly authTokens: AuthTokenRepositoryPort,
    private readonly tokenGenerator: TokenGeneratorPort,
    private readonly idGenerator: IdGeneratorPort,
    private readonly emailService: EmailService,
    private readonly webOrigin: string,
    private readonly ttlMinutes: number,
  ) {}

  async execute(input: ForgotPasswordInput): Promise<void> {
    const user = await this.usersService.getByEmail(input.email);

    if (!user?.passwordHash) {
      return;
    }

    await this.authTokens.deleteUnusedByUserAndPurpose(
      user.id,
      AuthTokenPurpose.PASSWORD_RESET,
    );

    const rawToken = this.tokenGenerator.generate();
    const expiresAt = new Date(Date.now() + this.ttlMinutes * 60 * 1000);

    await this.authTokens.create({
      id: this.idGenerator.generate(),
      userId: user.id,
      purpose: AuthTokenPurpose.PASSWORD_RESET,
      tokenHash: this.tokenGenerator.hash(rawToken),
      expiresAt,
    });

    const resetUrl = new URL('/reset-password', this.webOrigin);
    resetUrl.searchParams.set('token', rawToken);

    await this.emailService.send({
      to: user.email.getValue(),
      subject: 'Reset your password',
      text: `Reset your password by opening this link:\n${resetUrl.toString()}\n\nThis link expires in ${this.ttlMinutes} minutes.`,
      html: `<p>Reset your password by opening this link:</p><p><a href="${resetUrl.toString()}">${resetUrl.toString()}</a></p><p>This link expires in ${this.ttlMinutes} minutes.</p>`,
    });
  }
}
