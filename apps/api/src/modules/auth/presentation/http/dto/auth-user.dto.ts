import { ApiProperty } from '@nestjs/swagger';

import type { OAuthUser } from 'src/modules/auth/application/contracts/auth-result';
import { UserStatus } from 'src/modules/users/domain/enums/user-status.enum';

export class AuthUserDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'jane@example.com' })
  email!: string;

  @ApiProperty({ example: 'Jane Doe' })
  name!: string;

  @ApiProperty({ enum: UserStatus })
  status!: UserStatus;

  @ApiProperty()
  emailVerified!: boolean;

  static fromAuthUser(user: OAuthUser): AuthUserDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      status: user.status,
      emailVerified: user.emailVerified,
    };
  }
}
