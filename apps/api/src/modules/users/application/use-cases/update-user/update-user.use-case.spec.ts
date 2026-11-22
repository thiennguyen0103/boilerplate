import { InvalidUserNameError } from 'src/modules/users/domain/errors/invalid-user-name.error';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import { makeUser, mockUserRepository } from 'src/testing/fixtures';
import { UpdateUserUseCase } from './update-user.use-case';

describe('UpdateUserUseCase', () => {
  it('updates the name', async () => {
    const repository = mockUserRepository();
    repository.findById.mockResolvedValue(makeUser());

    await new UpdateUserUseCase(repository).execute({
      id: 'user-1',
      name: ' New Name ',
    });

    expect(repository.update).toHaveBeenCalledWith('user-1', {
      name: 'New Name',
    });
  });

  it('rejects an invalid name', async () => {
    const repository = mockUserRepository();
    repository.findById.mockResolvedValue(makeUser());

    await expect(
      new UpdateUserUseCase(repository).execute({ id: 'user-1', name: ' ' }),
    ).rejects.toBeInstanceOf(InvalidUserNameError);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('throws when the user does not exist', async () => {
    const repository = mockUserRepository();
    repository.findById.mockResolvedValue(null);

    await expect(
      new UpdateUserUseCase(repository).execute({
        id: 'missing',
        name: 'Name',
      }),
    ).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
