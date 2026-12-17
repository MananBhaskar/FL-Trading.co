import { IAdminService } from './admin.service.interface';
import {
  AdminMemberListResponse,
  AdminWithdrawalListResponse,
  AdminProcessWithdrawalPayload,
  AdminAuditLogListResponse,
  AdminRejectActivationPayload,
} from '@/types/admin';
import { MOCK_ADMIN_AUDIT_LOGS, MOCK_ADMIN_WITHDRAWALS } from '@/mock/admin.mock.data';

export class AdminMockService implements IAdminService {
  async getMembers(params?: { search?: string; status?: string; page?: number; limit?: number }): Promise<AdminMemberListResponse> {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      data: {
        members: [
          {
            id: 'FLT-849204',
            name: 'Pooja Sharma',
            email: 'pooja.sharma@example.com',
            phone: '+91 62848 34343',
            gender: 'Female',
            rank: 'Star',
            level: 1,
            sponsorId: 'FLT-10001',
            sponsorName: 'FL Trading.co (Founder Desk)',
            directCount: 5,
            teamSize: 31,
            bvPoints: 100,
            joinedDate: '12 Oct 2024',
            isActivated: true,
            status: 'Active',
            pan: 'ABCPS1234F',
            aadhaar: 'XXXX-XXXX-8921',
            kycVerified: true,
            bankDetails: {
              account: '912384729103',
              ifsc: 'HDFC0001234',
              bankName: 'HDFC Bank',
              holderName: 'Pooja Sharma',
              upi: 'pooja@okhdfcbank',
            },
            address: {
              street: 'Flat 402, Green Valley Apartments',
              city: 'Chandigarh',
              state: 'Punjab',
              pincode: '160018',
            },
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };
  }

  async updateMemberStatus(memberId: string, status: string) {
    await new Promise(r => setTimeout(r, 100));
    return { success: true, data: { id: memberId, status } };
  }

  async getWithdrawals(status?: string): Promise<AdminWithdrawalListResponse> {
    await new Promise(r => setTimeout(r, 100));
    return { success: true, data: [...MOCK_ADMIN_WITHDRAWALS] };
  }

  async processWithdrawal(payload: AdminProcessWithdrawalPayload) {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      message: `Withdrawal ${payload.transactionId} marked settled with UTR ${payload.utr}`,
      data: { id: payload.transactionId, status: 'Settled', utr: payload.utr },
    };
  }

  async getAuditLogs(): Promise<AdminAuditLogListResponse> {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      data: [...MOCK_ADMIN_AUDIT_LOGS],
      count: MOCK_ADMIN_AUDIT_LOGS.length,
    };
  }

  async getActivationRequests(status?: string) {
    await new Promise(r => setTimeout(r, 100));
    return { success: true, data: [] };
  }

  async approveActivation(requestId: string) {
    await new Promise(r => setTimeout(r, 100));
    return { success: true, message: `Request ${requestId} approved` };
  }

  async rejectActivation(payload: AdminRejectActivationPayload) {
    await new Promise(r => setTimeout(r, 100));
    return { success: true, message: `Request ${payload.requestId} rejected: ${payload.reason}` };
  }
}

export const adminMockService = new AdminMockService();
