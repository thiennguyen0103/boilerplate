import type { User } from 'src/modules/users/domain/entities/user.entity';
import type { UserStatus } from 'src/modules/users/domain/enums/user-status.enum';

export interface CreateUserData {
  email: string;
  name: string;
  passwordHash: string | null;
  emailVerified?: boolean;
}

export interface UpdateUserData {
  name?: string;
}

export interface ListUsersParams {
  page: number;
  limit: number;
}

export interface ListUsersResult {
  items: User[];
  total: number;
}

export interface UserRepositoryPort {
  create(data: CreateUserData): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  existsByEmail(email: string): Promise<boolean>;
  list(params: ListUsersParams): Promise<ListUsersResult>;
  update(id: string, data: UpdateUserData): Promise<User | null>;
  markEmailVerified(id: string): Promise<User | null>;
  updatePasswordHash(id: string, passwordHash: string): Promise<User | null>;
  changeStatus(id: string, status: UserStatus): Promise<User | null>;
  delete(id: string): Promise<void>;
}
