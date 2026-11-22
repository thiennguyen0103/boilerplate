import { UsersService } from 'src/modules/users/application/services/users.service';
import { EmailService } from 'src/modules/email/application/services/email.service';
import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import type { AuthTokenRepositoryPort } from '../../ports/auth-token.repository.port';
import type { IdGeneratorPort } from '../../ports/id-generator.port';
import type { TokenGeneratorPort } from '../../ports/token-generator.port';

export interface RequestEmailVerificationInput {
  email: string;
}

export class RequestEmailVerificationUseCase {
  constructor(
    private readonly usersService: UsersService,
    private readonly authTokens: AuthTokenRepositoryPort,
    private readonly tokenGenerator: TokenGeneratorPort,
    private readonly idGenerator: IdGeneratorPort,
    private readonly emailService: EmailService,
    private readonly webOrigin: string,
    private readonly ttlHours: number,
  ) {}

  async execute(input: RequestEmailVerificationInput): Promise<void> {
    const user = await this.usersService.getByEmail(input.email);

    if (!user || user.emailVerified) {
      return;
    }

    await this.authTokens.deleteUnusedByUserAndPurpose(
      user.id,
      AuthTokenPurpose.EMAIL_VERIFICATION,
    );

    const rawToken = this.tokenGenerator.generate();
    const expiresAt = new Date(Date.now() + this.ttlHours * 60 * 60 * 1000);

    await this.authTokens.create({
      id: this.idGenerator.generate(),
      userId: user.id,
      purpose: AuthTokenPurpose.EMAIL_VERIFICATION,
      tokenHash: this.tokenGenerator.hash(rawToken),
      expiresAt,
    });

    const verifyUrl = new URL('/verify-email', this.webOrigin);
    verifyUrl.searchParams.set('token', rawToken);

    await this.emailService.send({
      to: user.email.getValue(),
      subject: 'Verify your email',
      text: `Verify your email by opening this link:\n${verifyUrl.toString()}\n\nThis link expires in ${this.ttlHours} hours.`,
      html: `<p>Verify your email by opening this link:</p><p><a href="${verifyUrl.toString()}">${verifyUrl.toString()}</a></p><p>This link expires in ${this.ttlHours} hours.</p>`,
    });
  }
}
