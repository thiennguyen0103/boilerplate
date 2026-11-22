import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { GetAllRolesUseCase } from 'src/modules/authorization/application/use-cases/get-all-roles/get-all-roles.use-case';
import { PERMISSIONS } from 'src/modules/authorization/domain/constants/permissions';
import { Permissions } from 'src/modules/authorization/presentation/http/decorators/permissions.decorator';
import { RolesListResponseDto } from 'src/modules/authorization/presentation/http/dto/role-response.dto';
import { PermissionsGuard } from 'src/modules/authorization/presentation/http/guards/permissions.guard';
import { ErrorResponseDto } from 'src/shared/http/dto/error-response.dto';

@ApiTags('admin-roles')
@ApiBearerAuth()
@Controller('admin/roles')
@UseGuards(PermissionsGuard)
export class RolesController {
  constructor(private readonly getAllRoles: GetAllRolesUseCase) {}

  @Get()
  @Permissions(PERMISSIONS.ROLES_READ)
  @ApiOperation({
    summary: 'List roles',
    description: 'Requires roles:read',
  })
  @ApiOkResponse({ type: RolesListResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  async findAll(): Promise<RolesListResponseDto> {
    const roles = await this.getAllRoles.execute();

    return {
      data: roles.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
      })),
    };
  }
}
