import type { GetUserAuthorizationUseCase } from 'src/modules/authorization/application/use-cases/get-user-authorization/get-user-authorization.use-case';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import { makeUser, mockUseCase, mockUsersService } from 'src/testing/fixtures';
import { GetCurrentUserUseCase } from './get-current-user.use-case';

describe('GetCurrentUserUseCase', () => {
  const setup = () => {
    const users = mockUsersService();
    const authorization = mockUseCase();
    const useCase = new GetCurrentUserUseCase(
      users as unknown as UsersService,
      authorization as unknown as GetUserAuthorizationUseCase,
    );
    return { useCase, users, authorization };
  };

  it('returns the profile with roles and permissions', async () => {
    const { useCase, users, authorization } = setup();
    users.findById.mockResolvedValue(makeUser());
    authorization.execute.mockResolvedValue({
      roles: ['user'],
      permissions: ['profile:read'],
    });

    const result = await useCase.execute('user-1');

    expect(result).toEqual(
      expect.objectContaining({
        id: 'user-1',
        email: 'jane@example.com',
        roles: ['user'],
        permissions: ['profile:read'],
      }),
    );
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('propagates a missing user', async () => {
    const { useCase, users, authorization } = setup();
    users.findById.mockRejectedValue(new UserNotFoundError('user-1'));
    authorization.execute.mockResolvedValue({ roles: [], permissions: [] });

    await expect(useCase.execute('user-1')).rejects.toBeInstanceOf(
      UserNotFoundError,
    );
  });
});
