// Activation & Payment Service Interface
import { 
  ActivationRequestItem, 
  CreateRazorpayOrderResponse, 
  VerifyPaymentRequest, 
  VerifyPaymentResponse, 
  ApproveActivationResponse 
} from '@/types/activation';

export interface IActivationService {
  createRazorpayOrder(amount?: number, memberId?: string): Promise<CreateRazorpayOrderResponse>;
  verifyPayment(data: VerifyPaymentRequest): Promise<VerifyPaymentResponse>;
  getPendingRequests(): Promise<{ success: boolean; data?: ActivationRequestItem[]; count?: number; error?: string }>;
  approveRequest(requestId: string, adminId?: string): Promise<ApproveActivationResponse>;
}
