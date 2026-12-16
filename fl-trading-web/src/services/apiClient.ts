/**
 * SS Healthcare Centralized API Client
 * Standardizes fetch requests, authorization token injection, error handling,
 * and environment-based mock/live switching.
 */

import { getBackendBaseUrl } from '@/lib/backendUrl';
import { normalizeThrownError, parseFetchResponse } from '@/lib/errorUtils';

export interface ApiClientOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
}

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number = 500, data: any = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '') {
    this.baseUrl = (baseUrl || getBackendBaseUrl()).replace(/\/+$/, '');
  }

  isMockMode(): boolean {
    if (typeof window !== 'undefined') {
      const override = localStorage.getItem('ssh_use_mock_api');
      if (override !== null) return override === 'true';
    }
    return process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';
  }

  private getAuthHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('ssh_auth_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  async request<T = any>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
    const { params, headers, skipAuth, ...customConfig } = options;

    let url = `${this.baseUrl}${endpoint}`;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          searchParams.append(key, String(val));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    const baseHeaders: HeadersInit = skipAuth
      ? { 'Content-Type': 'application/json' }
      : this.getAuthHeaders();

    const config: RequestInit = {
      ...customConfig,
      headers: {
        ...baseHeaders,
        ...(headers || {}),
      },
    };

    try {
      const response = await fetch(url, config);
      const parsed = await parseFetchResponse<T>(response, endpoint);

      if (!response.ok) {
        throw new ApiError(
          parsed.errorMessage || `Request failed on ${endpoint} (HTTP ${response.status})`,
          response.status,
          parsed.data
        );
      }

      const rawData: any = parsed.data;
      if (rawData && typeof rawData === 'object' && rawData.success === false && !rawData.error && parsed.errorMessage) {
        return { ...rawData, error: parsed.errorMessage } as T;
      }

      return rawData as T;
    } catch (err: any) {
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError(
        normalizeThrownError(err, `Unable to reach backend (${endpoint}).`, endpoint),
        0,
        null
      );
    }
  }

  get<T = any>(endpoint: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(endpoint, { cache: 'no-store', ...options, method: 'GET' });
  }

  post<T = any>(endpoint: string, body?: any, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T = any>(endpoint: string, body?: any, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T = any>(endpoint: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
