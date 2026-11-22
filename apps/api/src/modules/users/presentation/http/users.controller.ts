import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { PERMISSIONS } from 'src/modules/authorization/domain/constants/permissions';
import { Permissions } from 'src/modules/authorization/presentation/http/decorators/permissions.decorator';
import { SelfOrPermissions } from 'src/modules/authorization/presentation/http/decorators/self-or-permissions.decorator';
import { PermissionsGuard } from 'src/modules/authorization/presentation/http/guards/permissions.guard';
import { SelfOrPermissionsGuard } from 'src/modules/authorization/presentation/http/guards/self-or-permissions.guard';
import { UsersService } from 'src/modules/users/application/services/users.service';
import { ErrorResponseDto } from 'src/shared/http/dto/error-response.dto';
import { PaginationQueryDto } from 'src/shared/http/dto/pagination-query.dto';
import { ChangeUserStatusDto } from './dto/change-user-status.dto';
import { CreateUserDto } from './dto/create-user.dto';
import {
  DataUserResponseDto,
  NullableDataUserResponseDto,
} from './dto/data-user-response.dto';
import { PaginatedUsersResponseDto } from './dto/paginated-users-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(PermissionsGuard, SelfOrPermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Permissions(PERMISSIONS.USERS_CREATE)
  @ApiOperation({
    summary: 'Create a user',
    description: 'Requires users:create',
  })
  @ApiCreatedResponse({ type: DataUserResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 409, type: ErrorResponseDto })
  async create(@Body() dto: CreateUserDto): Promise<DataUserResponseDto> {
    const user = await this.usersService.create({
      email: dto.email,
      name: dto.name,
    });

    return {
      data: UserResponseDto.fromDomain(user),
    };
  }

  @Get()
  @Permissions(PERMISSIONS.USERS_READ)
  @ApiOperation({
    summary: 'List users',
    description:
      'Requires users:read. Sorted by createdAt descending. Query: page (default 1), limit (default 20, max 100).',
  })
  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  async list(
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedUsersResponseDto> {
    const result = await this.usersService.list({
      page: query.page ?? 1,
      limit: query.limit ?? 20,
    });

    return {
      data: result.users.map((user) => UserResponseDto.fromDomain(user)),
      meta: result.meta,
    };
  }

  @Get(':id')
  @SelfOrPermissions(PERMISSIONS.USERS_READ)
  @ApiOperation({
    summary: 'Get a user by id',
    description: 'Self or users:read',
  })
  @ApiOkResponse({ type: DataUserResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async getById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<DataUserResponseDto> {
    const user = await this.usersService.findById(id);

    return {
      data: UserResponseDto.fromDomain(user),
    };
  }

  @Patch(':id')
  @SelfOrPermissions(PERMISSIONS.USERS_UPDATE)
  @ApiOperation({
    summary: 'Update a user profile',
    description: 'Self or users:update',
  })
  @ApiOkResponse({ type: NullableDataUserResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<NullableDataUserResponseDto> {
    const user = await this.usersService.updateProfile(id, { name: dto.name });

    return {
      data: user ? UserResponseDto.fromDomain(user) : null,
    };
  }

  @Patch(':id/status')
  @Permissions(PERMISSIONS.USERS_UPDATE)
  @ApiOperation({
    summary: 'Change a user status',
    description: 'Requires users:update',
  })
  @ApiOkResponse({ type: NullableDataUserResponseDto })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeUserStatusDto,
  ): Promise<NullableDataUserResponseDto> {
    const user = await this.usersService.changeStatus(id, dto.status);

    return {
      data: user ? UserResponseDto.fromDomain(user) : null,
    };
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.USERS_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a user',
    description: 'Requires users:delete',
  })
  @ApiNoContentResponse()
  @ApiResponse({ status: 401, type: ErrorResponseDto })
  @ApiResponse({ status: 403, type: ErrorResponseDto })
  @ApiResponse({ status: 404, type: ErrorResponseDto })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.usersService.delete(id);
  }
}
