// Order Live Service
import {
  IOrderService,
  CreateRazorpayOrderPayload,
  VerifyRazorpayOrderPayload,
} from './order.service.interface';
import {
  OrderListResponse,
  OrderDetailResponse,
  InvoiceDataResponse,
  OrderItem,
  OrderRecord,
  OrderSummary,
} from '@/types/order';
import { apiClient } from '../apiClient';

function normalizePaymentStatus(rawStatus: any): OrderRecord['paymentStatus'] {
  const upper = String(rawStatus || '').trim().toUpperCase();
  if (upper === 'PAID' || upper === 'SUCCESS' || upper === 'COMPLETED' || upper === 'VERIFIED') {
    return 'Paid';
  }
  if (upper === 'FAILED') return 'Failed';
  if (upper === 'REFUNDED') return 'Refunded';
  return 'Pending';
}

function normalizeOrderItem(raw: any): OrderItem {
  return {
    id: raw?.id !== undefined ? String(raw.id) : undefined,
    productId: String(raw?.productId ?? raw?.id ?? ''),
    name: raw?.name || raw?.productName || raw?.title || 'Skyfee™ Product',
    price: Number(raw?.price ?? raw?.unitPrice ?? raw?.amount ?? 0) || 0,
    mrp: raw?.mrp !== undefined ? Number(raw.mrp) : undefined,
    bv: Number(raw?.bv ?? raw?.totalBv ?? 0) || 0,
    quantity: Number(raw?.quantity ?? raw?.qty ?? 1) || 1,
    packs: raw?.packs !== undefined ? Number(raw.packs) : undefined,
    packCount: raw?.packCount !== undefined ? Number(raw.packCount) : undefined,
    packsPerUnit: raw?.packsPerUnit !== undefined ? Number(raw.packsPerUnit) : undefined,
    size: raw?.size,
    image: raw?.image,
  };
}

function normalizeOrderRecord(raw: any): OrderRecord {
  const paymentStatus = normalizePaymentStatus(raw?.paymentStatus ?? raw?.status);
  const rawFulfillment = raw?.fulfillmentStatus;
  const fulfillmentStatus = (rawFulfillment ||
    (paymentStatus === 'Paid'
      ? 'Confirmed - Packaging in Progress'
      : paymentStatus === 'Failed'
      ? 'Cancelled'
      : 'Pending Payment')) as OrderRecord['fulfillmentStatus'];

  const idStr = String(raw?.id ?? raw?.orderId ?? '');
  const orderIdStr = String(raw?.orderId || raw?.orderNumber || raw?.orderNo || idStr || '—');
  const fallbackInvoice = idStr
    ? `INV-${new Date().getFullYear()}-${idStr.padStart(5, '0')}`
    : 'INV-SSH-2026';

  return {
    id: idStr,
    orderId: orderIdStr,
    memberId: String(raw?.memberId ?? ''),
    invoiceNo: String(raw?.invoiceNo || raw?.invoiceNumber || fallbackInvoice),
    date: String(raw?.date || raw?.invoiceDate || '—'),
    items: Array.isArray(raw?.items) ? raw.items.map(normalizeOrderItem) : [],
    amount: Number(raw?.amount ?? raw?.totalAmount ?? raw?.total ?? 0) || 0,
    bv: Number(raw?.bv ?? raw?.totalBv ?? 0) || 0,
    paymentMethod:
      raw?.paymentMethod ||
      (paymentStatus === 'Paid' ? 'Online / Wallet' : 'Pending Checkout'),
    paymentStatus,
    fulfillmentStatus,
    trackingNo: String(raw?.trackingNo || raw?.trackingNumber || 'Pending Dispatch'),
    shippingAddress: raw?.shippingAddress || {
      name: raw?.billTo?.name || '',
      phone: raw?.billTo?.phone || '',
      address: '',
      city: '',
      state: '',
      pincode: '',
    },
    gstin: raw?.gstin,
    taxBreakdown: raw?.taxBreakdown || {
      cgst: 0,
      sgst: 0,
      taxableAmount: Number(raw?.amount ?? raw?.totalAmount ?? 0) || 0,
    },
    createdAt: String(raw?.createdAt || raw?.date || ''),
    updatedAt: raw?.updatedAt,
  };
}

