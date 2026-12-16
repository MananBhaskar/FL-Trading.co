// Activation & Payment Live Service
import { IActivationService } from './activation.service.interface';
import { 
  ActivationRequestItem, 
  CreateRazorpayOrderResponse, 
  VerifyPaymentRequest, 
  VerifyPaymentResponse, 
  ApproveActivationResponse 
} from '@/types/activation';
import { apiClient } from '../apiClient';

class ActivationLiveService implements IActivationService {
  async createRazorpayOrder(amount: number = 1500, memberId?: string): Promise<CreateRazorpayOrderResponse> {
    return apiClient.post<CreateRazorpayOrderResponse>('/api/activation/razorpay/create-order', {
      amount,
      memberId,
    });
  }

  async verifyPayment(data: VerifyPaymentRequest): Promise<VerifyPaymentResponse> {
    return apiClient.post<VerifyPaymentResponse>('/api/activation/razorpay/verify', data);
  }

  async getPendingRequests(): Promise<{ success: boolean; data?: ActivationRequestItem[]; count?: number; error?: string }> {
    return apiClient.get<{ success: boolean; data?: ActivationRequestItem[]; count?: number }>('/api/admin/activation/requests');
  }

  async approveRequest(requestId: string, adminId: string = 'ADMIN-DESK-01'): Promise<ApproveActivationResponse> {
    return apiClient.post<ApproveActivationResponse>('/api/admin/activation/approve', {
      requestId,
      adminId,
    });
  }
}

export const activationLiveService = new ActivationLiveService();
