import { PERMISSIONS } from 'src/modules/authorization/domain/constants/permissions';
import {
  RoleAssignmentNotAllowedError,
  UserRoleNotFoundError,
} from 'src/modules/authorization/domain/errors/authorization.errors';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import {
  makeRole,
  makeUser,
  mockRoleRepository,
  mockUserRoleRepository,
  mockUsersService,
} from 'src/testing/fixtures';
import { RoleAssignmentPolicy } from '../../policies/role-assignment.policy';
import { RemoveRoleUseCase } from './remove-role.use-case';

const setup = () => {
  const roles = mockRoleRepository();
  const userRoles = mockUserRoleRepository();
  const users = mockUsersService();
  users.findById.mockResolvedValue(makeUser({ id: 'target' }));
  roles.findById.mockResolvedValue(makeRole('moderator'));
  userRoles.findPermissionsByUserId.mockResolvedValue([
    PERMISSIONS.ROLES_ASSIGN,
  ]);

  return {
    userRoles,
    remove: new RemoveRoleUseCase(
      roles,
      userRoles,
      users as unknown as UsersService,
      new RoleAssignmentPolicy(),
    ),
  };
};

const input = { userId: 'target', roleId: 'role-moderator', actorId: 'actor' };

describe('RemoveRoleUseCase', () => {
  it('removes the role', async () => {
    const { remove, userRoles } = setup();
    userRoles.remove.mockResolvedValue(true);

    await remove.execute(input);

    expect(userRoles.remove).toHaveBeenCalledWith('target', 'role-moderator');
  });

  it('reports a role the user does not have', async () => {
    const { remove, userRoles } = setup();
    userRoles.remove.mockResolvedValue(false);

    await expect(remove.execute(input)).rejects.toBeInstanceOf(
      UserRoleNotFoundError,
    );
  });

  it('checks the policy before removing', async () => {
    const { remove, userRoles } = setup();
    userRoles.findPermissionsByUserId.mockResolvedValue([]);

    await expect(remove.execute(input)).rejects.toBeInstanceOf(
      RoleAssignmentNotAllowedError,
    );
    expect(userRoles.remove).not.toHaveBeenCalled();
  });
});
