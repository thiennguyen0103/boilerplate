import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { makeUser, mockUsersService } from 'src/testing/fixtures';
import { ForgotPasswordUseCase } from './forgot-password.use-case';

describe('ForgotPasswordUseCase', () => {
  it('sends a reset mail when the user has a password', async () => {
    const users = mockUsersService();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn(),
      markUsed: jest.fn(),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };
    const emailService = { send: jest.fn() };

    users.getByEmail.mockResolvedValue(makeUser({ passwordHash: 'hashed' }));

    await new ForgotPasswordUseCase(
      users as unknown as UsersService,
      authTokens,
      {
        generate: jest.fn().mockReturnValue('raw-token'),
        hash: jest.fn().mockReturnValue('hash:raw-token'),
      },
      { generate: jest.fn().mockReturnValue('token-1') },
      emailService as never,
      'http://localhost:3001',
      60,
    ).execute({ email: 'jane@example.com' });

    expect(authTokens.create).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: AuthTokenPurpose.PASSWORD_RESET,
        tokenHash: 'hash:raw-token',
      }),
    );
    expect(emailService.send).toHaveBeenCalled();
  });

  it('does nothing for missing users or Google-only accounts', async () => {
    const users = mockUsersService();
    const authTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn(),
      markUsed: jest.fn(),
      deleteUnusedByUserAndPurpose: jest.fn(),
    };
    const useCase = new ForgotPasswordUseCase(
      users as unknown as UsersService,
      authTokens,
      { generate: jest.fn(), hash: jest.fn() },
      { generate: jest.fn() },
      { send: jest.fn() } as never,
      'http://localhost:3001',
      60,
    );

    users.getByEmail.mockResolvedValue(null);
    await useCase.execute({ email: 'missing@example.com' });

    users.getByEmail.mockResolvedValue(makeUser({ passwordHash: null }));
    await useCase.execute({ email: 'oauth@example.com' });

    expect(authTokens.create).not.toHaveBeenCalled();
  });
});
