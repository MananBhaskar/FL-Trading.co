import { AdminUser } from '../context/AdminContext';
import { getApiBase } from './tourService';

const getAuthHeaders = (isJson = true): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (typeof window !== 'undefined') {
    const token =
      localStorage.getItem('ssh_admin_token') ||
      localStorage.getItem('ssh_auth_token') ||
      localStorage.getItem('ssh_token') ||
      localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

const extractErr = (body: Record<string, unknown> | null, status: number): string => {
  if (body) {
    if (Array.isArray(body.message)) return String(body.message[0]);
    if (typeof body.error === 'string' && body.error) return body.error;
    if (typeof body.message === 'string' && body.message) return body.message;
  }
  return `Server responded with status ${status}`;
};

const normalizeAdminProfile = (raw: Record<string, unknown>): AdminUser => {
  const addr = (raw.address && typeof raw.address === 'object' ? raw.address : {}) as Record<string, unknown>;
  const rawPwd = raw.password ?? raw.plainPassword;
  const visiblePwd =
    typeof rawPwd === 'string' && rawPwd.trim() !== '' && !/^\$2[aby]\$\d{2}\$/.test(rawPwd)
      ? rawPwd
      : undefined;
  return {
    ...(raw.id !== undefined ? { id: String(raw.id) } : {}),
    email: String(raw.email || 'admin@sshealthcare.in'),
    name: String(raw.name || raw.fullName || 'Founder Desk'),
    role: String(raw.role || 'Super Admin • Founder Desk'),
    ...(visiblePwd ? { password: visiblePwd } : {}),
    ...(raw.phone || raw.mobile ? { phone: String(raw.phone || raw.mobile) } : {}),
    ...(raw.avatar ? { avatar: String(raw.avatar) } : {}),
    ...(raw.joinedDate || raw.createdAt
      ? {
          joinedDate: new Date(String(raw.joinedDate || raw.createdAt)).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })
        }
      : {}),
    address: {
      street: String(addr.street || addr.address || ''),
      city: String(addr.city || ''),
      state: String(addr.state || ''),
      pincode: String(addr.pincode || '')
    },
    loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  };
};

export interface AdminLoginResponse {
  success: boolean;
  statusCode?: number;
  message?: string;
  token?: string;
  admin?: AdminUser;
  error?: string;
}

export interface AdminProfileResponse {
  success: boolean;
  statusCode?: number;
  message?: string;
  data?: AdminUser;
  error?: string;
}

export interface AdminBasicResponse {
  success: boolean;
  statusCode?: number;
  message?: string;
  error?: string;
}

/**
 * Admin Authentication & Self-Profile Service
 * - POST /api/admin/auth/login
 * - GET  /api/admin/auth/me
 * - POST /api/admin/auth/logout
 * - GET  /api/admin/profile
 * - PUT  /api/admin/profile
 * - POST /api/admin/change-password
 */
export const adminAuthService = {
  async login(email: string, password: string): Promise<AdminLoginResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          error: extractErr(body, res.status)
        };
      }

      const dataObj = (body?.data && typeof body.data === 'object' ? body.data : body) as Record<string, unknown>;
      const token = String(
        dataObj.accessToken || dataObj.token || body?.accessToken || body?.token || ''
      );
      const rawAdmin = (dataObj.admin || dataObj.user || dataObj) as Record<string, unknown>;

      return {
        success: body?.success !== false,
        message: body?.message || 'Admin authenticated successfully',
        ...(token ? { token } : {}),
        admin: normalizeAdminProfile(rawAdmin)
      };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to connect to authentication server'
      };
    }
  },

  async getMe(): Promise<AdminProfileResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/auth/me`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { success: false, statusCode: res.status, error: extractErr(body, res.status) };
      }
      const raw = (body?.data?.admin || body?.data || body?.admin || body) as Record<string, unknown>;
      return { success: true, data: normalizeAdminProfile(raw) };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Failed to fetch session' };
    }
  },

  async logout(): Promise<AdminBasicResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(true)
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { success: false, statusCode: res.status, error: extractErr(body, res.status) };
      }
      return { success: true, message: body?.message };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Logout request failed' };
    }
  },

  async getProfile(): Promise<AdminProfileResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/profile`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { success: false, statusCode: res.status, error: extractErr(body, res.status) };
      }
      const raw = (body?.data || body) as Record<string, unknown>;
      return { success: true, data: normalizeAdminProfile(raw) };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Failed to fetch admin profile' };
    }
  },

  async updateProfile(updates: Partial<AdminUser>): Promise<AdminProfileResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          ...(updates.name !== undefined ? { name: updates.name } : {}),
          ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
          ...(updates.email !== undefined ? { email: updates.email } : {}),
          ...(updates.role !== undefined ? { role: updates.role } : {}),
          ...(updates.password !== undefined ? { password: updates.password } : {}),
          ...(updates.address !== undefined ? { address: updates.address } : {})
        })
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { success: false, statusCode: res.status, error: extractErr(body, res.status) };
      }
      const raw = (body?.data && typeof body.data === 'object' ? body.data : null) as Record<string, unknown> | null;
      return {
        success: true,
        message: body?.message || 'Admin profile updated successfully.',
        ...(raw ? { data: normalizeAdminProfile(raw) } : {})
      };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update admin profile' };
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<AdminBasicResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/change-password`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { success: false, statusCode: res.status, error: extractErr(body, res.status) };
      }
      return {
        success: body?.success !== false,
        message: body?.message || 'Password updated successfully.'
      };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Failed to change password' };
    }
  }
};