class OrderLiveService implements IOrderService {
  async getOrders(memberId?: string): Promise<OrderListResponse> {
    const qs = memberId ? `?memberId=${encodeURIComponent(memberId)}` : '';
    const res = await apiClient.get<any>(`/api/member/orders${qs}`);
    if (!res?.success || !res?.data) {
      return res;
    }

    const rawOrders = Array.isArray(res.data.orders) ? res.data.orders : [];
    const orders: OrderRecord[] = rawOrders.map(normalizeOrderRecord);
    const rawSummary = res.data.summary;

    const summary: OrderSummary = rawSummary
      ? {
          totalOrders: Number(rawSummary.totalOrders ?? orders.length) || 0,
          completedOrders: Number(rawSummary.completedOrders ?? 0) || 0,
          pendingOrders: Number(rawSummary.pendingOrders ?? 0) || 0,
          totalAmountSpent: Number(rawSummary.totalAmountSpent ?? rawSummary.totalSpend ?? 0) || 0,
          totalBVGenerated:
            Number(
              rawSummary.totalBVGenerated ??
                orders.reduce((sum, o) => sum + (o.paymentStatus === 'Paid' ? o.bv : 0), 0)
            ) || 0,
        }
      : {
          totalOrders: Number(res.data.totalOrders ?? orders.length) || 0,
          completedOrders:
            Number(
              res.data.completedOrders ??
                orders.filter((o) => o.paymentStatus === 'Paid' || o.fulfillmentStatus === 'Delivered').length
            ) || 0,
          pendingOrders:
            Number(
              res.data.pendingOrders ??
                orders.filter((o) => o.paymentStatus !== 'Paid' && o.fulfillmentStatus !== 'Delivered').length
            ) || 0,
          totalAmountSpent:
            Number(
              res.data.totalSpend ??
                res.data.totalAmountSpent ??
                orders.reduce((sum, o) => sum + (o.paymentStatus === 'Paid' ? o.amount : 0), 0)
            ) || 0,
          totalBVGenerated: orders.reduce(
            (sum, o) => sum + (o.paymentStatus === 'Paid' ? o.bv : 0),
            0
          ),
        };

    return {
      success: true,
      data: {
        orders,
        summary,
      },
    };
  }

  async getOrderById(orderId: string): Promise<OrderDetailResponse> {
    const res = await apiClient.get<any>(`/api/member/orders/${orderId}`);
    if (!res?.success || !res?.data) {
      return res;
    }
    return {
      success: true,
      data: normalizeOrderRecord(res.data),
    };
  }

  async getInvoice(orderId: string): Promise<InvoiceDataResponse> {
    return apiClient.get<InvoiceDataResponse>(`/api/member/orders/${orderId}/invoice`);
  }

  async reorder(orderId: string): Promise<{ success: boolean; items?: OrderItem[]; error?: string }> {
    return apiClient.post<{ success: boolean; items?: OrderItem[]; error?: string }>(`/api/member/orders/${orderId}/reorder`);
  }

  async createOrder(orderData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    return apiClient.post<{ success: boolean; data?: any; error?: string }>('/api/member/orders', orderData);
  }

  async createRazorpayOrder(payload: CreateRazorpayOrderPayload): Promise<{ success: boolean; data?: any; error?: string }> {
    return apiClient.post<{ success: boolean; data?: any; error?: string }>('/api/activation/razorpay/create-order', payload);
  }

  async verifyRazorpayOrder(payload: VerifyRazorpayOrderPayload): Promise<{ success: boolean; message?: string; data?: any; error?: string }> {
    return apiClient.post<{ success: boolean; message?: string; data?: any; error?: string }>('/api/orders/razorpay/verify', payload);
  }
}

export const orderLiveService = new OrderLiveService();
