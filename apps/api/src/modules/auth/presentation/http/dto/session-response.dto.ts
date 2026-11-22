import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import type { UserSessionDto } from 'src/modules/auth/application/use-cases/list-sessions/list-sessions.use-case';

export class SessionResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  userAgent!: string | null;

  @ApiPropertyOptional({ nullable: true, type: String })
  ipAddress!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiPropertyOptional({ nullable: true, type: String, format: 'date-time' })
  lastUsedAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time' })
  expiresAt!: Date;

  @ApiProperty()
  isCurrent!: boolean;

  static fromSession(session: UserSessionDto): SessionResponseDto {
    return {
      id: session.id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt,
      lastUsedAt: session.lastUsedAt,
      expiresAt: session.expiresAt,
      isCurrent: session.isCurrent,
    };
  }
}

export class DataSessionsResponseDto {
  @ApiProperty({ type: [SessionResponseDto] })
  data!: SessionResponseDto[];
}

export class RevokedCountDto {
  @ApiProperty({ example: 2 })
  revokedCount!: number;
}

export class DataRevokedCountResponseDto {
  @ApiProperty({ type: RevokedCountDto })
  data!: RevokedCountDto;
}
