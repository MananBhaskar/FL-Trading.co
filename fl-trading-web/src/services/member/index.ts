import { IMemberService } from './member.service.interface';
import { memberMockService } from './member.mock';
import { memberLiveService } from './member.live';

const isMockMode = (): boolean => {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem('ssh_use_mock_api');
    if (override !== null) return override === 'true';
  }
  return process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';
};

export const memberService: IMemberService = {
  getProfile: () => (isMockMode() ? memberMockService.getProfile() : memberLiveService.getProfile()),
  updateProfile: (updates) => (isMockMode() ? memberMockService.updateProfile(updates) : memberLiveService.updateProfile(updates)),
  requestProfileApproval: (payload) => (isMockMode() ? memberMockService.requestProfileApproval(payload) : memberLiveService.requestProfileApproval(payload)),
  getProfileApprovalRequests: () => (isMockMode() ? memberMockService.getProfileApprovalRequests() : memberLiveService.getProfileApprovalRequests()),
  getDashboardData: (rank) => (isMockMode() ? memberMockService.getDashboardData(rank) : memberLiveService.getDashboardData(rank)),
  uploadDocument: (file, type) => (isMockMode() ? memberMockService.uploadDocument?.(file, type)! : memberLiveService.uploadDocument?.(file, type)!),
};

export { memberMockService, memberLiveService };
