'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from '../../components/AppLink';
import { useRouter } from 'next/navigation';
import { 
  TrendingUp, 
  Coins, 
  Wallet, 
  Layers, 
  ShoppingBag, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter, 
  Search, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ChevronRight,
  ShieldCheck,
  Building2,
  Calendar,
  Lock,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useApp } from '@/context/AppContext';
import { earningsService } from '@/services/earnings';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';
import { 
  EarningsSummaryData, 
  EarningTransactionItem, 
  EarningsTransactionFilter 
} from '@/types/earnings';

function getTransactionStatusMeta(txn: EarningTransactionItem) {
  const upper = String(txn.status || '').trim().toUpperCase();
  const isWithdrawal = txn.type === 'Withdrawal Payout' || String(txn.id || '').startsWith('WDR-');

  if (isWithdrawal) {
    if (upper === 'PAID' || upper === 'SETTLED' || upper === 'CREDITED' || upper.includes('CREDITED')) {
      return {
        label: 'Paid',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        Icon: CheckCircle2,
      };
    }
    if (upper === 'APPROVED') {
      return {
        label: 'Approved',
        badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        Icon: ShieldCheck,
      };
    }
    if (upper === 'REJECTED' || upper === 'FAILED') {
      return {
        label: 'Rejected',
        badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        Icon: AlertCircle,
      };
    }
    if (upper === 'PROCESSING') {
      return {
        label: 'Processing',
        badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        Icon: Clock,
      };
    }
    return {
      label: 'Pending Approval',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      Icon: Clock,
    };
  }

  if (upper === 'PAID' || upper === 'SETTLED' || upper === 'CREDITED' || upper === 'CLEARED') {
    return {
      label: 'Settled',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      Icon: CheckCircle2,
    };
  }
  if (upper === 'REJECTED' || upper === 'FAILED') {
    return {
      label: 'Failed',
      badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      Icon: AlertCircle,
    };
  }
  return {
    label: 'Pending',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Icon: Clock,
  };
}

