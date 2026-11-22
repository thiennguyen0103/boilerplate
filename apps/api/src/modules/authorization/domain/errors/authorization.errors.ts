export abstract class AuthorizationError extends Error {
  protected constructor(message: string, code: string) {
    super(message);
    this.name = code;
  }
}

export class RoleNotFoundError extends AuthorizationError {
  constructor(roleId: string) {
    super(`Role not found: ${roleId}`, 'ROLE_NOT_FOUND');
  }
}

export class UserRoleNotFoundError extends AuthorizationError {
  constructor(userId: string, roleId: string) {
    super(`User ${userId} does not have role ${roleId}`, 'USER_ROLE_NOT_FOUND');
  }
}

export class SelfRoleAssignmentNotAllowedError extends AuthorizationError {
  constructor() {
    super(
      'Self role assignment is not allowed',
      'SELF_ROLE_ASSIGNMENT_NOT_ALLOWED',
    );
  }
}

export class ProtectedRoleAssignmentError extends AuthorizationError {
  constructor() {
    super(
      'This role cannot be assigned or removed through this operation',
      'PROTECTED_ROLE_ASSIGNMENT',
    );
  }
}

export class RoleAssignmentNotAllowedError extends AuthorizationError {
  constructor() {
    super(
      'The actor is not allowed to assign this role',
      'ROLE_ASSIGNMENT_NOT_ALLOWED',
    );
  }
}

export class DefaultRoleMissingError extends AuthorizationError {
  constructor(roleName: string) {
    super(
      `Default role "${roleName}" is missing. Run the authorization seed.`,
      'DEFAULT_ROLE_MISSING',
    );
  }
}
