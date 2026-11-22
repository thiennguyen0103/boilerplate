import { InvalidEmailError } from 'src/modules/users/domain/errors/invalid-email.error';
import { mockUserRepository } from 'src/testing/fixtures';
import { GetUserByEmailUseCase } from './get-user-by-email.use-case';

describe('GetUserByEmailUseCase', () => {
  it('looks the user up by normalized email', async () => {
    const repository = mockUserRepository();
    repository.findByEmail.mockResolvedValue(null);

    await new GetUserByEmailUseCase(repository).execute({
      email: ' Jane@Example.com',
    });

    expect(repository.findByEmail).toHaveBeenCalledWith('jane@example.com');
  });

  it('rejects an invalid email without querying', async () => {
    const repository = mockUserRepository();

    await expect(
      new GetUserByEmailUseCase(repository).execute({ email: 'nope' }),
    ).rejects.toBeInstanceOf(InvalidEmailError);
    expect(repository.findByEmail).not.toHaveBeenCalled();
  });
});
