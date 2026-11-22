import type { UserRepositoryPort } from 'src/modules/users/application/ports/user.repository.port';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';

export interface SetPasswordHashInput {
  userId: string;
  passwordHash: string;
}

export class SetPasswordHashUseCase {
  constructor(private readonly userRepository: UserRepositoryPort) {}

  async execute(input: SetPasswordHashInput) {
    const user = await this.userRepository.updatePasswordHash(
      input.userId,
      input.passwordHash,
    );

    if (!user) {
      throw new UserNotFoundError(input.userId);
    }

    return user;
  }
}
