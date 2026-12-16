import { IEarningsService } from './earnings.service.interface';
import {
  EarningsSummaryResponse,
  EarningsTransactionsResponse,
  EarningsTransactionFilter,
} from '@/types/earnings';
import { apiClient } from '@/services/apiClient';

export class EarningsLiveService implements IEarningsService {
  async getEarningsSummary(token?: string): Promise<EarningsSummaryResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await apiClient.get<EarningsSummaryResponse>('/api/member/earnings', { headers });
    return res;
  }

  async getTransactions(filter?: EarningsTransactionFilter, token?: string): Promise<EarningsTransactionsResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const params: Record<string, string | number | boolean | undefined> = {};
    if (filter?.type) params.type = filter.type;
    if (filter?.status) params.status = filter.status;
    if (filter?.search) params.search = filter.search;
    if (filter?.page) params.page = filter.page;
    if (filter?.limit) params.limit = filter.limit;

    const res = await apiClient.get<EarningsTransactionsResponse>('/api/member/earnings/transactions', {
      params,
      headers,
    });
    return res;
  }
}

export const earningsLiveService = new EarningsLiveService();
