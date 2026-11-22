import dataSource from '../typeorm/data-source';
import { SYSTEM_ROLES } from '../../modules/authorization/domain/constants/permissions';
import { RoleOrmEntity } from '../../modules/authorization/infrastructure/persistence/typeorm/entities/role.orm-entity';
import { UserRoleOrmEntity } from '../../modules/authorization/infrastructure/persistence/typeorm/entities/user-role.orm-entity';
import { UserOrmEntity } from '../../modules/users/infrastructure/persistence/typeorm/entities/user.orm-entity';

// Usage: pnpm admin:grant <email>
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email) {
    throw new Error('Usage: pnpm admin:grant <email>');
  }

  await dataSource.initialize();

  try {
    const user = await dataSource
      .getRepository(UserOrmEntity)
      .findOneBy({ email });

    if (!user) {
      throw new Error(`No user with email ${email}. Register first.`);
    }

    const role = await dataSource
      .getRepository(RoleOrmEntity)
      .findOneBy({ name: SYSTEM_ROLES.SUPER_ADMIN });

    if (!role) {
      throw new Error(
        'super_admin role is missing. Run pnpm seed:authorization.',
      );
    }

    await dataSource
      .createQueryBuilder()
      .insert()
      .into(UserRoleOrmEntity)
      .values({ userId: user.id, roleId: role.id, assignedBy: null })
      .orIgnore()
      .execute();

    // oxlint-disable-next-line no-console
    console.log(`Granted ${SYSTEM_ROLES.SUPER_ADMIN} to ${email}`);
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  // oxlint-disable-next-line no-console
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
