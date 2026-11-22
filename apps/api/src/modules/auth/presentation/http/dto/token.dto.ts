import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

/** Opaque auth tokens are 64 random bytes as base64url (~86 chars). */
const AUTH_TOKEN_MAX_LENGTH = 128;

export class TokenDto {
  @ApiProperty({ minLength: 1, maxLength: AUTH_TOKEN_MAX_LENGTH })
  @IsString()
  @MinLength(1)
  @MaxLength(AUTH_TOKEN_MAX_LENGTH)
  token!: string;
}
