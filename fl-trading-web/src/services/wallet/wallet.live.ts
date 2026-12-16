import { IWalletService } from './wallet.service.interface';
import {
  MIN_WITHDRAWAL_LIMIT,
  WalletResponse,
  WithdrawalRequestPayload,
  ClaimVaultPayload,
  WithdrawalResponse,
  KycUpdatePayload,
  BankUpdatePayload,
} from '@/types/wallet';
import { apiClient } from '@/services/apiClient';

export class WalletLiveService implements IWalletService {
  async getWalletData(token?: string): Promise<WalletResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await apiClient.get<WalletResponse>('/api/member/wallet', { headers });
    return res;
  }

  async requestWithdrawal(payload: WithdrawalRequestPayload, token?: string): Promise<WithdrawalResponse> {
    if (!payload.amount || payload.amount < MIN_WITHDRAWAL_LIMIT) {
      return {
        success: false,
        error: `Minimum withdrawal amount is ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')}. Amounts below ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} carry forward to the next week.`,
      };
    }

    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (payload.idempotencyKey) headers['Idempotency-Key'] = payload.idempotencyKey;

    const res = await apiClient.post<WithdrawalResponse>('/api/member/withdraw', payload, { headers });
    return res;
  }

  async claimWeeklyVault(payload: ClaimVaultPayload, token?: string): Promise<WithdrawalResponse> {
    if (!payload.amount || payload.amount < MIN_WITHDRAWAL_LIMIT) {
      return {
        success: false,
        error: `Minimum ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} is required to claim. Amounts below ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} carry forward to the next week.`,
      };
    }

    return this.requestWithdrawal(
      {
        amount: payload.amount,
        mode: payload.mode || 'IMPS',
        vaultId: payload.vaultId,
        weekNumber: payload.weekNumber,
        year: payload.year,
        simulate: true,
        idempotencyKey: payload.idempotencyKey || `CLAIM-${payload.vaultId}-${Date.now()}`,
      },
      token
    );
  }

  async updateKyc(payload: KycUpdatePayload, token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await apiClient.post<{ success: boolean; data?: any; error?: string }>('/api/member/kyc', payload, {
      headers,
    });
    return res;
  }

  async updateBankDetails(payload: BankUpdatePayload, token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await apiClient.put<{ success: boolean; data?: any; error?: string }>('/api/member/bank', payload, {
      headers,
    });
    return res;
  }
}

export const walletLiveService = new WalletLiveService();
