import { PERMISSIONS } from 'src/modules/authorization/domain/constants/permissions';
import {
  ProtectedRoleAssignmentError,
  RoleAssignmentNotAllowedError,
  SelfRoleAssignmentNotAllowedError,
} from 'src/modules/authorization/domain/errors/authorization.errors';
import {
  RoleAssignmentContext,
  RoleAssignmentPolicy,
} from './role-assignment.policy';

describe('RoleAssignmentPolicy', () => {
  const policy = new RoleAssignmentPolicy();

  const context = (
    overrides: Partial<RoleAssignmentContext> = {},
  ): RoleAssignmentContext => ({
    actorId: 'actor',
    targetUserId: 'target',
    targetRoleName: 'moderator',
    actorPermissions: [PERMISSIONS.ROLES_ASSIGN],
    ...overrides,
  });

  describe.each([
    [
      'assertCanAssign',
      (c: RoleAssignmentContext) => policy.assertCanAssign(c),
    ],
    [
      'assertCanRemove',
      (c: RoleAssignmentContext) => policy.assertCanRemove(c),
    ],
  ])('%s', (_name, check) => {
    it('allows a regular role with roles:assign', () => {
      expect(() => check(context())).not.toThrow();
    });

    it('rejects a regular role without roles:assign', () => {
      expect(() => check(context({ actorPermissions: [] }))).toThrow(
        RoleAssignmentNotAllowedError,
      );
    });

    it('rejects the admin role with only roles:assign', () => {
      expect(() => check(context({ targetRoleName: 'admin' }))).toThrow(
        RoleAssignmentNotAllowedError,
      );
    });

    it('allows the admin role with roles:assign-admin', () => {
      expect(() =>
        check(
          context({
            targetRoleName: 'admin',
            actorPermissions: [PERMISSIONS.ROLES_ASSIGN_ADMIN],
          }),
        ),
      ).not.toThrow();
    });

    it('never allows the super_admin role', () => {
      expect(() =>
        check(
          context({
            targetRoleName: 'super_admin',
            actorPermissions: [
              PERMISSIONS.ROLES_ASSIGN,
              PERMISSIONS.ROLES_ASSIGN_ADMIN,
            ],
          }),
        ),
      ).toThrow(ProtectedRoleAssignmentError);
    });

    it('rejects changing your own roles', () => {
      expect(() =>
        check(
          context({
            targetUserId: 'actor',
            actorPermissions: [
              PERMISSIONS.ROLES_ASSIGN,
              PERMISSIONS.ROLES_ASSIGN_ADMIN,
            ],
          }),
        ),
      ).toThrow(SelfRoleAssignmentNotAllowedError);
    });
  });
});
