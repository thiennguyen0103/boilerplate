import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import { InvalidAuthTokenError } from 'src/modules/auth/domain/errors/invalid-auth-token.error';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { mockUsersService } from 'src/testing/fixtures';
import { ConfirmEmailVerificationUseCase } from './confirm-email-verification.use-case';

describe('ConfirmEmailVerificationUseCase', () => {
  it('marks the token used and verifies the user', async () => {
    const users = mockUsersService();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn().mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: AuthTokenPurpose.EMAIL_VERIFICATION,
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 60_000),
        usedAt: null,
        createdAt: new Date(),
      }),
      markUsed: jest.fn().mockResolvedValue(true),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };
    const tokenGenerator = {
      generate: jest.fn(),
      hash: jest.fn().mockReturnValue('hash'),
    };

    await new ConfirmEmailVerificationUseCase(
      users as unknown as UsersService,
      authTokens,
      tokenGenerator,
    ).execute({ token: 'raw' });

    expect(users.markEmailVerified).toHaveBeenCalledWith('user-1');
    expect(authTokens.markUsed).toHaveBeenCalledWith(
      'token-1',
      expect.any(Date),
    );
    expect(users.markEmailVerified.mock.invocationCallOrder[0]).toBeLessThan(
      authTokens.markUsed.mock.invocationCallOrder[0],
    );
  });

  it('rejects invalid tokens', async () => {
    const users = mockUsersService();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn().mockResolvedValue(null),
      markUsed: jest.fn(),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };

    await expect(
      new ConfirmEmailVerificationUseCase(
        users as unknown as UsersService,
        authTokens,
        {
          generate: jest.fn(),
          hash: jest.fn().mockReturnValue('hash'),
        },
      ).execute({ token: 'bad' }),
    ).rejects.toBeInstanceOf(InvalidAuthTokenError);
  });
});
