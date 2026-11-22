import { UserStatus } from 'src/modules/users/domain/enums/user-status.enum';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import type { UserRepositoryPort } from 'src/modules/users/application/ports/user.repository.port';
import type { UserSessionRevokerPort } from 'src/modules/users/application/ports/user-session-revoker.port';

export interface ChangeUserStatusInput {
  id: string;
  status: UserStatus;
}

export class ChangeUserStatusUseCase {
  constructor(
    private readonly userRepository: UserRepositoryPort,
    private readonly sessionRevoker: UserSessionRevokerPort,
  ) {}

  async execute(input: ChangeUserStatusInput) {
    const user = await this.userRepository.findById(input.id);

    if (!user) {
      throw new UserNotFoundError(input.id);
    }

    const wasActive = user.isActive;
    user.changeStatus(input.status);

    const updated = await this.userRepository.changeStatus(
      user.id,
      user.status,
    );

    if (wasActive && input.status !== UserStatus.ACTIVE) {
      await this.sessionRevoker.revokeAllForUser(user.id);
    }

    return updated;
  }
}
