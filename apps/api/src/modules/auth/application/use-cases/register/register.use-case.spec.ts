import type { AssignDefaultRoleUseCase } from 'src/modules/authorization/application/use-cases/assign-default-role/assign-default-role.use-case';
import { DefaultRoleMissingError } from 'src/modules/authorization/domain/errors/authorization.errors';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { EmailAlreadyExistsError } from 'src/modules/users/domain/errors/email-already-exists.error';
import {
  makeUser,
  mockAccessTokens,
  mockIdGenerator,
  mockPasswordHasher,
  mockSessionRepository,
  mockTokenGenerator,
  mockUseCase,
  mockUsersService,
} from 'src/testing/fixtures';
import { RegisterUseCase } from './register.use-case';

describe('RegisterUseCase', () => {
  const setup = () => {
    const users = mockUsersService();
    const assignDefaultRole = mockUseCase();
    const passwordHasher = mockPasswordHasher();
    const sessions = mockSessionRepository();
    const requestEmailVerification = mockUseCase();
    const useCase = new RegisterUseCase(
      users as unknown as UsersService,
      assignDefaultRole as unknown as AssignDefaultRoleUseCase,
      passwordHasher,
      mockAccessTokens(),
      mockTokenGenerator(),
      sessions,
      mockIdGenerator(),
      30,
      requestEmailVerification as never,
    );
    return {
      useCase,
      users,
      assignDefaultRole,
      passwordHasher,
      sessions,
      requestEmailVerification,
    };
  };

  const input = {
    email: 'jane@example.com',
    name: 'Jane Doe',
    password: 'a-long-password',
  };

  it('hashes the password, creates an unverified user and a session', async () => {
    const { useCase, users, passwordHasher, sessions } = setup();
    users.getByEmail.mockResolvedValue(null);
    users.create.mockResolvedValue(makeUser({ emailVerified: false }));

    const result = await useCase.execute(input);

    expect(passwordHasher.hash).toHaveBeenCalledWith('a-long-password');
    expect(users.create).toHaveBeenCalledWith({
      email: 'jane@example.com',
      name: 'Jane Doe',
      passwordHash: 'hashed',
      emailVerified: false,
    });
    expect(sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        tokenHash: 'hash:refresh-token',
      }),
    );
    expect(result.refreshToken).toBe('refresh-token');
    expect(result.user.emailVerified).toBe(false);
  });

  it('assigns the default role and requests email verification', async () => {
    const { useCase, users, assignDefaultRole, requestEmailVerification } =
      setup();
    users.getByEmail.mockResolvedValue(null);
    users.create.mockResolvedValue(
      makeUser({ id: 'new-user', emailVerified: false }),
    );

    await useCase.execute(input);

    expect(assignDefaultRole.execute).toHaveBeenCalledWith('new-user');
    expect(requestEmailVerification.execute).toHaveBeenCalledWith({
      email: 'jane@example.com',
    });
  });

  it('does not create a session when the default role is missing', async () => {
    const { useCase, users, assignDefaultRole, sessions } = setup();
    users.getByEmail.mockResolvedValue(null);
    users.create.mockResolvedValue(makeUser());
    assignDefaultRole.execute.mockRejectedValue(
      new DefaultRoleMissingError('user'),
    );

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(
      DefaultRoleMissingError,
    );
    expect(sessions.create).not.toHaveBeenCalled();
  });

  it('rejects an email that is already registered', async () => {
    const { useCase, users, passwordHasher, sessions } = setup();
    users.getByEmail.mockResolvedValue(makeUser());

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(
      EmailAlreadyExistsError,
    );
    expect(passwordHasher.hash).not.toHaveBeenCalled();
    expect(users.create).not.toHaveBeenCalled();
    expect(sessions.create).not.toHaveBeenCalled();
  });

  it('does not create a session when user creation loses a race', async () => {
    const { useCase, users, sessions } = setup();
    users.getByEmail.mockResolvedValue(null);
    users.create.mockRejectedValue(
      new EmailAlreadyExistsError('jane@example.com'),
    );

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(
      EmailAlreadyExistsError,
    );
    expect(sessions.create).not.toHaveBeenCalled();
  });
});
