import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

/** Opaque auth tokens are 64 random bytes as base64url (~86 chars). */
const AUTH_TOKEN_MAX_LENGTH = 128;

export class ResetPasswordDto {
  @ApiProperty({ minLength: 1, maxLength: AUTH_TOKEN_MAX_LENGTH })
  @IsString()
  @MinLength(1)
  @MaxLength(AUTH_TOKEN_MAX_LENGTH)
  token!: string;

  @ApiProperty({ minLength: 8, maxLength: 72, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}
