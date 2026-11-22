import type { UserRepositoryPort } from 'src/modules/users/application/ports/user.repository.port';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';

export class MarkEmailVerifiedUseCase {
  constructor(private readonly userRepository: UserRepositoryPort) {}

  async execute(userId: string) {
    const user = await this.userRepository.markEmailVerified(userId);

    if (!user) {
      throw new UserNotFoundError(userId);
    }

    return user;
  }
}
