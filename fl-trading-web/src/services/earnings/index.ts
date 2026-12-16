import { IEarningsService } from './earnings.service.interface';
import { earningsMockService } from './earnings.mock';
import { earningsLiveService } from './earnings.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const earningsService: IEarningsService = {
  getEarningsSummary: (token) => (isMockMode() ? earningsMockService.getEarningsSummary(token) : earningsLiveService.getEarningsSummary(token)),
  getTransactions: (filters, token) => (isMockMode() ? earningsMockService.getTransactions(filters, token) : earningsLiveService.getTransactions(filters, token)),
};

export * from './earnings.service.interface';
export { earningsMockService, earningsLiveService };
