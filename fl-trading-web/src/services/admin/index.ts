import { IAdminService } from './admin.service.interface';
import { adminMockService } from './admin.mock';
import { adminLiveService } from './admin.live';
import { apiClient } from '@/services/apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const adminService: IAdminService = {
  getMembers: (params) => (isMockMode() ? adminMockService.getMembers(params) : adminLiveService.getMembers(params)),
  updateMemberStatus: (memberId, status) => (isMockMode() ? adminMockService.updateMemberStatus(memberId, status) : adminLiveService.updateMemberStatus(memberId, status)),
  getWithdrawals: (status) => (isMockMode() ? adminMockService.getWithdrawals(status) : adminLiveService.getWithdrawals(status)),
  processWithdrawal: (payload) => (isMockMode() ? adminMockService.processWithdrawal(payload) : adminLiveService.processWithdrawal(payload)),
  getAuditLogs: () => (isMockMode() ? adminMockService.getAuditLogs() : adminLiveService.getAuditLogs()),
  getActivationRequests: (status) => (isMockMode() ? adminMockService.getActivationRequests(status) : adminLiveService.getActivationRequests(status)),
  approveActivation: (requestId) => (isMockMode() ? adminMockService.approveActivation(requestId) : adminLiveService.approveActivation(requestId)),
  rejectActivation: (payload) => (isMockMode() ? adminMockService.rejectActivation(payload) : adminLiveService.rejectActivation(payload)),
};

export * from './admin.service.interface';
export { adminMockService, adminLiveService };
