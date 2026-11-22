import { RoleRepositoryPort } from 'src/modules/authorization/application/ports/role.repository.port';
import { UserRoleRepositoryPort } from 'src/modules/authorization/application/ports/user-role.repository.port';
import { RoleAssignmentPolicy } from 'src/modules/authorization/application/policies/role-assignment.policy';
import {
  RoleNotFoundError,
  UserRoleNotFoundError,
} from 'src/modules/authorization/domain/errors/authorization.errors';

import { UsersService } from 'src/modules/users/application/services/users.service';

export interface RemoveRoleInput {
  userId: string;
  roleId: string;
  actorId: string;
}

export class RemoveRoleUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly userRoles: UserRoleRepositoryPort,
    private readonly users: UsersService,
    private readonly policy: RoleAssignmentPolicy,
  ) {}

  async execute(input: RemoveRoleInput): Promise<void> {
    // Throws UserNotFoundError when the target user does not exist.
    await this.users.findById(input.userId);

    const role = await this.roles.findById(input.roleId);

    if (!role) {
      throw new RoleNotFoundError(input.roleId);
    }

    this.policy.assertCanRemove({
      actorId: input.actorId,
      targetUserId: input.userId,
      targetRoleName: role.name,
      actorPermissions: await this.userRoles.findPermissionsByUserId(
        input.actorId,
      ),
    });

    const removed = await this.userRoles.remove(input.userId, role.id);

    if (!removed) {
      throw new UserRoleNotFoundError(input.userId, role.id);
    }
  }
}
