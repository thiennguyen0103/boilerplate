import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { makeUser, mockUsersService } from 'src/testing/fixtures';
import { RequestEmailVerificationUseCase } from './request-email-verification.use-case';

describe('RequestEmailVerificationUseCase', () => {
  it('creates a token and sends mail for an unverified user', async () => {
    const users = mockUsersService();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn(),
      markUsed: jest.fn(),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };
    const tokenGenerator = {
      generate: jest.fn().mockReturnValue('raw-token'),
      hash: jest.fn().mockReturnValue('hash:raw-token'),
    };
    const idGenerator = { generate: jest.fn().mockReturnValue('token-1') };
    const emailService = { send: jest.fn() };

    users.getByEmail.mockResolvedValue(makeUser({ emailVerified: false }));

    await new RequestEmailVerificationUseCase(
      users as unknown as UsersService,
      authTokens,
      tokenGenerator,
      idGenerator,
      emailService as never,
      'http://localhost:3001',
      24,
    ).execute({ email: 'jane@example.com' });

    expect(authTokens.deleteUnusedByUserAndPurpose).toHaveBeenCalledWith(
      'user-1',
      AuthTokenPurpose.EMAIL_VERIFICATION,
    );
    expect(authTokens.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'token-1',
        userId: 'user-1',
        purpose: AuthTokenPurpose.EMAIL_VERIFICATION,
        tokenHash: 'hash:raw-token',
      }),
    );
    expect(emailService.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'jane@example.com',
        subject: 'Verify your email',
      }),
    );
  });

  it('does nothing when the user is missing or already verified', async () => {
    const users = mockUsersService();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn(),
      markUsed: jest.fn(),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };
    const useCase = new RequestEmailVerificationUseCase(
      users as unknown as UsersService,
      authTokens,
      { generate: jest.fn(), hash: jest.fn() },
      { generate: jest.fn() },
      { send: jest.fn() } as never,
      'http://localhost:3001',
      24,
    );

    users.getByEmail.mockResolvedValue(null);
    await useCase.execute({ email: 'missing@example.com' });

    users.getByEmail.mockResolvedValue(makeUser({ emailVerified: true }));
    await useCase.execute({ email: 'jane@example.com' });

    expect(authTokens.create).not.toHaveBeenCalled();
  });
});
