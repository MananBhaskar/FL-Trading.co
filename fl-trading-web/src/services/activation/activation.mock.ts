// Activation & Payment Mock Service
import { IActivationService } from './activation.service.interface';
import { 
  ActivationRequestItem, 
  CreateRazorpayOrderResponse, 
  VerifyPaymentRequest, 
  VerifyPaymentResponse, 
  ApproveActivationResponse 
} from '@/types/activation';

class ActivationMockService implements IActivationService {
  private requests: ActivationRequestItem[] = [];

  async createRazorpayOrder(amount: number = 1500, memberId: string = 'SSH-849204'): Promise<CreateRazorpayOrderResponse> {
    await new Promise((r) => setTimeout(r, 150));
    const orderId = `order_mock_${Date.now()}`;
    return {
      success: true,
      data: {
        orderId,
        amount: amount * 100,
        currency: 'INR',
        receipt: `SSH-ACT-${Date.now().toString().slice(-6)}`,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_SNpCTt9AUYnOyq',
      },
    };
  }

  async verifyPayment(data: VerifyPaymentRequest): Promise<VerifyPaymentResponse> {
    await new Promise((r) => setTimeout(r, 200));
    const requestId = `REQ-ACT-${Date.now().toString().slice(-6)}`;
    const orderId = `SSH-ACT-${Date.now().toString().slice(-6)}`;
    const newReq: ActivationRequestItem = {
      id: requestId,
      orderId,
      memberId: data.memberId || 'SSH-849204',
      memberName: data.memberName || 'Pooja Sharma',
      phone: data.phone || '+91 98765 12345',
      amount: 1500,
      razorpayPaymentId: data.razorpay_payment_id,
      razorpayOrderId: data.razorpay_order_id,
      razorpaySignature: data.razorpay_signature,
      status: 'PENDING_APPROVAL',
      submittedAt: new Date().toISOString(),
    };
    this.requests.unshift(newReq);

    return {
      success: true,
      message: 'Razorpay payment verified securely in mock mode. Activation request lodged.',
      data: {
        requestId,
        orderId,
        status: 'PENDING_APPROVAL',
        amount: 1500,
        razorpayPaymentId: data.razorpay_payment_id,
      },
    };
  }

  async getPendingRequests(): Promise<{ success: boolean; data?: ActivationRequestItem[]; count?: number; error?: string }> {
    await new Promise((r) => setTimeout(r, 100));
    return {
      success: true,
      data: [...this.requests],
      count: this.requests.length,
    };
  }

  async approveRequest(requestId: string, adminId: string = 'ADMIN-DESK-01'): Promise<ApproveActivationResponse> {
    await new Promise((r) => setTimeout(r, 200));
    const req = this.requests.find((r) => r.id === requestId || r.orderId === requestId);
    if (req) {
      req.status = 'APPROVED';
      req.reviewedAt = new Date().toISOString();
      req.reviewedBy = adminId;
    }
    return {
      success: true,
      message: `Activation request #${requestId} approved in mock store. Member is now ACTIVE.`,
      member: {
        id: req?.memberId || 'SSH-849204',
        name: req?.memberName || 'Pooja Sharma',
        isActivated: true,
        status: 'Active',
        bvPoints: 100,
      },
    };
  }
}

export const activationMockService = new ActivationMockService();
