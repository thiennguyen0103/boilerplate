import { ChangeUserStatusUseCase } from 'src/modules/users/application/use-cases/change-user-status/change-user-status.use-case';
import { CreateUserUseCase } from 'src/modules/users/application/use-cases/create-user/create-user.use-case';
import { DeleteUserUseCase } from 'src/modules/users/application/use-cases/delete-user/delete-user.use-case';
import { GetUserByEmailUseCase } from 'src/modules/users/application/use-cases/get-user-by-email/get-user-by-email.use-case';
import { GetUserUseCase } from 'src/modules/users/application/use-cases/get-user/get-user.use-case';
import { ListUsersUseCase } from 'src/modules/users/application/use-cases/list-users/list-users.use-case';
import { MarkEmailVerifiedUseCase } from 'src/modules/users/application/use-cases/mark-email-verified/mark-email-verified.use-case';
import { SetPasswordHashUseCase } from 'src/modules/users/application/use-cases/set-password-hash/set-password-hash.use-case';
import { UpdateUserUseCase } from 'src/modules/users/application/use-cases/update-user/update-user.use-case';

import { UserStatus } from 'src/modules/users/domain/enums/user-status.enum';

export class UsersService {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getUserByEmailUseCase: GetUserByEmailUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly markEmailVerifiedUseCase: MarkEmailVerifiedUseCase,
    private readonly setPasswordHashUseCase: SetPasswordHashUseCase,
    private readonly changeUserStatusUseCase: ChangeUserStatusUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  async create(input: {
    email: string;
    name: string;
    passwordHash?: string | null;
    emailVerified?: boolean;
  }) {
    return this.createUserUseCase.execute(input);
  }

  async findById(id: string) {
    return this.getUserUseCase.execute(id);
  }

  async getByEmail(email: string) {
    return this.getUserByEmailUseCase.execute({ email });
  }

  async list(input: { page: number; limit: number }) {
    return this.listUsersUseCase.execute(input);
  }

  async updateProfile(
    id: string,
    input: {
      name: string;
    },
  ) {
    return this.updateUserUseCase.execute({
      id,
      name: input.name,
    });
  }

  async markEmailVerified(id: string) {
    return this.markEmailVerifiedUseCase.execute(id);
  }

  async setPasswordHash(id: string, passwordHash: string) {
    return this.setPasswordHashUseCase.execute({
      userId: id,
      passwordHash,
    });
  }

  async changeStatus(id: string, status: UserStatus) {
    return this.changeUserStatusUseCase.execute({
      id,
      status,
    });
  }

  async delete(id: string) {
    return this.deleteUserUseCase.execute(id);
  }

  async hasPassword(id: string) {
    return this.getUserUseCase
      .execute(id)
      .then((user) => user?.passwordHash !== null);
  }
}
