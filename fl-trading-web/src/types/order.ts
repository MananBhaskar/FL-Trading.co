// SS Healthcare - Order Domain Types

export interface OrderItem {
  id?: string;
  productId: string;
  name: string;
  price: number;
  mrp?: number;
  bv: number;
  quantity: number;
  packs?: number;
  packCount?: number;
  packsPerUnit?: number;
  size?: string;
  image?: string;
}

export interface OrderShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface TaxBreakdown {
  cgst: number;
  sgst: number;
  taxableAmount: number;
}

export interface OrderRecord {
  id: string;
  orderId: string;
  memberId: string;
  invoiceNo: string;
  date: string;
  items: OrderItem[];
  amount: number;
  bv: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  fulfillmentStatus: 'Confirmed - Packaging in Progress' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  trackingNo: string;
  shippingAddress: OrderShippingAddress;
  gstin?: string;
  taxBreakdown?: TaxBreakdown;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderSummary {
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  totalAmountSpent: number;
  totalBVGenerated: number;
}

export interface OrderListResponse {
  success: boolean;
  data?: {
    orders: OrderRecord[];
    summary: OrderSummary;
  };
  error?: string;
}

export interface OrderDetailResponse {
  success: boolean;
  data?: OrderRecord;
  error?: string;
}

export interface InvoiceDataResponse {
  success: boolean;
  data?: {
    invoiceNo: string;
    orderId: string;
    date: string;
    member: {
      name: string;
      id: string;
      pan?: string;
      address?: any;
    };
    company: {
      name: string;
      gstin: string;
      cin: string;
      address: string;
    };
    items: OrderItem[];
    amount: number;
    bv: number;
    taxBreakdown: TaxBreakdown;
    paymentMethod: string;
    paymentStatus: string;
  };
  error?: string;
}
