import { getBackendApiUrl } from './backendUrl';
import { normalizeThrownError, parseFetchResponse } from './errorUtils';

// FL Trading.co API Service Layer
// Communicates with Next.js App Router API endpoints

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  token?: string;
  member?: any;
}

const getAuthHeaders = (): HeadersInit => {
  if (typeof window === 'undefined') return { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('ssh_auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const getApiUrl = (path: string): string => getBackendApiUrl(path);

async function requestJson(
  path: string,
  options: RequestInit,
  fallbackError: string
): Promise<ApiResponse> {
  try {
    const res = await fetch(getApiUrl(path), options);
    const parsed = await parseFetchResponse(res, path.split('?')[0]);
    return {
      ...(parsed.data || {}),
      success: parsed.ok,
      ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
    };
  } catch (err: any) {
    return {
      success: false,
      error: normalizeThrownError(err, fallbackError, path.split('?')[0]),
    };
  }
}

export const api = {
  // Authentication
  async login(credentials: { associateId?: string; phone?: string; password?: string }): Promise<ApiResponse> {
    return requestJson('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    }, 'Network error during login');
  },

  async register(formData: any): Promise<ApiResponse> {
    return requestJson('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    }, 'Network error during registration');
  },

  async getMe(): Promise<ApiResponse> {
    return requestJson('/api/auth/me', {
      method: 'GET',
      headers: getAuthHeaders(),
    }, 'Session expired or invalid');
  },

  async logout(): Promise<ApiResponse> {
    try {
      const res = await fetch(getApiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const parsed = await parseFetchResponse(res, '/api/auth/logout');
      return parsed.data || { success: true };
    } catch {
      return { success: true };
    }
  },

  // Member Endpoints
  async getDashboardData(rank?: string): Promise<ApiResponse> {
    const path = rank ? `/api/member/dashboard?rank=${encodeURIComponent(rank)}` : '/api/member/dashboard';
    return requestJson(path, { headers: getAuthHeaders() }, 'Failed to fetch dashboard data');
  },

  async getTeamData(): Promise<ApiResponse> {
    return requestJson('/api/member/team', { headers: getAuthHeaders() }, 'Failed to fetch team data');
  },

  async getEarningsData(): Promise<ApiResponse> {
    return requestJson('/api/member/earnings', { headers: getAuthHeaders() }, 'Failed to fetch earnings data');
  },

  async getProfile(): Promise<ApiResponse> {
    return requestJson('/api/member/profile', { headers: getAuthHeaders() }, 'Failed to fetch profile');
  },

  async updateProfile(updates: any): Promise<ApiResponse> {
    return requestJson('/api/member/profile', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    }, 'Failed to update profile');
  },

  async getProducts(): Promise<ApiResponse> {
    return requestJson('/api/member/products', { headers: getAuthHeaders() }, 'Failed to fetch products');
  },

  async requestWithdrawal(amount: number, mode: string = 'UPI'): Promise<ApiResponse> {
    return requestJson('/api/member/withdraw', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ amount, mode }),
    }, 'Failed to submit withdrawal request');
  },
};
