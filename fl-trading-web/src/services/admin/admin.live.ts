import { IAdminService } from './admin.service.interface';
import {
  AdminMemberListResponse,
  AdminWithdrawalListResponse,
  AdminProcessWithdrawalPayload,
  AdminAuditLogListResponse,
  AdminRejectActivationPayload,
} from '@/types/admin';
import { apiClient } from '@/services/apiClient';

export class AdminLiveService implements IAdminService {
  async getMembers(params?: { search?: string; status?: string; page?: number; limit?: number }): Promise<AdminMemberListResponse> {
    const res = await apiClient.get<AdminMemberListResponse>('/api/admin/members', { params });
    return res;
  }

  async updateMemberStatus(memberId: string, status: string) {
    const res = await apiClient.put<{ success: boolean; data?: any; error?: string }>(
      `/api/admin/members/${memberId}/status`,
      { status }
    );
    return res;
  }

  async getWithdrawals(status?: string): Promise<AdminWithdrawalListResponse> {
    const res = await apiClient.get<AdminWithdrawalListResponse>('/api/admin/withdrawals', {
      params: status ? { status } : undefined,
    });
    return res;
  }

  async processWithdrawal(payload: AdminProcessWithdrawalPayload) {
    const res = await apiClient.post<{ success: boolean; message?: string; data?: any; error?: string }>(
      '/api/admin/withdrawals/process',
      payload
    );
    return res;
  }

  async getAuditLogs(): Promise<AdminAuditLogListResponse> {
    const res = await apiClient.get<AdminAuditLogListResponse>('/api/admin/audit-logs');
    return res;
  }

  async getActivationRequests(status?: string) {
    const res = await apiClient.get<{ success: boolean; data: any[]; error?: string }>(
      '/api/admin/activation/requests',
      { params: status ? { status } : undefined }
    );
    return res;
  }

  async approveActivation(requestId: string) {
    const res = await apiClient.post<{ success: boolean; message?: string; data?: any; error?: string }>(
      '/api/admin/activation/approve',
      { requestId }
    );
    return res;
  }

  async rejectActivation(payload: AdminRejectActivationPayload) {
    const res = await apiClient.post<{ success: boolean; message?: string; data?: any; error?: string }>(
      '/api/admin/activation/reject',
      payload
    );
    return res;
  }
}

export const adminLiveService = new AdminLiveService();
