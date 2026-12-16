import {
  EarningsSummaryResponse,
  EarningsTransactionsResponse,
  EarningsTransactionFilter,
} from '@/types/earnings';

export interface IEarningsService {
  getEarningsSummary(token?: string): Promise<EarningsSummaryResponse>;
  getTransactions(filter?: EarningsTransactionFilter, token?: string): Promise<EarningsTransactionsResponse>;
}
