'use client';

import axios, { type InternalAxiosRequestConfig } from 'axios';

import { api } from './api-client';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  status: string;
  emailVerified: boolean;
  roles?: string[];
  permissions?: string[];
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

const ACCESS_TOKEN_SKEW_MS = 30_000;

// Access token lives in memory only. Refresh token is an HttpOnly cookie.
let accessToken: string | null = null;
let accessTokenExpiresAt = 0;
let restoring: Promise<AuthUser | null> | null = null;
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

export function getAccessToken(): string | null {
  return accessToken;
}

async function authenticate(
  path: string,
  body?: unknown,
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(path, body);
  rememberTokens(data);
  return data;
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

function rememberTokens(result: AuthResponse): void {
  accessToken = result.accessToken;
  accessTokenExpiresAt =
    Date.now() + Math.max(result.expiresIn, 1) * 1000 - ACCESS_TOKEN_SKEW_MS;
}

function clearMemory(): void {
  accessToken = null;
  accessTokenExpiresAt = 0;
}

function hasFreshAccessToken(): boolean {
  return Boolean(accessToken) && Date.now() < accessTokenExpiresAt;
}

export const authClient = {
  register(input: { email: string; password: string; name: string }) {
    return authenticate('/auth/register', input);
  },

  login(input: { email: string; password: string }) {
    return authenticate('/auth/login', input);
  },

  loginWithGoogle(idToken: string) {
    return authenticate('/auth/google', { idToken });
  },

  async refresh(): Promise<AuthResponse> {
    try {
      return await authenticate('/auth/refresh');
    } catch (error) {
      clearMemory();
      throw error;
    }
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
    clearMemory();
  },

  async me(): Promise<AuthUser> {
    const { data } = await api.get<{ data: AuthUser }>('/auth/me');
    return data.data;
  },

  restore(): Promise<AuthUser | null> {
    if (!restoring) {
      restoring = restoreSession().finally(() => {
        restoring = null;
      });
    }
    return restoring;
  },

  async requestEmailVerification(email: string): Promise<void> {
    await api.post('/auth/email/verification/request', { email });
  },

  async confirmEmailVerification(token: string): Promise<void> {
    await api.post('/auth/email/verification/confirm', { token });
  },

  async forgotPassword(email: string): Promise<void> {
    await api.post('/auth/password/forgot', { email });
  },

  async resetPassword(input: {
    token: string;
    password: string;
  }): Promise<void> {
    await api.post('/auth/password/reset', input);
  },
};

async function restoreSession(): Promise<AuthUser | null> {
  if (hasFreshAccessToken()) {
    try {
      return await authClient.me();
    } catch {
      clearMemory();
    }
  }
  try {
    const result = await authenticate('/auth/refresh');
    return result.user;
  } catch {
    clearMemory();
    return null;
  }
}
