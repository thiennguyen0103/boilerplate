import {
  PERMISSIONS,
  SYSTEM_ROLES,
} from 'src/modules/authorization/domain/constants/permissions';
import {
  ProtectedRoleAssignmentError,
  RoleAssignmentNotAllowedError,
  SelfRoleAssignmentNotAllowedError,
} from 'src/modules/authorization/domain/errors/authorization.errors';

export interface RoleAssignmentContext {
  actorId: string;
  targetUserId: string;
  targetRoleName: string;
  actorPermissions: string[];
}

// super_admin is only granted through the admin:grant CLI script.
const PROTECTED_ROLES = new Set<string>([SYSTEM_ROLES.SUPER_ADMIN]);
const ADMIN_ROLES = new Set<string>([SYSTEM_ROLES.ADMIN]);

export class RoleAssignmentPolicy {
  assertCanAssign(context: RoleAssignmentContext): void {
    this.assertCanManage(context);
  }

  assertCanRemove(context: RoleAssignmentContext): void {
    this.assertCanManage(context);
  }

  private assertCanManage(context: RoleAssignmentContext): void {
    if (context.actorId === context.targetUserId) {
      throw new SelfRoleAssignmentNotAllowedError();
    }

    if (PROTECTED_ROLES.has(context.targetRoleName)) {
      throw new ProtectedRoleAssignmentError();
    }

    const requiredPermission = ADMIN_ROLES.has(context.targetRoleName)
      ? PERMISSIONS.ROLES_ASSIGN_ADMIN
      : PERMISSIONS.ROLES_ASSIGN;

    if (!context.actorPermissions.includes(requiredPermission)) {
      throw new RoleAssignmentNotAllowedError();
    }
  }
}
