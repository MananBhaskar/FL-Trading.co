import { IAuthService } from './auth.service.interface';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ChangePasswordRequest,
  ResetPasswordRequest,
  SponsorVerifyResponse,
  OtpResponse
} from '@/types/auth';
import { AssociateMember } from '@/lib/db';
import { getBackendApiUrl } from '@/lib/backendUrl';
import { normalizeThrownError, parseFetchResponse } from '@/lib/errorUtils';
import { verifyAdminCredentials, ADMIN_CONFIG } from '@/lib/adminAuth';

const getApiUrl = (path: string): string => getBackendApiUrl(path);

class AuthLiveService implements IAuthService {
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

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const endpoint = '/api/auth/login';
    const id = credentials.associateId?.trim();
    const phone = credentials.phone?.replace(/[^0-9]/g, '');
    const pass = credentials.password?.trim();
    const isLocalAdmin = verifyAdminCredentials(id || phone || credentials.email, pass);

    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      const data = parsed.data || {};
      const token = data.token || data.data?.accessToken;
      const member = data.member || data.data?.user;
      const isAdmin = Boolean(data.isAdmin || data.data?.isAdmin || member?.role === 'SUPER_ADMIN' || member?.role === 'ADMIN' || isLocalAdmin);
      const normalized: LoginResponse = {
        ...data,
        success: parsed.ok && Boolean(data.success !== false),
        token,
        member: member || (isAdmin ? (ADMIN_CONFIG.user as any) : undefined),
        isAdmin,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };

      if ((normalized.success || isLocalAdmin) && isAdmin) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ssh_admin_auth', 'true');
          localStorage.removeItem('ssh_isLoggedIn');
          if (token) localStorage.setItem('ssh_auth_token', token);
          const adminObj = member || ADMIN_CONFIG.user;
          localStorage.setItem('ssh_user', JSON.stringify(adminObj));
          localStorage.setItem('ssh_admin_user', JSON.stringify(adminObj));
        }
        return {
          ...normalized,
          success: true,
          isAdmin: true,
          member: member || (ADMIN_CONFIG.user as any),
          token: token || `admin_session_${Date.now()}`,
          message: normalized.message || 'Super Admin authorized! Redirecting to Admin Portal...',
        };
      }
      if (normalized.success && token && typeof window !== 'undefined') {
        localStorage.setItem('ssh_auth_token', token);
        if (member) {
          localStorage.setItem('ssh_user', JSON.stringify(member));
        }
        localStorage.setItem('ssh_isLoggedIn', 'true');
      }
      return normalized;
    } catch (err: any) {
      if (isLocalAdmin) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ssh_admin_auth', 'true');
          localStorage.removeItem('ssh_isLoggedIn');
          localStorage.setItem('ssh_admin_user', JSON.stringify(ADMIN_CONFIG.user));
        }
        return {
          success: true,
          message: 'Super Admin authorized! Redirecting to Admin Portal...',
          isAdmin: true,
          token: `admin_session_${Date.now()}`,
          member: ADMIN_CONFIG.user as any,
        };
      }
      return {
        success: false,
        error: normalizeThrownError(err, 'Unable to reach login service.', endpoint),
      };
    }
  }

  async register(formData: RegisterRequest): Promise<RegisterResponse> {
    const endpoint = '/api/auth/register';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      const data = parsed.data || {};
      const token = data.token || data.data?.accessToken;
      const member = data.member || data.data?.user;
      const normalized: RegisterResponse = {
        ...data,
        success: parsed.ok && Boolean(data.success !== false),
        token,
        member,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };

      if (normalized.success && token && typeof window !== 'undefined') {
        localStorage.setItem('ssh_auth_token', token);
        if (member) {
          localStorage.setItem('ssh_user', JSON.stringify(member));
        }
        localStorage.setItem('ssh_isLoggedIn', 'true');
      }
      return normalized;
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Unable to reach registration service.', endpoint),
      };
    }
  }

  async getMe(): Promise<{ success: boolean; member?: AssociateMember; error?: string; unauthorized?: boolean }> {
    const endpoint = '/api/auth/me';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      const data = parsed.data || {};
      return {
        ...data,
        success: parsed.ok && Boolean(data.success !== false),
        member: data.member || data.data?.member,
        unauthorized: res.status === 401,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Session expired or invalid.', endpoint),
      };
    }
  }

  async logout(): Promise<{ success: boolean; message?: string }> {
    try {
      await fetch(getApiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });
    } catch (e) {
      // Continue client cleanup even if network fails
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ssh_auth_token');
      localStorage.removeItem('ssh_isLoggedIn');
    }
    return { success: true, message: 'Logged out successfully' };
  }

  async changePassword(data: ChangePasswordRequest): Promise<{ success: boolean; message?: string; error?: string }> {
    const endpoint = '/api/auth/change-password';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      return {
        ...(parsed.data || {}),
        success: parsed.ok,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Failed to update password.', endpoint),
      };
    }
  }

  async resetPassword(data: ResetPasswordRequest): Promise<{ success: boolean; message?: string; error?: string }> {
    const endpoint = '/api/auth/reset-password';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      return {
        ...(parsed.data || {}),
        success: parsed.ok,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Failed to reset password.', endpoint),
      };
    }
  }

  async verifySponsor(code: string): Promise<SponsorVerifyResponse> {
    const endpoint = `/api/auth/sponsor/verify?code=${encodeURIComponent(code)}`;
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const parsed = await parseFetchResponse(res, '/api/auth/sponsor/verify');
      const data = parsed.data || {};
      return {
        ...data,
        success: parsed.ok && Boolean(data.success !== false),
        valid: Boolean(parsed.ok && data.valid),
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        valid: false,
        error: normalizeThrownError(err, 'Failed to verify sponsor code.', '/api/auth/sponsor/verify'),
      };
    }
  }

  async sendOtp(phone: string): Promise<OtpResponse> {
    const endpoint = '/api/auth/send-otp';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      return {
        ...(parsed.data || {}),
        success: parsed.ok,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        message: 'Network error sending OTP',
        error: normalizeThrownError(err, 'Unable to send OTP.', endpoint),
      };
    }
  }

  async verifyOtp(phone: string, otp: string): Promise<{ success: boolean; valid: boolean; error?: string }> {
    const endpoint = '/api/auth/verify-otp';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      const data = parsed.data || {};
      return {
        ...data,
        success: parsed.ok,
        valid: Boolean(parsed.ok && data.valid),
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        valid: false,
        error: normalizeThrownError(err, 'Error verifying OTP.', endpoint),
      };
    }
  }
}

export const authLiveService = new AuthLiveService();
