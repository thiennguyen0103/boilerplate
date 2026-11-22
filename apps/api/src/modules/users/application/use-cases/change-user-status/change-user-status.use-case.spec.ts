import { UserStatus } from 'src/modules/users/domain/enums/user-status.enum';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import { makeUser, mockUserRepository } from 'src/testing/fixtures';
import { ChangeUserStatusUseCase } from './change-user-status.use-case';

describe('ChangeUserStatusUseCase', () => {
  const mockSessionRevoker = () => ({
    revokeAllForUser: jest.fn().mockResolvedValue(undefined),
  });

  it('changes the status', async () => {
    const repository = mockUserRepository();
    const sessions = mockSessionRevoker();
    repository.findById.mockResolvedValue(makeUser());
    repository.changeStatus.mockResolvedValue(
      makeUser({ status: UserStatus.BANNED }),
    );

    await new ChangeUserStatusUseCase(repository, sessions).execute({
      id: 'user-1',
      status: UserStatus.BANNED,
    });

    expect(repository.changeStatus).toHaveBeenCalledWith(
      'user-1',
      UserStatus.BANNED,
    );
    expect(sessions.revokeAllForUser).toHaveBeenCalledWith('user-1');
  });

  it('does not revoke sessions when keeping the user active', async () => {
    const repository = mockUserRepository();
    const sessions = mockSessionRevoker();
    repository.findById.mockResolvedValue(makeUser());
    repository.changeStatus.mockResolvedValue(makeUser());

    await new ChangeUserStatusUseCase(repository, sessions).execute({
      id: 'user-1',
      status: UserStatus.ACTIVE,
    });

    expect(sessions.revokeAllForUser).not.toHaveBeenCalled();
  });

  it('throws when the user does not exist', async () => {
    const repository = mockUserRepository();
    const sessions = mockSessionRevoker();
    repository.findById.mockResolvedValue(null);

    await expect(
      new ChangeUserStatusUseCase(repository, sessions).execute({
        id: 'missing',
        status: UserStatus.BANNED,
      }),
    ).rejects.toBeInstanceOf(UserNotFoundError);
    expect(repository.changeStatus).not.toHaveBeenCalled();
    expect(sessions.revokeAllForUser).not.toHaveBeenCalled();
  });
});
