import { IMemberService } from './member.service.interface';
import { 
  ProfileResponse, 
  DashboardResponse, 
  UpdateProfileRequest, 
  DashboardData,
  ProfileApprovalRequestPayload,
  ProfileApprovalResponse,
} from '@/types/member';
import { MOCK_DASHBOARD_DATA } from '@/mock/member.mock.data';
import { MOCK_SEED_MEMBERS } from '@/mock/auth.mock.data';
import { AssociateMember, ProfileChangeRequest } from '@/lib/db';

class MemberMockService implements IMemberService {
  private member: AssociateMember = { ...MOCK_SEED_MEMBERS[0] };
  private dashboardData: DashboardData = { ...MOCK_DASHBOARD_DATA };
  private approvalRequests: ProfileChangeRequest[] = [];

  async getProfile(): Promise<ProfileResponse> {
    await new Promise((r) => setTimeout(r, 150));
    return {
      success: true,
      data: { ...this.member },
    };
  }

  async updateProfile(_updates: UpdateProfileRequest): Promise<ProfileResponse> {
    await new Promise((r) => setTimeout(r, 150));
    return {
      success: false,
      error: 'Profile details are locked after registration. Please send a change request to Admin for approval.',
    };
  }

  async requestProfileApproval(payload: ProfileApprovalRequestPayload): Promise<ProfileApprovalResponse> {
    await new Promise((r) => setTimeout(r, 200));
    const req: ProfileChangeRequest = {
      id: `REQ-PROF-${Date.now().toString().slice(-6)}`,
      memberId: this.member.id,
      memberName: this.member.name,
      currentData: {
        name: this.member.name,
        phone: this.member.phone,
        email: this.member.email,
        address: { ...this.member.address },
      },
      requestedChanges: {
        name: payload.name,
        phone: payload.phone,
        email: payload.email || '',
        avatar: payload.avatar || '',
        address: {
          street: payload.address?.street || '',
          city: payload.address?.city || '',
          state: payload.address?.state || '',
          pincode: payload.address?.pincode || '',
        },
      },
      reason: payload.reason,
      status: 'PENDING_APPROVAL',
      submittedAt: new Date().toISOString(),
    };
    this.approvalRequests.unshift(req);
    return {
      success: true,
      message: 'Profile change request sent to Admin for approval.',
      data: req,
      latestRequest: req,
    };
  }

  async getProfileApprovalRequests(): Promise<ProfileApprovalResponse> {
    await new Promise((r) => setTimeout(r, 100));
    return {
      success: true,
      latestRequest: this.approvalRequests[0] || null,
      requests: [...this.approvalRequests],
    };
  }

  async getDashboardData(rank?: string): Promise<DashboardResponse> {
    await new Promise((r) => setTimeout(r, 200));
    if (rank) {
      this.member.rank = rank;
      this.dashboardData.member.rank = rank;
    }
    return {
      success: true,
      data: { ...this.dashboardData, member: { ...this.member } },
    };
  }

  async uploadDocument(file: File, type: 'avatar' | 'pan' | 'aadhaar'): Promise<{ success: boolean; url?: string; error?: string }> {
    await new Promise((r) => setTimeout(r, 250));
    const fakeUrl = URL.createObjectURL(file);
    if (type === 'avatar') {
      (this.member as any).avatar = fakeUrl;
    }
    return {
      success: true,
      url: fakeUrl,
    };
  }
}

export const memberMockService = new MemberMockService();
