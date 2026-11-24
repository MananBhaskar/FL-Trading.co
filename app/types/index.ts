export type RankType =
  | 'Registered Associate'
  | 'Star'
  | 'Silver'
  | 'Gold'
  | 'Ruby'
  | 'Platinum'
  | 'Diamond'
  | 'Crown'
  | 'King';

export interface BankDetails {
  account: string;
  ifsc: string;
  bankName: string;
  holderName: string;
  upi?: string;
}

export interface Associate {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  rank: RankType;
  sponsorId: string;
  sponsorName: string;
  directCount: number;
  teamSize: number;
  bvPoints: number;
  joinedDate: string;
  isActivated: boolean;
  kycStatus: 'Verified' | 'Pending' | 'Rejected';
  pan: string;
  bankDetails: BankDetails;
  city?: string;
  state?: string;
  activeLegsCount?: number;
}

export interface ProductItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  price: number; // Distributor Price (DP)
  mrp: number;
  retailMargin: number;
  bv: number;
  packCount: number;
  padCount: number;
  size: string;
  image: string;
  isStarterKit: boolean;
  badge: string;
  inStock: boolean;
  stockQuantity: number;
  rating?: number;
  description: string;
  features?: string[];
}

export interface OrderItem {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  bv: number;
  packCount?: number;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  orderId: string;
  invoiceNo: string;
  date: string;
  items: OrderItem[];
  amount: number;
  bv: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  fulfillmentStatus: 'Confirmed - Packaging in Progress' | 'Shipped' | 'Delivered' | 'Cancelled';
  courierName?: string;
  trackingNo?: string;
  shippingAddress: ShippingAddress;
  gstin?: string;
  taxBreakdown?: {
    cgst: number;
    sgst: number;
    taxableAmount: number;
  };
}

export interface PayoutRequest {
  id: string;
  associateId: string;
  associateName: string;
  phone: string;
  bankDetails: BankDetails;
  pan: string;
  requestDate: string;
  amount: number;
  tdsDeduction: number;
  adminCharge: number;
  netPayable: number;
  withdrawalMode: 'UPI' | 'NEFT' | 'IMPS';
  status: 'Pending' | 'Approved' | 'Processed' | 'Rejected';
  utrNumber?: string;
  processedDate?: string;
  remarks?: string;
}

export interface TourPackage {
  id: string;
  rank: RankType;
  destination: string;
  duration: string;
  tourType: string;
  image: string;
  teamNeeded: string;
  highlights: string[];
  notes?: string;
}

export interface TourQualification {
  id: string;
  associateId: string;
  associateName: string;
  rank: RankType;
  destination: string;
  duration: string;
  qualifiedDate: string;
  status: 'Qualified' | 'Confirmed' | 'Completed' | 'Deferred';
  travelVoucherNo?: string;
  notes?: string;
  tourType?: string;
  image?: string;
  teamNeeded?: string;
  highlights?: string[];
}

export interface PhysicalRewardMilestone {
  id: string;
  month: string;
  monthNumber: number;
  reward: string;
  category: string;
  value: string;
  secondaryBonus?: string;
  teamTarget: string;
  image: string;
}

export interface FastTrackRewardClaim {
  id: string;
  associateId: string;
  associateName: string;
  milestone: string;
  reward: string;
  category: string;
  value: string;
  status: 'Claimed' | 'Dispatched' | 'Delivered';
  dispatchDate?: string;
  courierDetails?: string;
  image?: string;
  secondaryBonus?: string;
  teamTarget?: string;
}

export interface CompanyConfig {
  name: string;
  tagline: string;
  productBrand: string;
  gstNumber: string;
  cin: string;
  isoNumber: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  closingSchedule: string;
  withdrawalWindow: string;
  minWithdrawal: number;
  tdsPercent: number;
  adminChargePercent: number;
}
