import { AdminSession } from '../types/admin';

/**
 * Laravel 12 Admin REST API Adapter
 * ---------------------------------
 * Completely isolated from the customer-facing authApi.ts.
 * Uses dedicated /api/v1/admin/* guards and admin Sanctum tokens.
 */

export const LARAVEL_ADMIN_API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const LARAVEL_ADMIN_ENDPOINTS = {
  login: '/api/v1/admin/login',
  logout: '/api/v1/admin/logout',
  forgotPassword: '/api/v1/admin/forgot-password',
  resetPassword: '/api/v1/admin/reset-password',
  me: '/api/v1/admin/me',
  dashboardStats: '/api/v1/admin/dashboard/stats',
  users: '/api/v1/admin/users',
  userStatus: (id: string) => `/api/v1/admin/users/${id}/status`,
  numbers: '/api/v1/admin/numbers',
  numbersBulkUpload: '/api/v1/admin/numbers/bulk-upload',
  countries: '/api/v1/admin/countries',
  services: '/api/v1/admin/services',
  providers: '/api/v1/admin/providers',
  providerHealth: (id: string) => `/api/v1/admin/providers/${id}/health-check`,
  payments: '/api/v1/admin/payments',
  paymentApprove: (id: string) => `/api/v1/admin/payments/${id}/decision`,
  referrals: '/api/v1/admin/referrals',
  coupons: '/api/v1/admin/coupons',
  tickets: '/api/v1/admin/support/tickets',
  ticketReply: (id: string) => `/api/v1/admin/support/tickets/${id}/reply`,
  ticketNotes: (id: string) => `/api/v1/admin/support/tickets/${id}/notes`,
  cms: '/api/v1/admin/cms',
  reports: '/api/v1/admin/reports',
  logs: '/api/v1/admin/logs',
} as const;

const ADMIN_SESSION_STORAGE_KEY = 'numbernest_admin_session_v1';

export const getStoredAdminSession = (): AdminSession | null => {
  try {
    const raw =
      localStorage.getItem(ADMIN_SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed?.token || (parsed.expiresAt && Date.now() > parsed.expiresAt)) {
      clearStoredAdminSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const saveStoredAdminSession = (session: AdminSession): void => {
  try {
    const payload = JSON.stringify(session);
    if (session.rememberMe) {
      localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, payload);
      sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } else {
      sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, payload);
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

export const clearStoredAdminSession = (): void => {
  try {
    localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
};

export const adminApi = {
  async login(email: string, password: string, rememberMe: boolean): Promise<AdminSession> {
    if (LARAVEL_ADMIN_API_BASE) {
      const res = await fetch(`${LARAVEL_ADMIN_API_BASE}${LARAVEL_ADMIN_ENDPOINTS.login}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, password, remember: rememberMe }),
      });
      if (!res.ok) throw new Error('Invalid administrator credentials');
      const json = await res.json();
      saveStoredAdminSession(json.data);
      return json.data;
    }

    // Mock sandbox authentication
    await new Promise((r) => setTimeout(r, 350));
    const session: AdminSession = {
      token: 'adm_sanctum_' + Math.random().toString(36).substring(2, 14),
      expiresAt: Date.now() + (rememberMe ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 8),
      rememberMe,
      admin: {
        id: 'adm_root_01',
        name: 'Marcus Vance',
        email: email.trim(),
        role: 'Super Admin',
        avatarInitials: 'MV',
        lastLoginAt: 'Just now',
        lastLoginIp: '198.51.100.42',
        twoFactorEnabled: true,
      },
    };
    saveStoredAdminSession(session);
    return session;
  },

  async forgotPassword(email: string): Promise<{ sent: boolean }> {
    await new Promise((r) => setTimeout(r, 300));
    void email;
    return { sent: true };
  },

  async resetPassword(email: string, token: string, password: string): Promise<{ reset: boolean }> {
    await new Promise((r) => setTimeout(r, 350));
    void email;
    void token;
    void password;
    return { reset: true };
  },

  async logout(): Promise<void> {
    clearStoredAdminSession();
  },
};
