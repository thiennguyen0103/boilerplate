import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { GetUserPermissionsUseCase } from 'src/modules/authorization/application/use-cases/get-user-permissions/get-user-permissions.use-case';
import {
  SELF_OR_PERMISSIONS_KEY,
  SelfOrPermissionsMetadata,
} from 'src/modules/authorization/presentation/http/decorators/self-or-permissions.decorator';

@Injectable()
export class SelfOrPermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly getUserPermissions: GetUserPermissionsUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const metadata =
      this.reflector.getAllAndOverride<SelfOrPermissionsMetadata>(
        SELF_OR_PERMISSIONS_KEY,
        [context.getHandler(), context.getClass()],
      );

    if (!metadata || metadata.permissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id as string | undefined;

    if (!userId) {
      throw new UnauthorizedException();
    }

    const resourceId = request.params?.[metadata.param] as string | undefined;

    if (resourceId !== undefined && resourceId === userId) {
      return true;
    }

    const userPermissions = await this.getUserPermissions.execute(userId);

    const allowed = metadata.permissions.every((permission) =>
      userPermissions.includes(permission),
    );

    if (!allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
