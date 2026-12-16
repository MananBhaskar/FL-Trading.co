// Order Service Interface
import { 
  OrderListResponse, 
  OrderDetailResponse, 
  InvoiceDataResponse, 
  OrderItem 
} from '@/types/order';

export interface CreateRazorpayOrderPayload {
  amount: number;
  totalOrderAmount?: number;
  walletAmount?: number;
  useCurrentWeekBalance?: boolean;
  currentWeekWalletAmount?: number;
  availableWalletAmount?: number;
  paymentMode?: 'RAZORPAY' | 'HYBRID';
  memberId?: string;
  orderType?: 'ACTIVATION' | 'PRODUCT' | 'REPURCHASE';
  items?: Array<{ id?: string | number; productId?: string | number; sku?: string; name?: string; price?: number; bv?: number; quantity: number }>;
  shippingDetails?: Record<string, any>;
}

export interface VerifyRazorpayOrderPayload {
  orderId?: string | number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  paymentMode?: 'RAZORPAY' | 'HYBRID';
  walletAmount?: number;
  useCurrentWeekBalance?: boolean;
  currentWeekWalletAmount?: number;
  availableWalletAmount?: number;
  amount?: number;
  totalAmount?: number;
  memberId?: string;
  items?: any[];
  shippingDetails?: Record<string, any>;
}

export interface IOrderService {
  getOrders(memberId?: string): Promise<OrderListResponse>;
  getOrderById(orderId: string): Promise<OrderDetailResponse>;
  getInvoice(orderId: string): Promise<InvoiceDataResponse>;
  reorder(orderId: string): Promise<{ success: boolean; items?: OrderItem[]; error?: string }>;
  createOrder(orderData: any): Promise<{ success: boolean; data?: any; error?: string }>;
  createRazorpayOrder(payload: CreateRazorpayOrderPayload): Promise<{ success: boolean; data?: any; error?: string }>;
  verifyRazorpayOrder(payload: VerifyRazorpayOrderPayload): Promise<{ success: boolean; message?: string; data?: any; error?: string }>;
}
