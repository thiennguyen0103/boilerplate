import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import { InvalidAuthTokenError } from 'src/modules/auth/domain/errors/invalid-auth-token.error';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { mockSessionRepository, mockUsersService } from 'src/testing/fixtures';
import { ResetPasswordUseCase } from './reset-password.use-case';

describe('ResetPasswordUseCase', () => {
  it('updates the password hash and revokes sessions', async () => {
    const users = mockUsersService();
    const sessions = mockSessionRepository();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn().mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: AuthTokenPurpose.PASSWORD_RESET,
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 60_000),
        usedAt: null,
        createdAt: new Date(),
      }),
      markUsed: jest.fn().mockResolvedValue(true),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };
    const passwordHasher = {
      hash: jest.fn().mockResolvedValue('new-hash'),
      verify: jest.fn(),
    };

    await new ResetPasswordUseCase(
      users as unknown as UsersService,
      authTokens,
      { generate: jest.fn(), hash: jest.fn().mockReturnValue('hash') },
      passwordHasher,
      sessions,
    ).execute({ token: 'raw', password: 'password1' });

    expect(sessions.revokeAllByUserId).toHaveBeenCalledWith(
      'user-1',
      expect.any(Date),
    );
    expect(users.setPasswordHash).toHaveBeenCalledWith('user-1', 'new-hash');
    expect(sessions.revokeAllByUserId.mock.invocationCallOrder[0]).toBeLessThan(
      users.setPasswordHash.mock.invocationCallOrder[0],
    );
  });

  it('rejects invalid tokens', async () => {
    await expect(
      new ResetPasswordUseCase(
        mockUsersService() as unknown as UsersService,
        {
          create: jest.fn(),
          findValidByHash: jest.fn().mockResolvedValue(null),
          markUsed: jest.fn(),
          deleteUnusedByUserAndPurpose: jest.fn(),
        },
        { generate: jest.fn(), hash: jest.fn().mockReturnValue('hash') },
        { hash: jest.fn(), verify: jest.fn() },
        mockSessionRepository(),
      ).execute({ token: 'bad', password: 'password1' }),
    ).rejects.toBeInstanceOf(InvalidAuthTokenError);
  });
});
