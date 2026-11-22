import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Repository } from 'typeorm';

import {
  AuthTokenRecord,
  AuthTokenRepositoryPort,
  CreateAuthTokenData,
} from 'src/modules/auth/application/ports/auth-token.repository.port';
import { AuthTokenPurpose } from 'src/modules/auth/domain/enums/auth-token-purpose.enum';
import { AuthTokenOrmEntity } from '../entities/auth-token.orm-entity';

@Injectable()
export class AuthTokenRepository implements AuthTokenRepositoryPort {
  constructor(
    @InjectRepository(AuthTokenOrmEntity)
    private readonly repository: Repository<AuthTokenOrmEntity>,
  ) {}

  async create(data: CreateAuthTokenData): Promise<AuthTokenRecord> {
    const entity = this.repository.create({
      ...data,
      usedAt: null,
    });

    const saved = await this.repository.save(entity);

    return this.toRecord(saved);
  }

  async findValidByHash(
    tokenHash: string,
    purpose: AuthTokenPurpose,
    now: Date,
  ): Promise<AuthTokenRecord | null> {
    const entity = await this.repository.findOne({
      where: {
        tokenHash,
        purpose,
        usedAt: IsNull(),
        expiresAt: MoreThan(now),
      },
    });

    return entity ? this.toRecord(entity) : null;
  }

  async markUsed(id: string, usedAt: Date): Promise<boolean> {
    const result = await this.repository
      .createQueryBuilder()
      .update(AuthTokenOrmEntity)
      .set({ usedAt })
      .where('id = :id', { id })
      .andWhere('used_at IS NULL')
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async deleteUnusedByUserAndPurpose(
    userId: string,
    purpose: AuthTokenPurpose,
  ): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .delete()
      .from(AuthTokenOrmEntity)
      .where('user_id = :userId', { userId })
      .andWhere('purpose = :purpose', { purpose })
      .andWhere('used_at IS NULL')
      .execute();

    return result.affected ?? 0;
  }

  private toRecord(entity: AuthTokenOrmEntity): AuthTokenRecord {
    return {
      id: entity.id,
      userId: entity.userId,
      purpose: entity.purpose,
      tokenHash: entity.tokenHash,
      expiresAt: entity.expiresAt,
      usedAt: entity.usedAt,
      createdAt: entity.createdAt,
    };
  }
}
