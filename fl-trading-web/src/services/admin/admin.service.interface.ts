import {
  AdminMemberListResponse,
  AdminWithdrawalListResponse,
  AdminProcessWithdrawalPayload,
  AdminAuditLogListResponse,
  AdminRejectActivationPayload,
} from '@/types/admin';
import { ActivationRequestItem } from '@/types/activation';

export interface IAdminService {
  getMembers(params?: { search?: string; status?: string; page?: number; limit?: number }): Promise<AdminMemberListResponse>;
  updateMemberStatus(memberId: string, status: string): Promise<{ success: boolean; data?: any; error?: string }>;
  getWithdrawals(status?: string): Promise<AdminWithdrawalListResponse>;
  processWithdrawal(payload: AdminProcessWithdrawalPayload): Promise<{ success: boolean; message?: string; data?: any; error?: string }>;
  getAuditLogs(): Promise<AdminAuditLogListResponse>;
  getActivationRequests(status?: string): Promise<{ success: boolean; data: ActivationRequestItem[]; error?: string }>;
  approveActivation(requestId: string): Promise<{ success: boolean; message?: string; data?: any; error?: string }>;
  rejectActivation(payload: AdminRejectActivationPayload): Promise<{ success: boolean; message?: string; data?: any; error?: string }>;
}
