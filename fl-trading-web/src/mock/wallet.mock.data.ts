import { WalletData } from '@/types/wallet';
import { MOCK_TRANSACTIONS } from '@/mock/earnings.mock.data';
import { MOCK_PAST_WEEKLY_VAULTS } from '@/data/weeklyVaultData';

export const MOCK_WALLET_DATA: WalletData = {
  walletOverview: {
    generationWallet: 20000,
    repurchaseBVWallet: 3450,
    availableWithdrawal: 28450,
    carriedForwardBalance: 640,
    totalEarned: 29950,
    totalWithdrawn: 2700,
    pendingPayout: 2700,
    currency: 'INR',
  },
  kycDetails: {
    pan: 'ABCPS1234F',
    aadhaar: 'XXXX-XXXX-8921',
    kycVerified: true,
    status: 'VERIFIED',
  },
  bankDetails: {
    account: '912384729103',
    ifsc: 'HDFC0001234',
    bankName: 'HDFC Bank',
    holderName: 'Pooja Sharma',
    upi: 'pooja@okhdfcbank',
    status: 'VERIFIED',
  },
  payoutSchedule: {
    withdrawalWindow: {
      isOpen: true,
      dayWindow: 'Claim anytime after Sunday closing (Min ₹1,000 • Admin approval required)',
      timezone: 'Asia/Kolkata',
    },
    nextSundayClosing: 'Sunday at 23:59:59 IST',
  },
  recentTransactions: MOCK_TRANSACTIONS,
  pastVaults: MOCK_PAST_WEEKLY_VAULTS.map((v) => ({
    ...v,
    status: v.status,
  })),
};
