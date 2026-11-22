import { ForbiddenException, UnauthorizedException } from '@nestjs/common';

import { SelfOrPermissionsGuard } from './self-or-permissions.guard';

describe('SelfOrPermissionsGuard', () => {
  const getUserPermissions = {
    execute: jest.fn(),
  };

  const reflector = {
    getAllAndOverride: jest.fn(),
  };

  let guard: SelfOrPermissionsGuard;

  beforeEach(() => {
    jest.clearAllMocks();

    guard = new SelfOrPermissionsGuard(
      reflector as never,
      getUserPermissions as never,
    );
  });

  const createContext = (options?: {
    user?: { id: string };
    params?: Record<string, string>;
  }) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          user: options?.user,
          params: options?.params ?? {},
        }),
      }),
      getHandler: jest.fn(),
      getClass: jest.fn(),
    }) as never;

  it('should allow when no self-or metadata is set', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    await expect(
      guard.canActivate(createContext({ user: { id: 'user-1' } })),
    ).resolves.toBe(true);

    expect(getUserPermissions.execute).not.toHaveBeenCalled();
  });

  it('should throw 401 when user is missing', async () => {
    reflector.getAllAndOverride.mockReturnValue({
      permissions: ['users:read'],
      param: 'id',
    });

    await expect(guard.canActivate(createContext())).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should allow when the authenticated user matches the route param', async () => {
    reflector.getAllAndOverride.mockReturnValue({
      permissions: ['users:read'],
      param: 'id',
    });

    await expect(
      guard.canActivate(
        createContext({
          user: { id: 'user-1' },
          params: { id: 'user-1' },
        }),
      ),
    ).resolves.toBe(true);

    expect(getUserPermissions.execute).not.toHaveBeenCalled();
  });

  it('should allow a different user who has the required permission', async () => {
    reflector.getAllAndOverride.mockReturnValue({
      permissions: ['users:read'],
      param: 'id',
    });

    getUserPermissions.execute.mockResolvedValue(['users:read']);

    await expect(
      guard.canActivate(
        createContext({
          user: { id: 'admin-1' },
          params: { id: 'user-1' },
        }),
      ),
    ).resolves.toBe(true);

    expect(getUserPermissions.execute).toHaveBeenCalledWith('admin-1');
  });

  it('should throw 403 when a different user lacks permission', async () => {
    reflector.getAllAndOverride.mockReturnValue({
      permissions: ['users:read'],
      param: 'id',
    });

    getUserPermissions.execute.mockResolvedValue([]);

    await expect(
      guard.canActivate(
        createContext({
          user: { id: 'user-2' },
          params: { id: 'user-1' },
        }),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should use a custom param name when configured', async () => {
    reflector.getAllAndOverride.mockReturnValue({
      permissions: ['users:update'],
      param: 'userId',
    });

    await expect(
      guard.canActivate(
        createContext({
          user: { id: 'user-1' },
          params: { userId: 'user-1' },
        }),
      ),
    ).resolves.toBe(true);

    expect(getUserPermissions.execute).not.toHaveBeenCalled();
  });
});
