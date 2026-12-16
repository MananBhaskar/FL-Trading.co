import {
  WalletResponse,
  WithdrawalRequestPayload,
  ClaimVaultPayload,
  WithdrawalResponse,
  KycUpdatePayload,
  BankUpdatePayload,
} from '@/types/wallet';

export interface IWalletService {
  getWalletData(token?: string): Promise<WalletResponse>;
  requestWithdrawal(payload: WithdrawalRequestPayload, token?: string): Promise<WithdrawalResponse>;
  claimWeeklyVault(payload: ClaimVaultPayload, token?: string): Promise<WithdrawalResponse>;
  updateKyc(payload: KycUpdatePayload, token?: string): Promise<{ success: boolean; data?: any; error?: string }>;
  updateBankDetails(payload: BankUpdatePayload, token?: string): Promise<{ success: boolean; data?: any; error?: string }>;
}
