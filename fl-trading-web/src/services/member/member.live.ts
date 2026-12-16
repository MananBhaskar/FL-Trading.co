import { IMemberService } from './member.service.interface';
import {
  ProfileResponse,
  DashboardResponse,
  UpdateProfileRequest,
  ProfileApprovalRequestPayload,
  ProfileApprovalResponse,
} from '@/types/member';
import { getBackendApiUrl } from '@/lib/backendUrl';
import { normalizeThrownError, parseFetchResponse } from '@/lib/errorUtils';

const getApiUrl = (path: string): string => getBackendApiUrl(path);

class MemberLiveService implements IMemberService {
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

  async getProfile(): Promise<ProfileResponse> {
    const endpoint = '/api/member/profile';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'GET',
        headers: this.getAuthHeaders(),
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
        error: normalizeThrownError(err, 'Network error fetching member profile.', endpoint),
      };
    }
  }

  async updateProfile(updates: UpdateProfileRequest): Promise<ProfileResponse> {
    const endpoint = '/api/member/profile';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updates),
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
        error: normalizeThrownError(err, 'Network error saving profile changes.', endpoint),
      };
    }
  }

  async requestProfileApproval(payload: ProfileApprovalRequestPayload): Promise<ProfileApprovalResponse> {
    const endpoint = '/api/member/profile/approval-request';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(payload),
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
        error: normalizeThrownError(err, 'Network error submitting profile approval request.', endpoint),
      };
    }
  }

  async getProfileApprovalRequests(): Promise<ProfileApprovalResponse> {
    const endpoint = '/api/member/profile/approval-request';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });
      const parsed = await parseFetchResponse(res, endpoint);
      const json = parsed.data || {};
      return {
        success: parsed.ok && Boolean(json.success),
        latestRequest: json.latestRequest || null,
        requests: Array.isArray(json.data) ? json.data : [],
        error: parsed.errorMessage || json.error,
      };
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Network error loading profile approval requests.', endpoint),
      };
    }
  }

  async getDashboardData(rank?: string): Promise<DashboardResponse> {
    const endpoint = rank ? `/api/member/dashboard?rank=${encodeURIComponent(rank)}` : '/api/member/dashboard';
    try {
      const res = await fetch(getApiUrl(endpoint), {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });
      const parsed = await parseFetchResponse(res, '/api/member/dashboard');
      return {
        ...(parsed.data || {}),
        success: parsed.ok,
        ...(parsed.errorMessage ? { error: parsed.errorMessage } : {}),
      };
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Network error connecting to dashboard data service.', '/api/member/dashboard'),
      };
    }
  }

  async uploadDocument(file: File, type: 'avatar' | 'pan' | 'aadhaar'): Promise<{ success: boolean; url?: string; error?: string }> {
    const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dmg9lwx9a').trim();
    const uploadPreset = (process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'ss-healthcare').trim();
    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', uploadPreset);
      formData.append('folder', `ss-healthcare/members/${type}`);

      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.secure_url) {
        return {
          success: false,
          error: data?.error?.message || `Document upload failed with status ${res.status}.`,
        };
      }
      return {
        success: true,
        url: data.secure_url,
      };
    } catch (err: any) {
      return {
        success: false,
        error: normalizeThrownError(err, 'Network error uploading document to Cloudinary.', endpoint),
      };
    }
  }
}

export const memberLiveService = new MemberLiveService();
