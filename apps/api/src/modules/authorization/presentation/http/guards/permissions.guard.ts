import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { GetUserPermissionsUseCase } from 'src/modules/authorization/application/use-cases/get-user-permissions/get-user-permissions.use-case';
import { PERMISSIONS_KEY } from 'src/modules/authorization/presentation/http/decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly getUserPermissions: GetUserPermissionsUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No permission metadata means the endpoint
    // is not protected by this guard.
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const userId = request.user?.id;

    if (!userId) {
      throw new UnauthorizedException();
    }

    const userPermissions = await this.getUserPermissions.execute(userId);

    const allowed = requiredPermissions.every((permission) =>
      userPermissions.includes(permission),
    );

    if (!allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
