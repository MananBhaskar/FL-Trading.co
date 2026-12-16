import { IWalletService } from './wallet.service.interface';
import { walletMockService } from './wallet.mock';
import { walletLiveService } from './wallet.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const walletService: IWalletService = {
  getWalletData: (token) => (isMockMode() ? walletMockService.getWalletData(token) : walletLiveService.getWalletData(token)),
  requestWithdrawal: (payload, token) => (isMockMode() ? walletMockService.requestWithdrawal(payload, token) : walletLiveService.requestWithdrawal(payload, token)),
  claimWeeklyVault: (payload, token) => (isMockMode() ? walletMockService.claimWeeklyVault(payload, token) : walletLiveService.claimWeeklyVault(payload, token)),
  updateKyc: (payload, token) => (isMockMode() ? walletMockService.updateKyc(payload, token) : walletLiveService.updateKyc(payload, token)),
  updateBankDetails: (payload, token) => (isMockMode() ? walletMockService.updateBankDetails(payload, token) : walletLiveService.updateBankDetails(payload, token)),
};

export * from './wallet.service.interface';
export { walletMockService, walletLiveService };
