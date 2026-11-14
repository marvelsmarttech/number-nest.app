import { AuthSession, LoginHistoryItem, PrivacySettings, UserProfile } from '../types';

/**
 * Laravel 12 REST API (Sanctum / Fortify) Integration Layer
 * ---------------------------------------------------------
 * Set VITE_API_BASE_URL in .env (e.g. https://api.numbernest.com) to route
 * requests directly to your Laravel 12 backend. When unset, realistic mock
 * responses are returned so all flows work offline/in-preview.
 */

export const LARAVEL_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const LARAVEL_AUTH_ENDPOINTS = {
  register: '/api/v1/auth/register',
  login: '/api/v1/auth/login',
  logout: '/api/v1/auth/logout',
  forgotPassword: '/api/v1/auth/forgot-password',
  resetPassword: '/api/v1/auth/reset-password',
  verifyEmail: '/api/v1/auth/email/verify',
  resendVerificationEmail: '/api/v1/auth/email/verification-notification',
  verifyTwoFactor: '/api/v1/auth/two-factor-challenge',
  enableTwoFactor: '/api/v1/user/two-factor-authentication',
  disableTwoFactor: '/api/v1/user/two-factor-authentication',
  recoveryCodes: '/api/v1/user/two-factor-recovery-codes',
  oauthRedirect: (provider: 'google' | 'apple') => `/api/v1/auth/oauth/${provider}/redirect`,
  profile: '/api/v1/user/profile',
  changePassword: '/api/v1/user/password',
  sessions: '/api/v1/user/sessions',
  sessionTrust: (sessionId: string) => `/api/v1/user/sessions/${sessionId}/trust`,
  sessionRename: (sessionId: string) => `/api/v1/user/sessions/${sessionId}`,
  sessionRevoke: (sessionId: string) => `/api/v1/user/sessions/${sessionId}`,
  revokeOtherSessions: '/api/v1/user/sessions/others',
  loginHistory: '/api/v1/user/login-history',
  privacySettings: '/api/v1/user/privacy',
  exportUserData: '/api/v1/user/export',
  deleteAccount: '/api/v1/user/account',
} as const;

export interface LaravelApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    timestamp: string;
    apiVersion: string;
    mode: 'laravel_rest' | 'mock_sandbox';
  };
}

export interface AuthTokenPayload {
  token: string;
  tokenType: 'Bearer';
  expiresInSeconds: number;
  requiresTwoFactor: boolean;
  user?: Partial<UserProfile>;
}

const TOKEN_STORAGE_KEY = 'numbernest_sanctum_token';

export const getStoredSanctumToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredSanctumToken = (token: string | null): void => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_TOKEN_KEY_SAFE, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_TOKEN_KEY_SAFE);
    }
  } catch {
    // ignore storage quota errors
  }
};

const TOKEN_STORAGE_TOKEN_KEY_SAFE = TOKEN_STORAGE_KEY;

