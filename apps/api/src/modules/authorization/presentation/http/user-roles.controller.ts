import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { AssignRoleUseCase } from 'src/modules/authorization/application/use-cases/assign-role/assign-role.use-case';
import { GetUserPermissionsUseCase } from 'src/modules/authorization/application/use-cases/get-user-permissions/get-user-permissions.use-case';
import { GetUserRolesUseCase } from 'src/modules/authorization/application/use-cases/get-user-roles/get-user-roles.use-case';
import { RemoveRoleUseCase } from 'src/modules/authorization/application/use-cases/remove-role/remove-role.use-case';
import { PERMISSIONS } from 'src/modules/authorization/domain/constants/permissions';
import { CurrentUser } from 'src/modules/auth/presentation/http/decorators/current-user.decorator';
import { AuthenticatedUser } from 'src/modules/auth/presentation/http/guards/access-token.guard';
import { Permissions } from 'src/modules/authorization/presentation/http/decorators/permissions.decorator';
import { AssignRoleDto } from 'src/modules/authorization/presentation/http/dto/assign-role.dto';
import {
  PermissionsListResponseDto,
  UserRolesListResponseDto,
} from 'src/modules/authorization/presentation/http/dto/role-response.dto';
import { PermissionsGuard } from 'src/modules/authorization/presentation/http/guards/permissions.guard';
import { ErrorResponseDto } from 'src/shared/http/dto/error-response.dto';
import { SuccessResponseDto } from 'src/shared/http/dto/success-response.dto';

@ApiTags('admin-user-roles')
@ApiBearerAuth()
@Controller('admin/users/:userId')
@UseGuards(PermissionsGuard)
export class UserRolesController {
  constructor(
    private readonly assignRole: AssignRoleUseCase,
    private readonly removeRole: RemoveRoleUseCase,
    private readonly getUserRoles: GetUserRolesUseCase,
    private readonly getUserPermissions: GetUserPermissionsUseCase,
  ) {}

  @Get('roles')
  @Permissions(PERMISSIONS.ROLES_READ)
  @ApiOperation({
    summary: 'List roles for a user',
    description: 'Requires roles:read',
  })
  @ApiOkResponse({ type: UserRolesListResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  async getRoles(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<UserRolesListResponseDto> {
    const roles = await this.getUserRoles.execute(userId);

    return {
      data: roles.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
      })),
    };
  }

  @Get('permissions')
  @Permissions(PERMISSIONS.ROLES_READ)
  @ApiOperation({
    summary: 'List permissions for a user',
    description: 'Requires roles:read',
  })
  @ApiOkResponse({ type: PermissionsListResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  async getPermissions(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<PermissionsListResponseDto> {
    const permissions = await this.getUserPermissions.execute(userId);

    return {
      data: permissions,
    };
  }

  @Post('roles')
  @Permissions(PERMISSIONS.ROLES_ASSIGN)
  @ApiOperation({
    summary: 'Assign a role to a user',
    description: 'Requires roles:assign (plus role-assignment policy)',
  })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async assign(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: AssignRoleDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<SuccessResponseDto> {
    await this.assignRole.execute({
      userId,
      roleId: dto.roleId,
      actorId: actor.id,
    });

    return {
      success: true,
    };
  }

  @Delete('roles/:roleId')
  @Permissions(PERMISSIONS.ROLES_ASSIGN)
  @ApiOperation({
    summary: 'Remove a role from a user',
    description: 'Requires roles:assign (plus role-assignment policy)',
  })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async remove(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<SuccessResponseDto> {
    await this.removeRole.execute({
      userId,
      roleId,
      actorId: actor.id,
    });

    return {
      success: true,
    };
  }
}
