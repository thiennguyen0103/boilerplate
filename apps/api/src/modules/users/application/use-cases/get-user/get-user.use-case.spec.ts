import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import { makeUser, mockUserRepository } from 'src/testing/fixtures';
import { GetUserUseCase } from './get-user.use-case';

describe('GetUserUseCase', () => {
  it('returns the user', async () => {
    const repository = mockUserRepository();
    const user = makeUser();
    repository.findById.mockResolvedValue(user);

    await expect(
      new GetUserUseCase(repository).execute('user-1'),
    ).resolves.toBe(user);
  });

  it('throws when the user does not exist', async () => {
    const repository = mockUserRepository();
    repository.findById.mockResolvedValue(null);

    await expect(
      new GetUserUseCase(repository).execute('missing'),
    ).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
