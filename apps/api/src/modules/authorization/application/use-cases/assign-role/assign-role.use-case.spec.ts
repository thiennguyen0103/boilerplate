import { PERMISSIONS } from 'src/modules/authorization/domain/constants/permissions';
import {
  RoleAssignmentNotAllowedError,
  RoleNotFoundError,
} from 'src/modules/authorization/domain/errors/authorization.errors';
import type { UsersService } from 'src/modules/users/application/services/users.service';
import { UserNotFoundError } from 'src/modules/users/domain/errors/user-not-found.error';
import {
  makeRole,
  makeUser,
  mockRoleRepository,
  mockUserRoleRepository,
  mockUsersService,
} from 'src/testing/fixtures';
import { RoleAssignmentPolicy } from '../../policies/role-assignment.policy';
import { AssignRoleUseCase } from './assign-role.use-case';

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
    roles,
    userRoles,
    users,
    assign: new AssignRoleUseCase(
      roles,
      userRoles,
      users as unknown as UsersService,
      new RoleAssignmentPolicy(),
    ),
  };
};

const input = { userId: 'target', roleId: 'role-moderator', actorId: 'actor' };

describe('AssignRoleUseCase', () => {
  it('assigns the role and records the actor', async () => {
    const { assign, userRoles } = setup();

    await assign.execute(input);

    expect(userRoles.findPermissionsByUserId).toHaveBeenCalledWith('actor');
    expect(userRoles.assign).toHaveBeenCalledWith(
      'target',
      'role-moderator',
      'actor',
    );
  });

  it('rejects an unknown user', async () => {
    const { assign, users, userRoles } = setup();
    users.findById.mockRejectedValue(new UserNotFoundError('target'));

    await expect(assign.execute(input)).rejects.toBeInstanceOf(
      UserNotFoundError,
    );
    expect(userRoles.assign).not.toHaveBeenCalled();
  });

  it('rejects an unknown role', async () => {
    const { assign, roles, userRoles } = setup();
    roles.findById.mockResolvedValue(null);

    await expect(assign.execute(input)).rejects.toBeInstanceOf(
      RoleNotFoundError,
    );
    expect(userRoles.assign).not.toHaveBeenCalled();
  });

  it('rejects an admin assigning the admin role', async () => {
    const { assign, roles, userRoles } = setup();
    roles.findById.mockResolvedValue(makeRole('admin'));

    await expect(assign.execute(input)).rejects.toBeInstanceOf(
      RoleAssignmentNotAllowedError,
    );
    expect(userRoles.assign).not.toHaveBeenCalled();
  });
});