async function requestLaravel<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  body?: unknown,
  mockFactory?: () => T
): Promise<LaravelApiResponse<T>> {
  if (!LARAVEL_API_BASE_URL && mockFactory) {
    return {
      success: true,
      message: 'OK (Mock Sandbox)',
      data: mockFactory(),
      meta: {
        timestamp: new Date().toISOString(),
        apiVersion: 'v1',
        mode: 'mock_sandbox',
      },
    };
  }

  const token = getStoredSanctumToken();
  const response = await fetch(`${LARAVEL_API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => ({}));
    throw new Error(errPayload.message || `Laravel API Error (${response.status})`);
  }

  return response.json();
}

export const authApi = {
  login: (email: string, password: string, remember: boolean, requires2FA = false) =>
    requestLaravel<AuthTokenPayload>(
      LARAVEL_AUTH_ENDPOINTS.login,
      'POST',
      { email, password, remember, device_name: navigator.userAgent },
      () => {
        const token = `nest_pat_${Math.random().toString(36).slice(2, 14)}`;
        setStoredSanctumToken(token);
        return {
          token,
          tokenType: 'Bearer',
          expiresInSeconds: remember ? 2592000 : 86400,
          requiresTwoFactor: requires2FA,
        };
      }
    ),

  register: (name: string, email: string, password: string) =>
    requestLaravel<AuthTokenPayload>(
      LARAVEL_AUTH_ENDPOINTS.register,
      'POST',
      { name, email, password, password_confirmation: password },
      () => {
        const token = `nest_pat_${Math.random().toString(36).slice(2, 14)}`;
        setStoredSanctumToken(token);
        return {
          token,
          tokenType: 'Bearer',
          expiresInSeconds: 86400,
          requiresTwoFactor: false,
        };
      }
    ),

  logout: () =>
    requestLaravel<{ revoked: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.logout,
      'POST',
      {},
      () => {
        setStoredSanctumToken(null);
        return { revoked: true };
      }
    ),

  forgotPassword: (email: string) =>
    requestLaravel<{ sent: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.forgotPassword,
      'POST',
      { email },
      () => ({ sent: true })
    ),

  resetPassword: (email: string, token: string, password: string) =>
    requestLaravel<{ reset: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.resetPassword,
      'POST',
      { email, token, password, password_confirmation: password },
      () => ({ reset: true })
    ),

  verifyEmail: (code: string) =>
    requestLaravel<{ verified: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.verifyEmail,
      'POST',
      { code },
      () => ({ verified: code.length >= 4 })
    ),

  resendVerificationEmail: (email: string) =>
    requestLaravel<{ dispatched: boolean; cooldownSeconds: number }>(
      LARAVEL_AUTH_ENDPOINTS.resendVerificationEmail,
      'POST',
      { email },
      () => ({ dispatched: true, cooldownSeconds: 60 })
    ),

  verifyTwoFactor: (code: string, trustDevice: boolean) =>
    requestLaravel<{ verified: boolean; trustedDevice: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.verifyTwoFactor,
      'POST',
      { code, trust_device: trustDevice },
      () => ({ verified: true, trustedDevice: trustDevice })
    ),

  enableTwoFactor: (code: string) =>
    requestLaravel<{ enabled: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.enableTwoFactor,
      'POST',
      { code },
      () => ({ enabled: true })
    ),

  disableTwoFactor: () =>
    requestLaravel<{ enabled: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.disableTwoFactor,
      'DELETE',
      {},
      () => ({ enabled: false })
    ),

  changePassword: (currentPassword: string, newPassword: string) =>
    requestLaravel<{ updated: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.changePassword,
      'PUT',
      {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPassword,
      },
      () => ({ updated: true })
    ),

  updateProfile: (updates: Partial<UserProfile>) =>
    requestLaravel<Partial<UserProfile>>(
      LARAVEL_AUTH_ENDPOINTS.profile,
      'PATCH',
      updates,
      () => updates
    ),

  updatePrivacySettings: (settings: PrivacySettings) =>
    requestLaravel<PrivacySettings>(
      LARAVEL_AUTH_ENDPOINTS.privacySettings,
      'PATCH',
      settings,
      () => settings
    ),

  listSessions: (fallback: AuthSession[]) =>
    requestLaravel<AuthSession[]>(LARAVEL_AUTH_ENDPOINTS.sessions, 'GET', undefined, () => fallback),

  listLoginHistory: (fallback: LoginHistoryItem[]) =>
    requestLaravel<LoginHistoryItem[]>(
      LARAVEL_AUTH_ENDPOINTS.loginHistory,
      'GET',
      undefined,
      () => fallback
    ),

  deleteAccount: () =>
    requestLaravel<{ scheduledForDeletion: boolean }>(
      LARAVEL_AUTH_ENDPOINTS.deleteAccount,
      'DELETE',
      {},
      () => {
        setStoredSanctumToken(null);
        return { scheduledForDeletion: true };
      }
    ),
};
