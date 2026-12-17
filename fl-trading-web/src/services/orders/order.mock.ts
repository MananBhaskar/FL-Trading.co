// Order Mock Service
import { IOrderService } from './order.service.interface';
import { 
  OrderRecord, 
  OrderListResponse, 
  OrderDetailResponse, 
  InvoiceDataResponse, 
  OrderItem 
} from '@/types/order';
import { MOCK_ORDERS, MOCK_ORDER_SUMMARY } from '@/mock/order.mock.data';
import { COMPANY_INFO } from '@/data/planData';
import { walletMockService } from '@/services/wallet/wallet.mock';

class OrderMockService implements IOrderService {
  private orders: OrderRecord[] = [...MOCK_ORDERS];

  async getOrders(memberId: string = 'SSH-849204'): Promise<OrderListResponse> {
    await new Promise((r) => setTimeout(r, 120));
    const memberOrders = this.orders.filter((o) => o.memberId === memberId || !o.memberId);
    
    const completedOrders = memberOrders.filter((o) => o.fulfillmentStatus === 'Delivered').length;
    const pendingOrders = memberOrders.filter((o) => o.fulfillmentStatus !== 'Delivered').length;
    const totalAmountSpent = memberOrders.reduce((sum, o) => sum + o.amount, 0);
    const totalBVGenerated = memberOrders.reduce((sum, o) => sum + o.bv, 0);

    return {
      success: true,
      data: {
        orders: [...memberOrders],
        summary: {
          totalOrders: memberOrders.length,
          completedOrders,
          pendingOrders,
          totalAmountSpent,
          totalBVGenerated,
        },
      },
    };
  }

  async getOrderById(orderId: string): Promise<OrderDetailResponse> {
    await new Promise((r) => setTimeout(r, 80));
    const order = this.orders.find((o) => o.orderId === orderId || o.id === orderId);
    if (!order) {
      return { success: false, error: `Order #${orderId} not found.` };
    }
    return { success: true, data: { ...order } };
  }

  async getInvoice(orderId: string): Promise<InvoiceDataResponse> {
    await new Promise((r) => setTimeout(r, 100));
    const order = this.orders.find((o) => o.orderId === orderId || o.id === orderId);
    if (!order) {
      return { success: false, error: `Invoice for order #${orderId} not found.` };
    }

    return {
      success: true,
      data: {
        invoiceNo: order.invoiceNo,
        orderId: order.orderId,
        date: order.date,
        member: {
          name: order.shippingAddress.name,
          id: order.memberId,
          pan: 'ABCPS1234F',
          address: order.shippingAddress,
        },
        company: {
          name: COMPANY_INFO.name,
          gstin: COMPANY_INFO.gstNumber,
          cin: COMPANY_INFO.cin,
          address: COMPANY_INFO.address,
        },
        items: order.items,
        amount: order.amount,
        bv: order.bv,
        taxBreakdown: order.taxBreakdown || {
          cgst: 0,
          sgst: 0,
          taxableAmount: order.amount,
        },
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
      },
    };
  }

  async reorder(orderId: string): Promise<{ success: boolean; items?: OrderItem[]; error?: string }> {
    await new Promise((r) => setTimeout(r, 80));
    const order = this.orders.find((o) => o.orderId === orderId || o.id === orderId);
    if (!order || !order.items) {
      return { success: false, error: `No items available to reorder from #${orderId}` };
    }
    return { success: true, items: order.items };
  }

  async createOrder(orderData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    await new Promise((r) => setTimeout(r, 100));
    const orderId = orderData.orderId || `FLT-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const walletToDeduct =
      orderData.paymentMethod === 'WALLET' || orderData.paymentMode === 'WALLET'
        ? Number(orderData.walletAmount ?? orderData.totalAmount ?? orderData.amount ?? 0)
        : Number(orderData.walletAmount ?? 0);

    if (walletToDeduct > 0) {
      const deductRes = walletMockService.deductForOrder(walletToDeduct, orderId);
      if (!deductRes.success) {
        return { success: false, error: deductRes.error || 'Insufficient withdrawal wallet balance.' };
      }
    }

    const newRecord: OrderRecord = {
      id: orderData.id || orderData.orderId || `ORD-${Date.now()}`,
      orderId,
      memberId: orderData.memberId || 'FLT-849204',
      invoiceNo: orderData.invoiceNo || `INV-FLT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      date: orderData.date || new Date().toLocaleString('en-IN'),
      createdAt: new Date().toISOString(),
      items: orderData.items || [],
      amount: orderData.amount || 0,
      bv: orderData.bv || 0,
      paymentMethod: orderData.paymentMethod || 'UPI Instant',
      paymentStatus: 'Paid',
      fulfillmentStatus: 'Confirmed - Packaging in Progress',
      trackingNo: orderData.trackingNo || `DTDC${Math.floor(100000000 + Math.random() * 900000000)}IN`,
      shippingAddress: orderData.shippingAddress || {},
      gstin: '03BLNPS9785B1ZM',
      taxBreakdown: orderData.taxBreakdown || { cgst: 0, sgst: 0, taxableAmount: 0 },
    };
    this.orders.unshift(newRecord);
    return { success: true, data: newRecord };
  }

  async createRazorpayOrder(payload: any): Promise<{ success: boolean; data?: any; error?: string }> {
    await new Promise((r) => setTimeout(r, 100));
    const orderId = `order_mock_${Date.now()}`;
    return {
      success: true,
      data: {
        orderId,
        razorpayOrderId: orderId,
        amount: Math.round((Number(payload.amount) || 0) * 100),
        currency: 'INR',
        receipt: `FLT-ORD-${Date.now().toString().slice(-6)}`,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_SNpCTt9AUYnOyq',
      },
    };
  }

  async verifyRazorpayOrder(payload: any): Promise<{ success: boolean; message?: string; data?: any; error?: string }> {
    await new Promise((r) => setTimeout(r, 120));
    const walletToDeduct =
      payload.paymentMode === 'HYBRID' && Number(payload.walletAmount) > 0
        ? Number(payload.walletAmount)
        : 0;
    if (walletToDeduct > 0) {
      const deductRes = walletMockService.deductForOrder(
        walletToDeduct,
        String(payload.orderId || payload.razorpay_order_id || 'HYBRID')
      );
      if (!deductRes.success) {
        return { success: false, error: deductRes.error || 'Insufficient withdrawal wallet balance.' };
      }
    }
    return {
      success: true,
      message: 'Razorpay payment verified in mock mode.',
      data: {
        paymentId: payload.razorpay_payment_id,
        orderId: payload.orderId || payload.razorpay_order_id,
        amount: payload.amount,
      },
    };
  }
}

export const orderMockService = new OrderMockService();
