import { InvalidCredentialsError } from 'src/modules/users/domain/errors/invalid-credentials.error';
import { UsersService } from 'src/modules/users/application/services/users.service';
import { PasswordHasherPort } from '../../ports/password-hasher.port';
import { AccessTokenPort } from '../../ports/access-token.port';
import { TokenGeneratorPort } from '../../ports/token-generator.port';
import { RefreshSessionRepositoryPort } from '../../ports/refresh-session.repository.port';
import { IdGeneratorPort } from '../../ports/id-generator.port';
import { AuthResult } from '../../contracts/auth-result';

/**
 * Valid Argon2id hash used only to keep verify() cost similar when the account
 * is missing or has no password (timing oracle mitigation).
 */
export const LOGIN_DUMMY_PASSWORD_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$YVDVoOotN/mj65kpBLYSsQ$2E7nGU0YKZ+jWQBSO80ZU61i1oaOgtbB8dymrZkfA+c';

export interface LoginInput {
  email: string;
  password: string;
  userAgent?: string | null;
  ipAddress?: string | null;
}

export class LoginUseCase {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly accessToken: AccessTokenPort,
    private readonly tokenGenerator: TokenGeneratorPort,
    private readonly sessions: RefreshSessionRepositoryPort,
    private readonly idGenerator: IdGeneratorPort,
    private readonly refreshTokenExpiresInDays: number,
  ) {}

  async execute(input: LoginInput): Promise<AuthResult> {
    const user = await this.usersService.getByEmail(input.email);
    const passwordHash = user?.passwordHash ?? LOGIN_DUMMY_PASSWORD_HASH;

    const passwordIsValid = await this.passwordHasher.verify(
      passwordHash,
      input.password,
    );

    if (!user?.passwordHash || !passwordIsValid || !user.isActive) {
      throw new InvalidCredentialsError();
    }

    const sessionId = this.idGenerator.generate();

    const accessToken = await this.accessToken.sign({
      sub: user.id,
      email: user.email.getValue(),
      sessionId,
    });

    const refreshToken = this.tokenGenerator.generate();

    await this.sessions.create({
      id: sessionId,
      userId: user.id,
      tokenHash: this.tokenGenerator.hash(refreshToken),
      expiresAt: new Date(
        Date.now() + this.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
      ),
      userAgent: input.userAgent ?? null,
      ipAddress: input.ipAddress ?? null,
    });

    return {
      user: {
        id: user.id,
        email: user.email.getValue(),
        name: user.name.getValue(),
        status: user.status,
        emailVerified: user.emailVerified,
      },
      accessToken,
      refreshToken,
      expiresIn: this.accessToken.getExpiresInSeconds(),
    };
  }
}