export default function MyEarningsPage() {
  const router = useRouter();
  const { user, accountStatus, showToast, companyInfo } = useApp();
  const isInactive = accountStatus !== 'ACTIVE';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<EarningsSummaryData | null>(null);

  // Transaction Ledger State
  const [transactions, setTransactions] = useState<EarningTransactionItem[]>([]);
  const [txnLoading, setTxnLoading] = useState(false);
  const [txnTotal, setTxnTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Fetch Summary
  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await earningsService.getEarningsSummary();
      if (res.success && res.data) {
        setSummary(res.data);
      } else {
        throw new Error(extractErrorMessage(res, 'Failed to load earnings summary'));
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Failed to load earnings data'));
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Transactions with Filters
  const fetchTransactions = useCallback(async () => {
    setTxnLoading(true);
    try {
      const filter: EarningsTransactionFilter = {
        type: typeFilter === 'ALL' ? undefined : typeFilter,
        search: searchQuery.trim() || undefined,
        page: 1,
        limit: 1000,
      };
      const res = await earningsService.getTransactions(filter);
      if (res.success && res.data) {
        setTransactions(res.data.transactions);
        setTxnTotal(res.data.total);
      } else if (!res.success) {
        showToast(extractErrorMessage(res, 'Could not load transaction ledger'), 'error');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Could not refresh transaction ledger'), 'error');
    } finally {
      setTxnLoading(false);
    }
  }, [typeFilter, searchQuery, showToast]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const visibleTransactions = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (transactions || []).filter((txn) => {
      const matchesType = typeFilter === 'ALL' || String(txn.type) === typeFilter;
      const matchesSearch =
        !q ||
        String(txn.id || '').toLowerCase().includes(q) ||
        String(txn.description || '').toLowerCase().includes(q) ||
        String(txn.status || '').toLowerCase().includes(q) ||
        String(txn.utrNumber || '').toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [transactions, typeFilter, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTransactions();
  };

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.dispatchEvent(new Event('app:back-navigation'));
      router.back();
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <MemberLayout title={`Commissions & Earnings • ${companyInfo.name || 'FL Trading.co'}`}>
      <div className="space-y-6 pb-12">
        {/* Back Navigation */}
        <div>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-sky-50 text-slate-700 hover:text-white border border-slate-200 hover:border-sky-300 shadow-2xs text-xs sm:text-sm font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Top Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#082f49] via-[#082f49] to-[#082f49] p-6 rounded-2xl border border-sky-500/20 shadow-xl">
          <div>
            <div className="flex items-center gap-2 mb-2 sm:mb-2.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 5×5 Matrix Duplication Payouts
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                5% TDS on Withdrawals
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Commissions & Earnings
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Track your 8-level generation commissions, repurchase income, and transaction history in real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                fetchSummary();
                fetchTransactions();
              }}
              disabled={loading || txnLoading}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#082f49] hover:bg-[#082f49] text-sky-200 rounded-xl text-xs sm:text-sm font-semibold border border-sky-500/30 transition-all cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${(loading || txnLoading) ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              href="/wallet"
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-sky-600 hover:from-emerald-400 hover:to-sky-500 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-lg shadow-sky-900/40 transition-all cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              Go to Wallet & Payouts
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Error Retry Banner */}
        {error && (
          <div className="p-5 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Failed to Load Earnings Data</h4>
                <p className="text-xs text-rose-300">{error}</p>
              </div>
            </div>
            <button
              onClick={fetchSummary}
              className="px-4 py-2 bg-rose-800 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && !summary && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 rounded-2xl bg-[#082f49]/80 border border-sky-500/20 animate-pulse p-5 space-y-3">
                  <div className="h-4 bg-sky-500/20 rounded w-1/2"></div>
                  <div className="h-8 bg-sky-500/30 rounded w-3/4"></div>
                  <div className="h-3 bg-sky-500/10 rounded w-1/3"></div>
                </div>
              ))}
            </div>
            <div className="h-64 rounded-2xl bg-[#082f49]/80 border border-sky-500/20 animate-pulse"></div>
          </div>
        )}

        {/* Empty State when API returns no summary */}
        {!loading && !error && !summary && (
          <div className="p-12 rounded-2xl bg-[#082f49] border border-sky-500/20 text-center space-y-3">
            <Coins className="w-10 h-10 text-sky-400/60 mx-auto" />
            <h3 className="text-base font-bold text-white">No Earnings Data Available</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Your earnings summary and commission ledger will appear here once synced with the backend.
            </p>
            <button
              onClick={fetchSummary}
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Refresh Earnings
            </button>
          </div>
        )}

        {/* Content Loaded */}
        {summary && (
          <>
            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Generation Wallet */}
              <div className="p-5 rounded-2xl bg-[#082f49] border border-sky-500/30 shadow-lg relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-sky-500/10 rounded-full blur-xl group-hover:bg-sky-500/20 transition-all"></div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-sky-300/80">Generation Income</span>
                  <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-300">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-white tracking-tight">
                  ₹{isInactive ? '0.00' : summary.wallet.generationWallet.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-sky-400/80 mt-1 flex items-center gap-1">
                  <span>{isInactive ? 'Locked • Activation Required' : '8 Generations • L1: ₹300 to L8: ₹51.20'}</span>
                </div>
              </div>

              {/* Repurchase Rate */}
              <div className="p-5 rounded-2xl bg-[#082f49] border border-sky-500/30 shadow-lg relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all"></div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-emerald-300/80">Repurchase Rate</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-300">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-white tracking-tight">
                  8%
                </div>
                <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1">
                  <span>{isInactive ? 'Locked • Activation Required' : 'Flat 8% across all 8 generations'}</span>
                </div>
              </div>

              {/* Total Repurchase Payout */}
              <div className="p-5 rounded-2xl bg-[#082f49] border border-sky-500/30 shadow-lg relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-sky-400/10 rounded-full blur-xl group-hover:bg-sky-400/20 transition-all"></div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-sky-300/80">Total Repurchase Payout</span>
                  <div className="w-8 h-8 rounded-lg bg-sky-400/20 flex items-center justify-center text-sky-300">
                    <Coins className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-white tracking-tight">
                  ₹{isInactive ? '0.00' : summary.repurchaseBreakdown.totalEarned.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-sky-400/80 mt-1 flex items-center gap-1">
                  <span>{isInactive ? 'Locked • Activation Required' : 'Credited directly to available balance without cuts'}</span>
                </div>
              </div>

              {/* Available Withdrawal */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#082f49] to-[#082f49] border border-sky-400/40 shadow-lg relative overflow-hidden group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-emerald-300">Available Balance</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-400/20 flex items-center justify-center text-emerald-300">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-white tracking-tight">
                  ₹{isInactive ? '0.00' : summary.wallet.availableWithdrawal.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-sky-300/90 mt-1 flex items-center justify-between">
                  <span>{isInactive ? 'Locked • Kit Required' : '5% TDS Applicable on Payout'}</span>
                  {isInactive ? (
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Activation Required: Please purchase your ₹1,500 Starter Kit to unlock payout withdrawals.', 'warning');
                        router.push('/activation');
                      }}
                      className="underline font-semibold hover:text-white cursor-pointer"
                    >
                      Activate &rarr;
                    </button>
                  ) : (
                    <Link href="/wallet" className="underline font-semibold hover:text-white">Withdraw &rarr;</Link>
                  )}
                </div>
              </div>
            </div>

            {/* 8-Level Generation Income Matrix Card */}
            <div className="p-6 rounded-2xl bg-[#082f49] border border-sky-500/20 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-sky-400" />
                    8-Level Generation Income Matrix
                  </h3>
                  <p className="text-xs text-slate-300">
                    Calculated from the ₹1,500 Starter Kit purchases across your 8 downline generations.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/20 self-start sm:self-auto">
                  Confirmed Payout Table
                </span>
              </div>

              {isInactive ? (
                <div className="p-8 text-center rounded-2xl bg-black/30 border border-sky-500/20 text-slate-300 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-white">Activation Required • 8-Level Generation Wallet Locked</h3>
                    <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                      Activate your associate ID with a ₹1,500 Starter Kit to unlock generation bonuses from L1 (₹300) down to L8 (₹51.20) across your 8-level downline matrix.
                    </p>
                  </div>
                  <button
                    onClick={() => router.push('/activation')}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
                  >
                    <span>Activate Starter Kit (₹1,500)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] table-fixed text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-sky-500/20 text-sky-300 font-semibold bg-[#0c4a6e]">
                        <th className="w-[22%] py-3.5 px-4 sm:px-5">Level</th>
                        <th className="w-[30%] py-3.5 px-4 sm:px-5">Role / Stage</th>
                        <th className="w-[24%] py-3.5 px-4 sm:px-5 text-center">Active Team</th>
                        <th className="w-[24%] py-3.5 px-4 sm:px-5 text-right">Total Earned</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-500/10">
                      {summary.generationBreakdown.map(item => {
                        const stageNames: Record<number, string> = {
                          1: 'Star Leader',
                          2: 'Silver Leader',
                          3: 'Gold Leader',
                          4: 'Ruby Leader',
                          5: 'Platinum Leader',
                          6: 'Diamond Leader',
                          7: 'Crown Leader',
                          8: 'King Leader',
                        };
                        return (
                          <tr key={item.level} className="hover:bg-sky-500/5 transition-colors">
                            <td className="w-[22%] py-3.5 px-4 sm:px-5 font-bold text-white whitespace-nowrap">
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold mr-2">
                                {item.level}
                              </span>
                              Level {item.level}
                            </td>
                            <td className="w-[30%] py-3.5 px-4 sm:px-5 text-slate-300 text-xs sm:text-sm">
                              {stageNames[item.level] || `Rank ${item.level}`}
                            </td>
                            <td className="w-[24%] py-3.5 px-4 sm:px-5 text-center text-slate-300 whitespace-nowrap">
                              {item.activeCount} <span className="text-[11px] text-slate-400">associates</span>
                            </td>
                            <td className="w-[24%] py-3.5 px-4 sm:px-5 text-right font-bold text-white whitespace-nowrap">
                              ₹{item.totalEarned.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-sky-500/30 bg-[#0c4a6e] font-bold text-white">
                        <td colSpan={3} className="py-3.5 px-4 sm:px-5 text-sky-300">Total Generation Earnings</td>
                        <td className="py-3.5 px-4 sm:px-5 text-right text-emerald-400 text-base whitespace-nowrap">
                          ₹{summary.wallet.generationWallet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            {/* Comprehensive Interactive Transaction Ledger */}
            <div className="p-6 rounded-2xl bg-[#082f49] border border-sky-500/20 shadow-xl space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                    Transaction Ledger & Earnings History
                  </h3>
                  <p className="text-xs text-slate-300">
                    Complete history of all generation commissions, repurchase income, wallet payments, and bank payouts.
                  </p>
                </div>

                {/* Filter and Search controls */}
                <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search ID or description..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="pl-9 pr-3 py-1.5 text-xs bg-[#0c4a6e] border border-sky-500/30 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 w-48 sm:w-56"
                    />
                  </div>

                  <select
                    value={typeFilter}
                    onChange={e => setTypeFilter(e.target.value)}
                    className="py-1.5 px-3 text-xs bg-[#0c4a6e] border border-sky-500/30 rounded-xl text-slate-200 focus:outline-none focus:border-sky-400 cursor-pointer"
                  >
                    <option value="ALL">All Types</option>
                    <option value="Generation Commission">Generation Commission</option>
                    <option value="Repurchase Commission">Repurchase Commission</option>
                    <option value="ORDER_PAYMENT">Wallet Order Payment</option>
                    <option value="Withdrawal Payout">Withdrawal Payout</option>
                  </select>

                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    Filter
                  </button>
                </form>
              </div>

              {/* Ledger Table */}
              {isInactive ? (
                <div className="p-8 text-center rounded-2xl bg-black/30 border border-sky-500/20 text-slate-300 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-white">No Transactions Recorded • Activation Required</h3>
                    <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                      Weekly Sunday midnight closing payouts and transaction credits will appear here once your account is activated with the Starter Kit.
                    </p>
                  </div>
                  <button
                    onClick={() => router.push('/activation')}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
                  >
                    <span>Activate Starter Kit Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="h-[420px] overflow-y-auto overflow-x-auto rounded-xl border border-sky-500/20">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="sticky top-0 z-10 bg-[#0c4a6e]">
                        <tr className="border-b border-sky-500/20 text-sky-300 font-semibold">
                          <th className="py-3 px-4">Txn ID / Date</th>
                          <th className="py-3 px-4">Type</th>
                          <th className="py-3 px-4">Description</th>
                          <th className="py-3 px-4 text-center">Status</th>
                          <th className="py-3 px-4 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sky-500/10">
                        {txnLoading && (
                          <tr>
                            <td colSpan={5} className="py-12 text-center text-slate-400 text-xs">
                              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-sky-400" />
                              Updating transactions...
                            </td>
                          </tr>
                        )}

                        {!txnLoading && visibleTransactions.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-14 text-center text-slate-400 text-xs">
                              <Coins className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                              {typeFilter === 'ALL' && !searchQuery.trim()
                                ? 'No earnings transactions recorded yet.'
                                : 'No transactions match the selected criteria.'}
                            </td>
                          </tr>
                        )}

                        {!txnLoading && visibleTransactions.map(txn => {
                          const isCredit = txn.amount >= 0;
                          const displayType =
                            String(txn.type) === 'ORDER_PAYMENT' ? 'Wallet Order Payment' : txn.type;
                          const statusMeta = getTransactionStatusMeta(txn);
                          const StatusIcon = statusMeta.Icon;
                          return (
                            <tr key={txn.id} className="hover:bg-sky-500/5 transition-colors">
                              <td className="py-3.5 px-4">
                                <span className="font-mono font-semibold text-white block text-xs">{txn.id}</span>
                                <span className="text-[11px] text-slate-400">{txn.date}</span>
                              </td>
                              <td className="py-3.5 px-4 font-medium text-slate-200">
                                {displayType}
                                {txn.level ? (
                                  <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] bg-sky-500/20 text-sky-300">
                                    L{txn.level}
                                  </span>
                                ) : null}
                              </td>
                              <td className="py-3.5 px-4 text-slate-300 text-xs max-w-xs">
                                <span className="block truncate">{txn.description}</span>
                                {txn.utrNumber && (
                                  <span className="text-[10px] font-mono text-emerald-300 block mt-0.5">
                                    UTR: {txn.utrNumber}
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                                >
                                  <StatusIcon className="w-3 h-3 shrink-0" />
                                  <span>{statusMeta.label}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right font-bold font-mono">
                                <span className={isCredit ? 'text-emerald-400' : 'text-rose-400'}>
                                  {isCredit ? '+' : '-'}₹{Math.abs(txn.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {!txnLoading && visibleTransactions.length > 0 && (
                    <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                      <span>Showing {visibleTransactions.length} of {txnTotal} transactions</span>
                      <span>Scroll inside the table to view all entries</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </MemberLayout>
  );
}
