import { IEarningsService } from './earnings.service.interface';
import {
  EarningsSummaryResponse,
  EarningsTransactionsResponse,
  EarningsTransactionFilter,
  EarningTransactionItem,
} from '@/types/earnings';
import { MOCK_EARNINGS_SUMMARY, MOCK_TRANSACTIONS } from '@/mock/earnings.mock.data';

export class EarningsMockService implements IEarningsService {
  private summary = { ...MOCK_EARNINGS_SUMMARY };
  private transactions: EarningTransactionItem[] = [...MOCK_TRANSACTIONS];

  async getEarningsSummary(_token?: string): Promise<EarningsSummaryResponse> {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      data: {
        ...this.summary,
        recentTransactions: this.transactions.slice(0, 5),
      },
    };
  }

  async getTransactions(filter?: EarningsTransactionFilter, _token?: string): Promise<EarningsTransactionsResponse> {
    await new Promise(r => setTimeout(r, 100));

    let list = [...this.transactions];

    if (filter?.type && filter.type !== 'ALL') {
      list = list.filter(t => t.type.toLowerCase().includes(filter.type!.toLowerCase()));
    }

    if (filter?.status && filter.status !== 'ALL') {
      list = list.filter(t => t.status.toLowerCase() === filter.status!.toLowerCase());
    }

    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        t =>
          t.id.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.fromAssociate && t.fromAssociate.toLowerCase().includes(q))
      );
    }

    const page = filter?.page || 1;
    const limit = filter?.limit || 10;
    const startIndex = (page - 1) * limit;
    const paged = list.slice(startIndex, startIndex + limit);
    const totalAmount = list.reduce((acc, t) => acc + (t.amount > 0 ? t.amount : 0), 0);

    return {
      success: true,
      data: {
        transactions: paged,
        total: list.length,
        page,
        limit,
        totalPages: Math.ceil(list.length / limit) || 1,
        totalAmount,
      },
    };
  }
}

export const earningsMockService = new EarningsMockService();
