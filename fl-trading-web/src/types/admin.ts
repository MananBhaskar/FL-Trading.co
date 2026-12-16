import { AssociateMember, AuditLog, ActivationRequest, EarningTransaction } from '@/lib/db';

export type AdminMemberItem = AssociateMember;

export interface AdminMemberListResponse {
  success: boolean;
  data: {
    members: AdminMemberItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export type AdminWithdrawalItem = EarningTransaction;

export interface AdminWithdrawalListResponse {
  success: boolean;
  data: AdminWithdrawalItem[];
  error?: string;
}

export interface AdminProcessWithdrawalPayload {
  transactionId: string;
  utr: string;
  adminId?: string;
}

export interface AdminAuditLogListResponse {
  success: boolean;
  data: AuditLog[];
  count: number;
  error?: string;
}

export interface AdminRejectActivationPayload {
  requestId: string;
  reason: string;
  adminId?: string;
}
