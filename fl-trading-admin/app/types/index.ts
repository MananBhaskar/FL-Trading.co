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

export type MemberAccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Associate {
  dbId?: number;
  referralCode?: string;
  id: string;
  password?: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  rank: RankType;
  status?: MemberAccountStatus | string;
  sponsorId: string;
  sponsorName: string;
  directCount: number;
  teamSize: number;
  bvPoints: number;
  joinedDate: string;
  isActivated: boolean;
  kycId?: number;
  kycStatus: 'Verified' | 'Pending' | 'Rejected';
  kycRejectionReason?: string;
  pan: string;
  bankDetails: BankDetails;
  city?: string;
  state?: string;
  activeLegsCount?: number;
  parentMatrixId?: number;
}

export interface KycRecord {
  id: number | string;
  userId?: number;
  memberId?: string;
  referralCode?: string;
  memberName: string;
  phone?: string;
  email?: string;
  panNumber: string;
  aadharNumber?: string;
  documentUrl?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  rejectionReason?: string | null;
  submittedAt?: string;
  reviewedAt?: string | null;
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
  addressLine?: string;
  city: string;
  state: string;
  pincode: string;
}

export type BackendOrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'FAILED';
export type BackendDispatchStatus = 'PENDING' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface Order {
  id?: number;
  orderNo?: string;
  userId?: number;
  shippingAddressId?: number;
  orderType?: 'ACTIVATION' | 'REPURCHASE' | string;
  type?: 'ACTIVATION' | 'REPURCHASE' | string;
  orderId: string;
  invoiceNo: string;
  invoiceNumber?: string;
  memberId?: string;
  memberName?: string;
  date: string;
  items: OrderItem[];
  amount: number;
  bv: number;
  totalAmount?: number;
  totalBv?: number;
  status?: BackendOrderStatus | string;
  dispatchStatus?: BackendDispatchStatus | string;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  fulfillmentStatus: 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  courierName?: string;
  trackingNo?: string;
  trackingNumber?: string | null;
  dispatchNotes?: string | null;
  dispatchedAt?: string | null;
  placedAt?: string;
  shippingAddress: ShippingAddress;
  gstin?: string;
  taxBreakdown?: {
    cgst: number;
    sgst: number;
    taxableAmount: number;
  };
}

export interface PayoutRequest {
  dbId?: number;
  id: string;
  associateId: string;
  associateName: string;
  phone: string;
  bankDetails: BankDetails;
  pan: string;
  requestDate: string;
  amount: number;
  totalPayout?: number;
  balanceLeft?: number;
  tdsCutout?: number;
  tdsDeduction: number;
  adminCharge: number;
  netPayable: number;
  withdrawalMode: 'UPI' | 'NEFT' | 'IMPS';
  status: 'Pending' | 'Approved' | 'Processed' | 'Rejected';
  utrNumber?: string;
  paymentMode?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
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

export interface TourClaim {
  id: string;
  claimNo?: string;
  memberId?: string;
  memberCode: string;
  memberName: string;
  mobile?: string;
  tourId?: string;
  destination: string;
  duration: string;
  requiredRank: string;
  dispatchNotes?: string;
  adminNotes?: string;
  voucherCode?: string;
  status: 'CLAIMED' | 'APPROVED' | 'DISPATCHED' | 'REJECTED';
  claimedAt?: string;
  approvedAt?: string;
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
  claimId?: string;
  associateId: string;
  associateName: string;
  associatePhone?: string;
  milestone: string;
  reward: string;
  rewardType?: string;
  tourDestination?: string;
  tripDuration?: string;
  expiryPolicy?: string;
  category: string;
  value: string;
  status: 'Claimed' | 'Approved' | 'Dispatched' | 'Delivered';
  rawStatus?: string;
  dispatchDate?: string;
  claimedAt?: string;
  approvedAt?: string;
  courierDetails?: string;
  notes?: string;
  image?: string;
  secondaryBonus?: string;
  teamTarget?: string;
}

export interface ContactQuery {
  id: string;
  name: string;
  phone: string;
  email: string;
  associateId?: string;
  category: string;
  message: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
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
  supportPhone2: string;
  address: string;
  closingSchedule: string;
  withdrawalWindow: string;
  minWithdrawal: number;
  tdsPercent: number;
  adminChargePercent: number;
}

export interface ProfileAddressSnapshot {
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ProfileDataSnapshot {
  name: string;
  phone: string;
  email: string;
  avatar?: string;
  address: ProfileAddressSnapshot;
  bankDetails?: {
    bankName?: string;
    account?: string;
    ifsc?: string;
    holderName?: string;
    upi?: string;
  };
}

export type ProfileChangeRequestStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';

export interface ProfileChangeRequest {
  dbId?: number;
  userId?: number;
  id: string;
  memberId: string;
  memberCode?: string;
  memberName: string;
  type?: 'PROFILE' | 'BANK' | 'ALL';
  currentData: ProfileDataSnapshot;
  requestedChanges: ProfileDataSnapshot;
  reason: string;
  status: ProfileChangeRequestStatus;
  submittedAt: string;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
}

export interface BackendDashboardSummary {
  activeMembersCount: number;
  totalMembersCount: number;
  totalKitCollections: string | number;
  generationPayoutLiability: string | number;
  skyFeeInfrastructureReserve?: string | number;
  totalRevenue?: string | number;
  totalOrdersCount?: number;
  ordersPipelineCounts?: {
    paid?: number;
    confirmed?: number;
    shipped?: number;
    delivered?: number;
    cancelled?: number;
  };
  totalBV?: number;
  pendingWithdrawalAmount?: string | number;
  qualifiedLeadersCount?: number;
  rankDistribution?: Record<string, number>;
  pendingActionQueues?: {
    pendingWithdrawals?: number;
    pendingKyc?: number;
    pendingProfileRequests?: number;
  };
}
