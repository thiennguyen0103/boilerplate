import { RoleRepositoryPort } from 'src/modules/authorization/application/ports/role.repository.port';
import { UserRoleRepositoryPort } from 'src/modules/authorization/application/ports/user-role.repository.port';
import { SYSTEM_ROLES } from 'src/modules/authorization/domain/constants/permissions';
import { DefaultRoleMissingError } from 'src/modules/authorization/domain/errors/authorization.errors';

export class AssignDefaultRoleUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly userRoles: UserRoleRepositoryPort,
  ) {}

  async execute(userId: string): Promise<void> {
    const role = await this.roles.findByName(SYSTEM_ROLES.USER);

    if (!role) {
      throw new DefaultRoleMissingError(SYSTEM_ROLES.USER);
    }

    await this.userRoles.assign(userId, role.id, null);
  }
}
