import { SetMetadata } from '@nestjs/common';

import { PermissionCode } from 'src/modules/authorization/domain/constants/permissions';

export const SELF_OR_PERMISSIONS_KEY = 'authorization:self-or-permissions';

export type SelfOrPermissionsMetadata = {
  permissions: PermissionCode[];
  param: string;
};

type SelfOrPermissionsOptions = {
  param?: string;
};

/**
 * Allow the authenticated user when they match the route param (default `id`),
 * otherwise require the listed permissions.
 *
 * @example @SelfOrPermissions(PERMISSIONS.USERS_READ)
 * @example @SelfOrPermissions(PERMISSIONS.USERS_READ, { param: 'userId' })
 * @example @SelfOrPermissions([PERMISSIONS.USERS_READ, PERMISSIONS.USERS_UPDATE])
 */
export const SelfOrPermissions = (
  permissionOrPermissions: PermissionCode | PermissionCode[],
  options?: SelfOrPermissionsOptions,
) =>
  SetMetadata(SELF_OR_PERMISSIONS_KEY, {
    permissions: Array.isArray(permissionOrPermissions)
      ? permissionOrPermissions
      : [permissionOrPermissions],
    param: options?.param ?? 'id',
  } satisfies SelfOrPermissionsMetadata);
