import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import { makeUser, mockUserRepository } from 'src/testing/fixtures';
import { DeleteUserUseCase } from './delete-user.use-case';

describe('DeleteUserUseCase', () => {
  it('deletes an existing user', async () => {
    const repository = mockUserRepository();
    repository.findById.mockResolvedValue(makeUser());

    await new DeleteUserUseCase(repository).execute('user-1');

    expect(repository.delete).toHaveBeenCalledWith('user-1');
  });

  it('throws when the user does not exist', async () => {
    const repository = mockUserRepository();
    repository.findById.mockResolvedValue(null);

    await expect(
      new DeleteUserUseCase(repository).execute('missing'),
    ).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
