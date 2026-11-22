import type { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';

export interface CreateAuthTokenData {
  id: string;
  userId: string;
  purpose: AuthTokenPurpose;
  tokenHash: string;
  expiresAt: Date;
}

export interface AuthTokenRecord {
  id: string;
  userId: string;
  purpose: AuthTokenPurpose;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface AuthTokenRepositoryPort {
  create(data: CreateAuthTokenData): Promise<AuthTokenRecord>;
  findValidByHash(
    tokenHash: string,
    purpose: AuthTokenPurpose,
    now: Date,
  ): Promise<AuthTokenRecord | null>;
  markUsed(id: string, usedAt: Date): Promise<boolean>;
  deleteUnusedByUserAndPurpose(
    userId: string,
    purpose: AuthTokenPurpose,
  ): Promise<number>;
}
