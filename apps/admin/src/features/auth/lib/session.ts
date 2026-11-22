import axios, { type InternalAxiosRequestConfig } from 'axios';

import { api } from '@/lib/api-client';

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
};

type AuthResponse = {
  user: {
    id: string;
    email: string;
    name: string;
  };
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
};

/** Permissions that imply access to the admin app (beyond end-user profile/sessions). */
const ADMIN_APP_PERMISSIONS = new Set([
  'users:create',
  'users:read',
  'users:update',
  'users:delete',
  'roles:read',
  'roles:assign',
  'roles:assign-admin',
]);

const ACCESS_TOKEN_SKEW_MS = 30_000;

let accessToken: string | null = null;
let accessTokenExpiresAt = 0;
let currentUser: AdminUser | null = null;
let restoring: Promise<AdminUser | null> | null = null;
let refreshInFlight: Promise<string | null> | null = null;

type RetryableConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const config = error.config as RetryableConfig | undefined;
    if (!config || config._retry || config.url?.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    config._retry = true;
    const nextToken = await refreshAccessToken();
    if (!nextToken) {
      return Promise.reject(error);
    }

    config.headers.Authorization = `Bearer ${nextToken}`;
    return api.request(config);
  },
);

export function getCurrentUser(): AdminUser | null {
  return currentUser;
}

export function canAccessAdminApp(user: { permissions: string[] }): boolean {
  return user.permissions.some((permission) =>
    ADMIN_APP_PERMISSIONS.has(permission),
  );
}

export function ensureSession(): Promise<AdminUser | null> {
  if (hasFreshAccessToken() && currentUser) {
    return Promise.resolve(currentUser);
  }
  if (!restoring) {
    restoring = restore().finally(() => {
      restoring = null;
    });
  }
  return restoring;
}

export async function startSession(input: {
  email: string;
  password: string;
}): Promise<AdminUser> {
  await authenticate('/auth/login', input);
  try {
    currentUser = await fetchMe();
    if (!canAccessAdminApp(currentUser)) {
      await endSession();
      throw new Error('This account does not have admin access');
    }
    return currentUser;
  } catch (error) {
    clearMemory();
    throw error;
  }
}

export async function endSession(): Promise<void> {
  // Only clear memory after logout succeeds so a failed request cannot leave the
  // HttpOnly refresh cookie alive while the UI thinks the user is signed out.
  await api.post('/auth/logout');
  clearMemory();
}

async function restore(): Promise<AdminUser | null> {
  try {
    if (!hasFreshAccessToken()) {
      await authenticate('/auth/refresh');
    }
    currentUser = await fetchMe();
    if (!canAccessAdminApp(currentUser)) {
      await endSession();
      return null;
    }
    return currentUser;
  } catch {
    clearMemory();
    return null;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = authenticate('/auth/refresh')
      .then((result) => result.accessToken)
      .catch(() => {
        clearMemory();
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function authenticate(
  path: string,
  body?: unknown,
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(path, body);
  rememberTokens(data);
  return data;
}

async function fetchMe(): Promise<AdminUser> {
  const { data } = await api.get<{ data: AdminUser }>('/auth/me');
  return data.data;
}

function rememberTokens(result: AuthResponse): void {
  accessToken = result.accessToken;
  accessTokenExpiresAt =
    Date.now() + Math.max(result.expiresIn, 1) * 1000 - ACCESS_TOKEN_SKEW_MS;
}

function hasFreshAccessToken(): boolean {
  return Boolean(accessToken) && Date.now() < accessTokenExpiresAt;
}

function clearMemory(): void {
  accessToken = null;
  accessTokenExpiresAt = 0;
  currentUser = null;
}
