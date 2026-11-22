import { makeUser, mockUserRepository } from 'src/testing/fixtures';
import { ListUsersUseCase } from './list-users.use-case';

describe('ListUsersUseCase', () => {
  it('returns users and pagination meta', async () => {
    const repository = mockUserRepository();
    const users = [makeUser({ id: 'user-1' }), makeUser({ id: 'user-2' })];
    repository.list.mockResolvedValue({ items: users, total: 42 });

    const result = await new ListUsersUseCase(repository).execute({
      page: 2,
      limit: 10,
    });

    expect(repository.list).toHaveBeenCalledWith({ page: 2, limit: 10 });
    expect(result.users).toBe(users);
    expect(result.meta).toEqual({
      page: 2,
      limit: 10,
      total: 42,
    });
  });

  it('returns an empty page when the repository has no rows for that page', async () => {
    const repository = mockUserRepository();
    repository.list.mockResolvedValue({ items: [], total: 3 });

    const result = await new ListUsersUseCase(repository).execute({
      page: 5,
      limit: 20,
    });

    expect(result.users).toEqual([]);
    expect(result.meta).toEqual({
      page: 5,
      limit: 20,
      total: 3,
    });
  });
});
