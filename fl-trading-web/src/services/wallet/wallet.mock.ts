import { IWalletService } from './wallet.service.interface';
import {
  MIN_WITHDRAWAL_LIMIT,
  WalletResponse,
  WithdrawalRequestPayload,
  ClaimVaultPayload,
  WithdrawalResponse,
  KycUpdatePayload,
  BankUpdatePayload,
  WalletData,
} from '@/types/wallet';
import { MOCK_WALLET_DATA } from '@/mock/wallet.mock.data';

export class WalletMockService implements IWalletService {
  private walletData: WalletData = {
    ...MOCK_WALLET_DATA,
    walletOverview: { ...MOCK_WALLET_DATA.walletOverview },
    pastVaults: MOCK_WALLET_DATA.pastVaults ? [...MOCK_WALLET_DATA.pastVaults] : [],
  };

  async getWalletData(_token?: string): Promise<WalletResponse> {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      data: {
        ...this.walletData,
        walletOverview: { ...this.walletData.walletOverview },
        pastVaults: this.walletData.pastVaults ? [...this.walletData.pastVaults] : [],
      },
    };
  }

  async requestWithdrawal(payload: WithdrawalRequestPayload, _token?: string): Promise<WithdrawalResponse> {
    await new Promise(r => setTimeout(r, 150));
    if (!payload.amount || payload.amount <= 0) {
      return { success: false, error: 'Withdrawal amount must be greater than zero' };
    }
    if (payload.amount < MIN_WITHDRAWAL_LIMIT) {
      return {
        success: false,
        error: `Minimum withdrawal amount is ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')}. Amounts below ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} carry forward to the next week.`,
      };
    }
    if (payload.amount > this.walletData.walletOverview.availableWithdrawal) {
      return { success: false, error: 'Insufficient wallet balance' };
    }

    this.walletData.walletOverview.availableWithdrawal -= payload.amount;
    this.walletData.walletOverview.totalWithdrawn += payload.amount;

    const txn = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Withdrawal Payout',
      grossAmount: payload.amount,
      deductions: 0,
      netAmount: payload.amount,
      status: 'Pending Approval',
      channel: payload.mode,
      date: 'Today',
      description: `Payout claim via ${payload.mode} • Pending Admin Approval`,
    };

    return {
      success: true,
      message: `Claim request for ₹${payload.amount.toLocaleString('en-IN')} submitted! Pending Admin approval.`,
      data: txn,
    };
  }

  async claimWeeklyVault(payload: ClaimVaultPayload, _token?: string): Promise<WithdrawalResponse> {
    await new Promise(r => setTimeout(r, 150));
    if (!payload.amount || payload.amount < MIN_WITHDRAWAL_LIMIT) {
      return {
        success: false,
        error: `Minimum ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} is required to claim. Amounts below ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} carry forward to the next week.`,
      };
    }

    const vault = this.walletData.pastVaults?.find((v) => v.id === payload.vaultId);
    if (vault) {
      vault.status = 'Pending Approval';
      vault.disbursedAt = 'Pending Admin Approval';
    }

    return this.requestWithdrawal(
      {
        amount: payload.amount,
        mode: payload.mode || 'IMPS',
        vaultId: payload.vaultId,
        weekNumber: payload.weekNumber,
        year: payload.year,
        simulate: true,
      },
      _token
    );
  }

  async updateKyc(payload: KycUpdatePayload, _token?: string) {
    await new Promise(r => setTimeout(r, 100));
    this.walletData.kycDetails.pan = payload.pan;
    if (payload.aadhaar) this.walletData.kycDetails.aadhaar = payload.aadhaar;
    this.walletData.kycDetails.kycVerified = true;
    this.walletData.kycDetails.status = 'VERIFIED';
    return { success: true, data: this.walletData.kycDetails };
  }

  async updateBankDetails(payload: BankUpdatePayload, _token?: string) {
    await new Promise(r => setTimeout(r, 100));
    this.walletData.bankDetails = {
      account: payload.account,
      ifsc: payload.ifsc,
      bankName: payload.bankName,
      holderName: payload.holderName,
      upi: payload.upi || this.walletData.bankDetails.upi,
      status: 'VERIFIED',
    };
    return { success: true, data: this.walletData.bankDetails };
  }

  /**
   * Deduct product purchase amount from current week's generated withdrawal balance first,
   * then from available closed balance, and record an ORDER_PAYMENT debit entry.
   */
  deductForOrder(amount: number, referenceId: string, description?: string) {
    const deduct = Number(amount) || 0;
    if (deduct <= 0) return { success: true, deductedFromPending: 0, deductedFromAvailable: 0 };

    const pending = Number(this.walletData.walletOverview.pendingPayout || 0);
    const available = Number(this.walletData.walletOverview.availableWithdrawal || 0);
    if (pending + available < deduct) {
      return { success: false, error: 'Insufficient withdrawal wallet balance' };
    }

    const fromPending = Math.min(pending, deduct);
    const fromAvailable = Number((deduct - fromPending).toFixed(2));

    this.walletData.walletOverview.pendingPayout = Number((pending - fromPending).toFixed(2));
    this.walletData.walletOverview.availableWithdrawal = Number((available - fromAvailable).toFixed(2));

    this.walletData.recentTransactions.unshift({
      id: `ORD-DEBIT-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      type: 'ORDER_PAYMENT',
      amount: -deduct,
      bv: 0,
      status: 'Settled',
      description:
        description ||
        `Product Order Debit (₹${fromPending.toLocaleString('en-IN')} from Current Week + ₹${fromAvailable.toLocaleString('en-IN')} from Available)`,
      referenceId,
    });

    return {
      success: true,
      deductedFromPending: fromPending,
      deductedFromAvailable: fromAvailable,
    };
  }
}

export const walletMockService = new WalletMockService();
