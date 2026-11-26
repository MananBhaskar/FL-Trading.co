import { BackendDispatchStatus, BackendOrderStatus, Order, OrderItem, ShippingAddress } from '../types';
import { getApiBase } from './tourService';

const getAuthHeaders = (isJson = true): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (typeof window !== 'undefined') {
    const token =
      localStorage.getItem('ssh_admin_token') ||
      localStorage.getItem('ssh_token') ||
      localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

export interface OrdersFilterParams {
  status?: string;
  type?: string;
  search?: string;
}

export interface CreateAdminOrderPayload {
  userId?: number;
  shippingAddressId?: number;
  orderType?: 'ACTIVATION' | 'REPURCHASE';
  totalAmount?: number;
  totalBv?: number;
  status?: BackendOrderStatus;
  dispatchStatus?: BackendDispatchStatus | string;
  trackingNumber?: string;
  dispatchNotes?: string;
  paymentMethod?: string;
  items?: Array<Partial<OrderItem> & { productId?: number }>;
  shippingAddress?: Partial<ShippingAddress>;
}

export interface UpdateAdminOrderPayload {
  status?: BackendOrderStatus;
  dispatchStatus?: BackendDispatchStatus | string;
  trackingNumber?: string | null;
  dispatchNotes?: string | null;
}

export interface DispatchOrderPayload {
  courierName: string;
  trackingNumber: string;
  notes?: string;
}

export interface OrdersListResponse {
  success: boolean;
  data?: Order[];
  error?: string;
}

export interface SingleOrderResponse {
  success: boolean;
  message?: string;
  data?: Order;
  error?: string;
}

export interface DispatchOrderResponse {
  success: boolean;
  message?: string;
  data?: {
    orderId: number | string;
    orderNo?: string;
    status?: string;
    dispatchStatus?: string;
    trackingNumber?: string | null;
    carrier?: string | null;
    dispatchedAt?: string | null;
  };
  error?: string;
}

export interface DeleteOrderResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Normalizes fulfillmentStatus to UI-expected enum values while checking backend status/dispatchStatus.
 */
const normalizeFulfillmentStatus = (raw: Record<string, unknown>): Order['fulfillmentStatus'] => {
  const statusUpper = String(raw.status || '').toUpperCase();
  const dispatchUpper = String(raw.dispatchStatus || '').toUpperCase();
  const fulfillLower = String(raw.fulfillmentStatus || '').toLowerCase();

  if (statusUpper === 'CANCELLED' || dispatchUpper === 'CANCELLED' || fulfillLower.includes('cancel')) {
    return 'Cancelled';
  }
  if (dispatchUpper === 'DELIVERED' || fulfillLower.includes('deliver')) {
    return 'Delivered';
  }
  if (dispatchUpper === 'SHIPPED' || fulfillLower.includes('ship')) {
    return 'Shipped';
  }
  return 'Confirmed';
};

/**
 * Normalizes backend payment/order status into UI paymentStatus enum.
 */
const normalizePaymentStatus = (raw: Record<string, unknown>): Order['paymentStatus'] => {
  const payLower = String(raw.paymentStatus || '').toLowerCase();
  const statusUpper = String(raw.status || '').toUpperCase();

  if (payLower === 'paid' || statusUpper === 'PAID') return 'Paid';
  if (payLower === 'refunded') return 'Refunded';
  if (payLower === 'failed' || statusUpper === 'FAILED') return 'Failed';
  if (payLower === 'pending' || statusUpper === 'PENDING') return 'Pending';
  if (statusUpper === 'CANCELLED') return 'Refunded';
  return 'Pending';
};

/**
 * Normalizes an order payload from PostgreSQL / API (or local storage) into the frontend Order shape.
 */
export const normalizeApiOrder = (input: Partial<Order> & Record<string, unknown>): Order => {
  const raw = input as Record<string, unknown>;
  const numericId =
    typeof raw.id === 'number'
      ? raw.id
      : raw.id !== undefined && raw.id !== null && !Number.isNaN(Number(raw.id))
        ? Number(raw.id)
        : undefined;

  const orderNo = raw.orderNo ? String(raw.orderNo) : undefined;
  const orderId = String(raw.orderId || orderNo || (numericId !== undefined ? numericId : ''));
  const invoiceNo = String(raw.invoiceNo || (orderId ? `INV-${orderId}` : 'INV-SSH'));

  const amount = Number(raw.amount ?? raw.totalAmount ?? 0) || 0;
  const bv = Number(raw.bv ?? raw.totalBv ?? 0) || 0;

  const rawAddress = (raw.shippingAddress || {}) as Record<string, unknown>;
  const memberName = raw.memberName ? String(raw.memberName) : undefined;
  const shippingAddress: ShippingAddress = {
    name: String(rawAddress.name || memberName || 'Direct Customer'),
    phone: String(rawAddress.phone || ''),
    address: String(rawAddress.address || rawAddress.addressLine || ''),
    addressLine: rawAddress.addressLine ? String(rawAddress.addressLine) : undefined,
    city: String(rawAddress.city || ''),
    state: String(rawAddress.state || ''),
    pincode: String(rawAddress.pincode || '')
  };

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: OrderItem[] = rawItems.map((item, idx) => {
    const it = (item || {}) as Record<string, unknown>;
    return {
      id: String(it.id || it.productId || idx + 1),
      name: String(it.name || 'Skyfee Product'),
      price: Number(it.price ?? 0) || 0,
      quantity: Number(it.quantity ?? 1) || 1,
      bv: Number(it.bv ?? 0) || 0,
      ...(it.packCount !== undefined ? { packCount: Number(it.packCount) } : {})
    };
  });

  const placedAt = raw.placedAt ? String(raw.placedAt) : raw.createdAt ? String(raw.createdAt) : undefined;
  let formattedDate = raw.date ? String(raw.date) : '';
  if (!formattedDate && placedAt) {
    const parsed = new Date(placedAt);
    formattedDate = Number.isNaN(parsed.getTime())
      ? placedAt
      : parsed.toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
  }

  const trackingNo = raw.trackingNo
    ? String(raw.trackingNo)
    : raw.trackingNumber
      ? String(raw.trackingNumber)
      : undefined;

  const courierName = raw.courierName
    ? String(raw.courierName)
    : raw.carrier
      ? String(raw.carrier)
      : raw.dispatchNotes
        ? String(raw.dispatchNotes)
        : undefined;

  const rawTax = raw.taxBreakdown as Record<string, unknown> | undefined;
  const taxableAmount = rawTax?.taxableAmount !== undefined ? Number(rawTax.taxableAmount) : Math.round(amount / 1.12);
  const cgst = rawTax?.cgst !== undefined ? Number(rawTax.cgst) : Math.round(taxableAmount * 0.06);
  const sgst = rawTax?.sgst !== undefined ? Number(rawTax.sgst) : Math.round(taxableAmount * 0.06);

  return {
    ...(numericId !== undefined ? { id: numericId } : {}),
    ...(orderNo ? { orderNo } : {}),
    ...(raw.userId !== undefined ? { userId: Number(raw.userId) } : {}),
    ...(raw.shippingAddressId !== undefined ? { shippingAddressId: Number(raw.shippingAddressId) } : {}),
    ...(raw.orderType ? { orderType: String(raw.orderType) } : {}),
    orderId,
    invoiceNo,
    ...(raw.memberId ? { memberId: String(raw.memberId) } : {}),
    ...(memberName ? { memberName } : {}),
    date: formattedDate || 'Today',
    items,
    amount,
    bv,
    totalAmount: raw.totalAmount !== undefined ? Number(raw.totalAmount) : amount,
    totalBv: raw.totalBv !== undefined ? Number(raw.totalBv) : bv,
    status: raw.status ? String(raw.status) : undefined,
    dispatchStatus: raw.dispatchStatus ? String(raw.dispatchStatus) : undefined,
    paymentMethod: String(raw.paymentMethod || 'UPI Instant'),
    paymentStatus: normalizePaymentStatus(raw),
    fulfillmentStatus: normalizeFulfillmentStatus(raw),
    ...(courierName ? { courierName } : {}),
    ...(trackingNo ? { trackingNo } : {}),
    trackingNumber: raw.trackingNumber !== undefined ? (raw.trackingNumber as string | null) : trackingNo || null,
    dispatchNotes: raw.dispatchNotes !== undefined ? (raw.dispatchNotes as string | null) : courierName || null,
    dispatchedAt: raw.dispatchedAt !== undefined ? (raw.dispatchedAt as string | null) : null,
    ...(placedAt ? { placedAt } : {}),
    shippingAddress,
    gstin: raw.gstin ? String(raw.gstin) : '07AABCS1429B1Z5',
    taxBreakdown: {
      cgst,
      sgst,
      taxableAmount
    }
  };
};

/**
 * Parses a backend error payload safely without assuming fixed response keys.
 */
const extractErrorMessage = (payload: Record<string, unknown> | null, status: number): string => {
  if (!payload) return `Server responded with status ${status}`;
  if (typeof payload.error === 'string' && payload.error) return payload.error;
  if (typeof payload.message === 'string' && payload.message) return payload.message;
  return `Server responded with status ${status}`;
};

/**
 * Admin Orders CRUD & Dispatch Service
 * Backend endpoints (admin.controller.ts):
 * - GET    /api/admin/orders
 * - GET    /api/admin/orders/:id
 * - POST   /api/admin/orders
 * - PUT    /api/admin/orders/:id
 * - PATCH  /api/admin/orders/:id/dispatch
 * - DELETE /api/admin/orders/:id
 */
export const orderService = {
  /**
   * 1. GET /api/admin/orders
   * Lists all orders from PostgreSQL with optional status, type, and search query filters.
   */
  async getOrders(params?: OrdersFilterParams): Promise<OrdersListResponse> {
    try {
      const searchParams = new URLSearchParams();
      if (params?.status && params.status !== 'all' && params.status !== 'ALL') {
        searchParams.append('status', params.status);
      }
      if (params?.type && params.type !== 'all' && params.type !== 'ALL') {
        searchParams.append('type', params.type);
      }
      if (params?.search && params.search.trim()) {
        searchParams.append('search', params.search.trim());
      }

      const qs = searchParams.toString();
      const base = getApiBase();
      const url = `${base}/api/admin/orders${qs ? `?${qs}` : ''}`;

      const res = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawList = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body?.data?.orders)
          ? body.data.orders
          : Array.isArray(body)
            ? body
            : [];

      return {
        success: body?.success !== false,
        data: rawList.map((item: Record<string, unknown>) => normalizeApiOrder(item))
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[orderService.getOrders] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch orders from backend server'
      };
    }
  },

  /**
   * 2. GET /api/admin/orders/:id
   * Fetches a single order by numeric DB id or orderNo (e.g. 117 or SSH-ORD-2026-502956).
   */
  async getOrderById(id: string | number): Promise<SingleOrderResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/orders/${encodeURIComponent(String(id))}`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawOrder = body?.data && !Array.isArray(body.data) ? body.data : body;
      if (!rawOrder || typeof rawOrder !== 'object') {
        throw new Error('Invalid order payload received from backend');
      }

      return {
        success: body?.success !== false,
        message: body?.message,
        data: normalizeApiOrder(rawOrder)
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[orderService.getOrderById] Failed for ${id}:`, msg);
      return {
        success: false,
        error: msg || `Failed to fetch order ${id}`
      };
    }
  },

  /**
   * 3. POST /api/admin/orders
   * Creates a new order in PostgreSQL orders, order_items, and addresses tables.
   */
  async createOrder(payload: CreateAdminOrderPayload): Promise<SingleOrderResponse> {
    try {
      const base = getApiBase();
      const requestBody = {
        ...(payload.userId !== undefined ? { userId: Number(payload.userId) } : {}),
        ...(payload.shippingAddressId !== undefined ? { shippingAddressId: Number(payload.shippingAddressId) } : {}),
        orderType: payload.orderType || 'REPURCHASE',
        totalAmount: Number(payload.totalAmount ?? 0),
        totalBv: Number(payload.totalBv ?? 0),
        status: payload.status || 'PAID',
        dispatchStatus: payload.dispatchStatus || 'PENDING',
        ...(payload.trackingNumber ? { trackingNumber: payload.trackingNumber } : {}),
        ...(payload.dispatchNotes ? { dispatchNotes: payload.dispatchNotes } : {}),
        ...(payload.paymentMethod ? { paymentMethod: payload.paymentMethod } : {}),
        ...(payload.items ? { items: payload.items } : {}),
        ...(payload.shippingAddress ? { shippingAddress: payload.shippingAddress } : {})
      };

      const res = await fetch(`${base}/api/admin/orders`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(requestBody)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawOrder = body?.data && typeof body.data === 'object' ? body.data : body;
      return {
        success: body?.success !== false,
        message: body?.message || 'Order created successfully',
        data: rawOrder ? normalizeApiOrder(rawOrder) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[orderService.createOrder] Failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to create order on backend server'
      };
    }
  },

  /**
   * 4. PUT /api/admin/orders/:id
   * Updates an order's status, dispatchStatus, trackingNumber, and dispatchNotes by DB id or orderNo.
   */
  async updateOrder(id: string | number, payload: UpdateAdminOrderPayload): Promise<SingleOrderResponse> {
    try {
      const base = getApiBase();
      const requestBody: Record<string, unknown> = {};
      if (payload.status !== undefined) requestBody.status = payload.status;
      if (payload.dispatchStatus !== undefined) requestBody.dispatchStatus = payload.dispatchStatus;
      if (payload.trackingNumber !== undefined) requestBody.trackingNumber = payload.trackingNumber;
      if (payload.dispatchNotes !== undefined) requestBody.dispatchNotes = payload.dispatchNotes;

      const res = await fetch(`${base}/api/admin/orders/${encodeURIComponent(String(id))}`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(requestBody)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawOrder = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'Order updated successfully',
        data: rawOrder ? normalizeApiOrder(rawOrder) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[orderService.updateOrder] Failed for ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update order on backend server'
      };
    }
  },

  /**
   * 5. PATCH /api/admin/orders/:id/dispatch
   * Marks an order as SHIPPED and saves courier/tracking details.
   */
  async dispatchOrder(id: string | number, payload: DispatchOrderPayload): Promise<DispatchOrderResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/orders/${encodeURIComponent(String(id))}/dispatch`, {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          courierName: payload.courierName,
          trackingNumber: payload.trackingNumber,
          ...(payload.notes !== undefined ? { notes: payload.notes } : {})
        })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      return {
        success: body?.success !== false,
        message: body?.message || 'Order dispatched successfully',
        data: body?.data
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[orderService.dispatchOrder] Failed for ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to dispatch order on backend server'
      };
    }
  },

  /**
   * 6. DELETE /api/admin/orders/:id
   * Deletes an order (and its order_items) by numeric DB id or orderNo.
   */
  async deleteOrder(id: string | number): Promise<DeleteOrderResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/orders/${encodeURIComponent(String(id))}`, {
        method: 'DELETE',
        headers: getAuthHeaders(true)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      return {
        success: body?.success !== false,
        message: body?.message || 'Order deleted successfully'
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[orderService.deleteOrder] Failed for ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to delete order from backend server'
      };
    }
  }
};
