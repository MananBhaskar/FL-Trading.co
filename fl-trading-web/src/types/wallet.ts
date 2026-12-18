import { EarningTransactionItem } from './earnings';

export const MIN_WITHDRAWAL_LIMIT = 1000;

export interface WalletOverview {
  generationWallet: number;
  repurchaseBVWallet: number;
  availableWithdrawal: number;
  carriedForwardBalance?: number;
  lastWeekPayout?: number;
  lastWeekLabel?: string;
  lastWeekClosedAt?: string;
  totalEarned: number;
  totalWithdrawn: number;
  pendingPayout: number;
  currency: string;
}

export interface KycDetails {
  pan: string;
  aadhaar: string;
  kycVerified: boolean;
  status: 'VERIFIED' | 'PENDING' | 'REJECTED';
}

export interface BankAccountDetails {
  account: string;
  ifsc: string;
  bankName: string;
  holderName: string;
  upi: string;
  status: 'VERIFIED' | 'PENDING';
}

export interface PayoutSchedule {
  withdrawalWindow: {
    isOpen: boolean;
    dayWindow: string;
    timezone: string;
  };
  nextSundayClosing: string;
}

export interface VaultSourceApiItem {
  id: string;
  date: string;
  sourceType: 'Generation Bonus' | 'Repurchase BV Bonus';
  level: number;
  levelName?: string;
  associateId?: string;
  associateName?: string;
  description: string;
  calculationNote?: string;
  bv?: number;
  packs?: number;
  amount: number;
  status?: 'Accrued for Weekly Closing' | 'Accrued for Sunday Auto-Credit' | 'Settled';
}

export interface Vault1CurrentWeekApi {
  weekNumber: number;
  year: number;
  startDateFormatted?: string;
  endDateFormatted?: string;
  dateRangeLabel?: string;
  generationCount: number;
  generationAmount: number;
  generationBreakdownLabel?: string;
  bvVolume: number;
  bvAmount: number;
  repurchasePacks: number;
  withdrawalAmount: number;
  carriedForwardIn?: number;
  isClosed?: boolean;
  closingTargetIST?: string;
  sources: VaultSourceApiItem[];
}

export type Vault2PastWeekStatus =
  | 'Carried Forward (Below ₹1,000)'
  | 'Ready to Withdraw'
  | 'Ready to Claim'
  | 'Pending Approval'
  | 'Approved (Processing Payout)'
  | 'Credited to Bank Account'
  | 'Rejected'
  | 'Auto-Credited to Bank Account'
  | 'Processing Bank Credit'
  | 'Failed'
  | 'Settled';

export interface Vault2PastWeekApi {
  id: string;
  weekNumber: number;
  year: number;
  dateRange: string;
  closedOn: string;
  generationCount: number;
  generationAmount: number;
  bvVolume: number;
  bvAmount: number;
  repurchasePacks: number;
  totalWithdrawalAmount: number;
  carriedForwardAmount?: number;
  deductions: number;
  netCreditedAmount: number;
  status: Vault2PastWeekStatus | string;
  withdrawalStatus?: string | null;
  withdrawalId?: string | number;
  rejectionReason?: string;
  bankName: string;
  maskedAccount: string;
  ifsc: string;
  utrNumber: string;
  disbursedAt: string;
  sources?: VaultSourceApiItem[];
}

export interface WalletData {
  walletOverview: WalletOverview;
  lastWeekClosing?: {
    amount: number;
    weekNumber?: number;
    year?: number;
    dateRange?: string;
    closedAt?: string;
  };
  kycDetails: KycDetails;
  bankDetails: BankAccountDetails;
  payoutSchedule: PayoutSchedule;
  recentTransactions: EarningTransactionItem[];
  currentWeek?: Vault1CurrentWeekApi;
  pastVaults?: Vault2PastWeekApi[];
}

export interface WalletResponse {
  success: boolean;
  data: WalletData;
  error?: string;
}

export interface WithdrawalRequestPayload {
  amount: number;
  mode: 'IMPS' | 'UPI';
  vaultId?: string;
  weekNumber?: number;
  year?: number;
  simulate?: boolean;
  idempotencyKey?: string;
}

export interface ClaimVaultPayload {
  vaultId: string;
  amount: number;
  weekNumber?: number;
  year?: number;
  mode?: 'IMPS' | 'UPI';
  idempotencyKey?: string;
}

export interface WithdrawalResponse {
  success: boolean;
  message?: string;
  data?: {
    id: string;
    type: string;
    grossAmount: number;
    deductions: number;
    netAmount: number;
    status: string;
    channel: string;
    date?: string;
    description?: string;
  };
  error?: string;
}

export interface KycUpdatePayload {
  pan: string;
  aadhaar?: string;
}

export interface BankUpdatePayload {
  account: string;
  ifsc: string;
  bankName: string;
  holderName: string;
  upi?: string;
}
