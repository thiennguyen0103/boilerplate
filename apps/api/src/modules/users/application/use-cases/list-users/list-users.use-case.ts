import type { UserRepositoryPort } from 'src/modules/users/application/ports/user.repository.port';
import type { User } from 'src/modules/users/domain/entities/user.entity';

export interface ListUsersInput {
  page: number;
  limit: number;
}

export interface ListUsersOutput {
  users: User[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export class ListUsersUseCase {
  constructor(private readonly userRepository: UserRepositoryPort) {}

  async execute(input: ListUsersInput): Promise<ListUsersOutput> {
    const result = await this.userRepository.list({
      page: input.page,
      limit: input.limit,
    });

    return {
      users: result.items,
      meta: {
        page: input.page,
        limit: input.limit,
        total: result.total,
      },
    };
  }
}
