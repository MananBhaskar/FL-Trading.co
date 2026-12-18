export type TransactionType =
  | 'Generation Payout'
  | 'Direct Referral Bonus'
  | 'Milestone Pool'
  | 'Monthly Fast-Track'
  | 'Retail Margin'
  | 'Withdrawal Payout'
  | 'ORDER_PAYMENT'
  | 'Wallet Order Debit';

export type TransactionStatus =
  | 'Credited'
  | 'Settled'
  | 'Processing'
  | 'Failed'
  | 'Pending'
  | 'PENDING'
  | 'REQUESTED'
  | 'APPROVED'
  | 'PAID'
  | 'REJECTED'
  | 'PROCESSING';

export interface EarningTransactionItem {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  bv: number;
  packs?: number;
  status: TransactionStatus;
  description: string;
  level?: number;
  fromAssociate?: string;
  fromAssociateName?: string;
  calculationNote?: string;
  referenceId?: string;
  utrNumber?: string;
  referenceNo?: string;
  deductions?: number;
  netAmount?: number;
  settledInVaultId?: string;
  closedAt?: string;
}

export interface GenerationRateBreakdown {
  level: number;
  rate: number;
  activeCount: number;
  totalEarned: number;
}

export interface RepurchaseCommissionBreakdown {
  packCount: number;
  ratePerPack: number;
  totalEarned: number;
  totalBV: number;
}

export interface EarningsBreakdown {
  generationEarnings: number;
  milestoneEarnings: number;
  fastTrackEarnings: number;
  retailMarginEarnings: number;
  repurchaseEarnings: number;
  totalEarned: number;
  totalWithdrawn: number;
}

export interface WalletSummary {
  balance: number;
  generationWallet: number;
  repurchaseBVWallet: number;
  availableWithdrawal: number;
  totalEarned: number;
  totalWithdrawn: number;
  pendingPayout: number;
  currency: string;
}

export interface EarningsSummaryData {
  wallet: WalletSummary;
  breakdown: EarningsBreakdown;
  generationBreakdown: GenerationRateBreakdown[];
  repurchaseBreakdown: RepurchaseCommissionBreakdown;
  transactions?: EarningTransactionItem[];
  recentTransactions: EarningTransactionItem[];
  fastTrackRewards?: any[];
  toursData?: any[];
}

export interface EarningsSummaryResponse {
  success: boolean;
  data: EarningsSummaryData;
  error?: string;
}

export interface EarningsTransactionFilter {
  type?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
}

export interface EarningsTransactionsResponse {
  success: boolean;
  data: {
    transactions: EarningTransactionItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    totalAmount: number;
  };
  error?: string;
}
