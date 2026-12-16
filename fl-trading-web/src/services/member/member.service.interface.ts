import { 
  ProfileResponse, 
  DashboardResponse, 
  UpdateProfileRequest,
  ProfileApprovalRequestPayload,
  ProfileApprovalResponse,
} from '@/types/member';

export interface IMemberService {
  getProfile(): Promise<ProfileResponse>;
  updateProfile(updates: UpdateProfileRequest): Promise<ProfileResponse>;
  requestProfileApproval(payload: ProfileApprovalRequestPayload): Promise<ProfileApprovalResponse>;
  getProfileApprovalRequests(): Promise<ProfileApprovalResponse>;
  getDashboardData(rank?: string): Promise<DashboardResponse>;
  uploadDocument?(file: File, type: 'avatar' | 'pan' | 'aadhaar'): Promise<{ success: boolean; url?: string; error?: string }>;
}
