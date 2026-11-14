/**
 * Laravel 12 REST API Base Client
 * --------------------------------
 * Reads VITE_API_BASE_URL (e.g. https://api.numbernest.com).
 * Handles Sanctum Bearer tokens, standardized Laravel responses,
 * and typed error normalization with zero frontend business-logic simulation.
 */

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const SANCTUM_TOKEN_KEY = 'numbernest_sanctum_token';

export interface LaravelApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    timestamp?: string;
    apiVersion?: string;
  };
}

export interface LaravelPaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export class ApiRequestError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status = 500, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.errors = errors;
  }
}

export const getApiToken = (): string | null => {
  try {
    return localStorage.getItem(SANCTUM_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setApiToken = (token: string | null): void => {
  try {
    if (token) {
      localStorage.setItem(SANCTUM_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(SANCTUM_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

export const isBackendConfigured = (): boolean => Boolean(API_BASE_URL);

export async function apiRequest<T>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    signal?: AbortSignal;
  } = {}
): Promise<LaravelApiResponse<T>> {
  const { method = 'GET', body, signal } = options;

  if (!API_BASE_URL) {
    throw new ApiRequestError(
      'Backend API base URL (VITE_API_BASE_URL) is not configured yet.',
      503
    );
  }

  const token = getApiToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiRequestError(
      payload?.message || `Request failed with HTTP ${response.status}`,
      response.status,
      payload?.errors
    );
  }

  return payload as LaravelApiResponse<T>;
}
