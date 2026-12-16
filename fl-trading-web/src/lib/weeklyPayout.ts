import type { DashboardData } from '@/types/member';
import type { Vault2PastWeekApi, WalletData } from '@/types/wallet';
import { getCurrentWeekTimeline, getMemberWeekNumber } from '@/data/weeklyVaultData';

export interface WeeklyPayoutSummary {
  lastWeekPayout: number;
  availableInWallet: number;
  generationWallet: number;
  weekLabel: string;
  closedAtLabel: string;
  hasClosedPayout: boolean;
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

/**
 * Derive a unified Weekly Payout summary for both Dashboard and Wallet pages.
 * Prefers explicit backend `lastWeekPayout` / `lastWeekClosing` or `pastVaults[0]`,
 * and falls back to settled commissions from the previous Monday-Sunday cycle.
 */
export function resolveWeeklyPayoutSummary(options: {
  isInactive?: boolean;
  dashboardData?: Partial<DashboardData> | any;
  walletData?: Partial<WalletData> | any;
}): WeeklyPayoutSummary {
  const { isInactive = false, dashboardData, walletData } = options;

  if (isInactive) {
    return {
      lastWeekPayout: 0,
      availableInWallet: 0,
      generationWallet: 0,
      weekLabel: 'Locked until Kit Activation',
      closedAtLabel: 'Sunday 12:00 AM Closing',
      hasClosedPayout: false,
    };
  }

  const kpis = dashboardData?.kpis;
  const overview = walletData?.walletOverview;

  const availableInWallet =
    toFiniteNumber(overview?.availableWithdrawal) ??
    toFiniteNumber(kpis?.availableWithdrawal) ??
    0;

  const generationWallet =
    toFiniteNumber(overview?.generationWallet) ??
    toFiniteNumber(kpis?.generationWallet) ??
    0;

  // 1. Prefer explicit backend lastWeekPayout / lastWeekClosing fields
  const explicitClosing =
    walletData?.lastWeekClosing ||
    dashboardData?.lastWeekClosing ||
    null;

  const explicitAmount =
    toFiniteNumber(explicitClosing?.amount) ??
    toFiniteNumber(overview?.lastWeekPayout) ??
    toFiniteNumber(walletData?.lastWeekPayout) ??
    toFiniteNumber(kpis?.lastWeekPayout) ??
    toFiniteNumber(dashboardData?.lastWeekPayout);

  if (explicitAmount !== null) {
    const weekLabel =
      explicitClosing?.dateRange ||
      (explicitClosing?.weekNumber ? `Week ${explicitClosing.weekNumber} Closing` : null) ||
      overview?.lastWeekLabel ||
      kpis?.lastWeekLabel ||
      'Last Sunday Closing';

    const closedAtLabel =
      explicitClosing?.closedAt ||
      overview?.lastWeekClosedAt ||
      kpis?.lastWeekClosedAt ||
      (explicitAmount > 0 ? 'Credited to Wallet' : 'No Payout Last Week');

    return {
      lastWeekPayout: explicitAmount,
      availableInWallet,
      generationWallet,
      weekLabel,
      closedAtLabel,
      hasClosedPayout: explicitAmount > 0,
    };
  }

  // 2. Fallback to latest archived week in pastVaults[]
  const pastVaults: Vault2PastWeekApi[] = Array.isArray(walletData?.pastVaults)
    ? walletData.pastVaults
    : [];
  if (pastVaults.length > 0) {
    const latest = pastVaults[0];
    const amt =
      toFiniteNumber(latest.totalWithdrawalAmount) ??
      toFiniteNumber(latest.netCreditedAmount) ??
      0;
    const rawStatus = String(latest.status || '');
    const statusLabel = rawStatus.includes('Carried Forward')
      ? 'Carried Forward (< ₹1,000)'
      : rawStatus === 'Pending Approval'
      ? 'Pending Admin Approval'
      : rawStatus === 'Ready to Claim'
      ? 'Ready to Claim in Vault 2'
      : latest.closedOn
      ? `Closed ${latest.closedOn}`
      : 'Closed in Vault 2';

    return {
      lastWeekPayout: amt,
      availableInWallet,
      generationWallet,
      weekLabel: latest.dateRange || `Week ${latest.weekNumber} Closing`,
      closedAtLabel: statusLabel,
      hasClosedPayout: amt > 0,
    };
  }

  // 3. Compatibility fallback: sum Settled positive transactions from the previous week
  // (or latest settled week before current week) if backend has not yet added lastWeekPayout
  const txns: any[] = Array.isArray(walletData?.recentTransactions)
    ? walletData.recentTransactions
    : [];

  const { startDate: currentWeekStart } = getCurrentWeekTimeline();
  const prevWeekEnd = new Date(currentWeekStart.getTime() - 1);
  const prevWeekStart = new Date(currentWeekStart);
  prevWeekStart.setDate(prevWeekStart.getDate() - 7);
  prevWeekStart.setHours(0, 0, 0, 0);

  const settledTxns = txns.filter((t) => {
    const amt = Number(t?.amount) || 0;
    const status = String(t?.status || '').toLowerCase();
    return amt > 0 && (status === 'settled' || status === 'cleared');
  });

  const prevWeekSettled = settledTxns.filter((t) => {
    const d = t?.date ? new Date(t.date) : null;
    if (!d || isNaN(d.getTime())) return false;
    return d >= prevWeekStart && d <= prevWeekEnd;
  });

  if (prevWeekSettled.length > 0) {
    const amt = prevWeekSettled.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const weekNumber = getMemberWeekNumber(prevWeekStart, dashboardData?.member?.joinedDate);
    return {
      lastWeekPayout: amt,
      availableInWallet,
      generationWallet,
      weekLabel: `Week ${weekNumber} • Last Sunday Closing`,
      closedAtLabel: 'Credited to Wallet',
      hasClosedPayout: amt > 0,
    };
  }

  return {
    lastWeekPayout: 0,
    availableInWallet,
    generationWallet,
    weekLabel: 'Next Closing: Sunday Midnight',
    closedAtLabel: availableInWallet > 0 ? 'Wallet Balance Ready' : 'Awaiting First Sunday Closing',
    hasClosedPayout: false,
  };
}
