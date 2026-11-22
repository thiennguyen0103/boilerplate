import { Inject, Injectable } from '@nestjs/common';

import { RefreshSessionRepositoryPort } from 'src/modules/auth/application/ports/refresh-session.repository.port';
import { AUTH_TOKENS } from 'src/modules/auth/auth.tokens';
import type { UserSessionRevokerPort } from 'src/modules/users/application/ports/user-session-revoker.port';

@Injectable()
export class UserSessionRevokerAdapter implements UserSessionRevokerPort {
  constructor(
    @Inject(AUTH_TOKENS.REFRESH_SESSION_REPOSITORY)
    private readonly sessions: RefreshSessionRepositoryPort,
  ) {}

  async revokeAllForUser(userId: string): Promise<void> {
    await this.sessions.revokeAllByUserId(userId, new Date());
  }
}
