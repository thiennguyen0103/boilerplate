import { DefaultRoleMissingError } from 'src/modules/authorization/domain/errors/authorization.errors';
import {
  makeRole,
  mockRoleRepository,
  mockUserRoleRepository,
} from 'src/testing/fixtures';
import { AssignDefaultRoleUseCase } from './assign-default-role.use-case';

describe('AssignDefaultRoleUseCase', () => {
  it('assigns the user role without an actor', async () => {
    const roles = mockRoleRepository();
    const userRoles = mockUserRoleRepository();
    roles.findByName.mockResolvedValue(makeRole('user'));

    await new AssignDefaultRoleUseCase(roles, userRoles).execute('new-user');

    expect(roles.findByName).toHaveBeenCalledWith('user');
    expect(userRoles.assign).toHaveBeenCalledWith(
      'new-user',
      'role-user',
      null,
    );
  });

  it('fails clearly when the user role has not been seeded', async () => {
    const roles = mockRoleRepository();
    const userRoles = mockUserRoleRepository();
    roles.findByName.mockResolvedValue(null);

    await expect(
      new AssignDefaultRoleUseCase(roles, userRoles).execute('new-user'),
    ).rejects.toBeInstanceOf(DefaultRoleMissingError);
    expect(userRoles.assign).not.toHaveBeenCalled();
  });
});
