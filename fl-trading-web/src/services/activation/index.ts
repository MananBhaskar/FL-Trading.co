// Activation Service Factory - Mock vs Live Switching
import { IActivationService } from './activation.service.interface';
import { activationMockService } from './activation.mock';
import { activationLiveService } from './activation.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const activationService: IActivationService = {
  createRazorpayOrder: (amount, memberId) => (isMockMode() ? activationMockService.createRazorpayOrder(amount, memberId) : activationLiveService.createRazorpayOrder(amount, memberId)),
  verifyPayment: (data) => (isMockMode() ? activationMockService.verifyPayment(data) : activationLiveService.verifyPayment(data)),
  getPendingRequests: () => (isMockMode() ? activationMockService.getPendingRequests() : activationLiveService.getPendingRequests()),
  approveRequest: (requestId, adminId) => (isMockMode() ? activationMockService.approveRequest(requestId, adminId) : activationLiveService.approveRequest(requestId, adminId)),
};

export * from './activation.service.interface';
export { activationMockService, activationLiveService };
