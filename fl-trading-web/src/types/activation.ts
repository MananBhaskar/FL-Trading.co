// SS Healthcare - Activation & Payment Types

export interface ActivationRequestItem {
  id: string;
  orderId: string;
  memberId: string;
  memberName: string;
  phone: string;
  amount: number;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface CreateRazorpayOrderRequest {
  amount: number;
  memberId?: string;
}

export interface CreateRazorpayOrderResponse {
  success: boolean;
  data?: {
    id?: string;
    orderId?: string;
    razorpayOrderId?: string;
    internalOrderId?: string | number;
    amount: number;
    currency: string;
    receipt?: string;
    keyId: string;
    walletDeduction?: number;
  };
  error?: string;
}

export interface VerifyPaymentRequest {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  memberId?: string;
  memberName?: string;
  phone?: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message?: string;
  data?: {
    requestId: string;
    orderId: string;
    status: 'PENDING_APPROVAL' | 'APPROVED';
    amount: number;
    razorpayPaymentId: string;
  };
  error?: string;
}

export interface ApproveActivationResponse {
  success: boolean;
  message?: string;
  member?: any;
  error?: string;
}
