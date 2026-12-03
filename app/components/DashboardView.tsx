'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Users,
  CreditCard,
  Award,
  Clock,
  CheckCircle,
  Truck,
  ChevronRight,
  Layers,
  UserCheck,
  XCircle,
  ArrowRight,
  X,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Crown,
  BarChart3
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ProfileChangeRequest, RankType } from '../types';

const RANK_STYLES: Array<{
  rank: RankType;
  level: number;
  dotColor: string;
  badgeBg: string;
  borderHover: string;
  emoji: string;
  gradient: string;
}> = [
  { rank: 'Star', level: 1, dotColor: '#FFB020', badgeBg: 'bg-amber-50 text-amber-800 border-amber-200/80', borderHover: 'hover:border-amber-300', emoji: '⭐', gradient: 'from-amber-400 to-orange-500' },
  { rank: 'Silver', level: 2, dotColor: '#94A3B8', badgeBg: 'bg-slate-100 text-slate-700 border-slate-200', borderHover: 'hover:border-slate-300', emoji: '🥈', gradient: 'from-slate-400 to-slate-500' },
  { rank: 'Gold', level: 3, dotColor: '#EAB308', badgeBg: 'bg-yellow-50 text-yellow-800 border-yellow-200/80', borderHover: 'hover:border-yellow-300', emoji: '🥇', gradient: 'from-yellow-400 to-amber-500' },
  { rank: 'Ruby', level: 4, dotColor: '#F12B62', badgeBg: 'bg-rose-50 text-rose-800 border-rose-200/80', borderHover: 'hover:border-rose-300', emoji: '💎', gradient: 'from-rose-400 to-pink-600' },
  { rank: 'Platinum', level: 5, dotColor: '#0D9488', badgeBg: 'bg-teal-50 text-teal-800 border-teal-200/80', borderHover: 'hover:border-teal-300', emoji: '🏆', gradient: 'from-teal-400 to-emerald-600' },
  { rank: 'Diamond', level: 6, dotColor: '#3B82F6', badgeBg: 'bg-blue-50 text-blue-800 border-blue-200/80', borderHover: 'hover:border-blue-300', emoji: '💠', gradient: 'from-blue-400 to-indigo-600' },
  { rank: 'Crown', level: 7, dotColor: '#A855F7', badgeBg: 'bg-purple-50 text-purple-800 border-purple-200/80', borderHover: 'hover:border-purple-300', emoji: '👑', gradient: 'from-purple-400 to-violet-600' },
  { rank: 'King', level: 8, dotColor: '#D97706', badgeBg: 'bg-orange-50 text-orange-800 border-orange-200/80', borderHover: 'hover:border-orange-300', emoji: '🔱', gradient: 'from-orange-400 to-red-600' }
];

export const DashboardView: React.FC = () => {
  const {
    stats,
    orders,
    associates,
    profileRequests,
    dashboardSummary,
    refreshDashboardSummary,
    refreshWithdrawals,
    refreshOrders,
    refreshMembers,
    refreshProfileRequests,
    approveProfileRequest,
    rejectProfileRequest,
    setCurrentTab,
    setSelectedOrder,
    tr
  } = useAdmin();

  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [processingReqId, setProcessingReqId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ProfileChangeRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRankModal, setShowRankModal] = useState(false);

  useEffect(() => {
    void Promise.all([
      refreshDashboardSummary(),
      refreshOrders(),
      refreshWithdrawals(),
      refreshProfileRequests(),
      refreshMembers()
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefreshDashboard = async () => {
    if (isRefreshingAll) return;
    setIsRefreshingAll(true);
    try {
      await Promise.all([
        refreshDashboardSummary(),
        refreshWithdrawals(),
        refreshOrders(),
        refreshMembers(),
        refreshProfileRequests()
      ]);
    } finally {
      setIsRefreshingAll(false);
    }
  };

  // Rank Counts
  const rankDistribution = RANK_STYLES.map(meta => ({
    ...meta,
    count:
      dashboardSummary?.rankDistribution && dashboardSummary.rankDistribution[meta.rank] !== undefined
        ? Number(dashboardSummary.rankDistribution[meta.rank])
        : associates.filter(a => a.rank === meta.rank).length
  }));
  const qualifiedLeadersCount =
    dashboardSummary?.qualifiedLeadersCount ??
    associates.filter(a => a.rank !== 'Registered Associate').length;
  const totalRanked = rankDistribution.reduce((s, r) => s + r.count, 0);

  // Live Order Pipeline
  const urgentOrders = orders.filter(o => o.fulfillmentStatus === 'Confirmed');
  const paidOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.paid ??
    orders.filter(o => o.paymentStatus === 'Paid').length;
  const shippedOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.shipped ??
    orders.filter(o => o.fulfillmentStatus === 'Shipped').length;
  const deliveredOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.delivered ??
    orders.filter(o => o.fulfillmentStatus === 'Delivered').length;

  // Pending Profile Edit Requests
  const pendingProfileRequests = profileRequests.filter(
    r => r.status === 'PENDING_APPROVAL'
  );

  const handleQuickApprove = async (requestId: string) => {
    if (processingReqId) return;
    setProcessingReqId(requestId);
    try {
      await approveProfileRequest(requestId);
    } finally {
      setProcessingReqId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || processingReqId) return;
    setProcessingReqId(rejectTarget.id);
    try {
      const ok = await rejectProfileRequest(rejectTarget.id, rejectReason.trim() || undefined);
      if (ok) {
        setRejectTarget(null);
        setRejectReason('');
      }
    } finally {
      setProcessingReqId(null);
    }
  };

  const buildFieldDiffs = (req: ProfileChangeRequest) => {
    const diffs: Array<{ label: string; oldVal: string; newVal: string }> = [];
    if (req.currentData.name !== req.requestedChanges.name) {
      diffs.push({ label: 'Name', oldVal: req.currentData.name || '—', newVal: req.requestedChanges.name || '—' });
    }
    if (req.currentData.phone !== req.requestedChanges.phone) {
      diffs.push({ label: 'Phone', oldVal: req.currentData.phone || '—', newVal: req.requestedChanges.phone || '—' });
    }
    if (req.currentData.email !== req.requestedChanges.email) {
      diffs.push({ label: 'Email', oldVal: req.currentData.email || '—', newVal: req.requestedChanges.email || '—' });
    }
    const oldAddr = [req.currentData.address?.street, req.currentData.address?.city, req.currentData.address?.state, req.currentData.address?.pincode].filter(Boolean).join(', ');
    const newAddr = [req.requestedChanges.address?.street, req.requestedChanges.address?.city, req.requestedChanges.address?.state, req.requestedChanges.address?.pincode].filter(Boolean).join(', ');
    if (oldAddr !== newAddr) {
      diffs.push({ label: 'Address', oldVal: oldAddr || '—', newVal: newAddr || '—' });
    }
    return diffs;
  };

  const activationPct = Math.round(
    (stats.activeAssociates / Math.max(1, stats.totalAssociates)) * 100
  );

  return (
    <div className="space-y-4 sm:space-y-5 min-w-0 max-w-full">
      {/* Executive Header Bar */}
      <div className="neu-card p-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0 max-w-full">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#04433d] to-[#0d9488] text-white flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-tight">
              {tr('Operations Overview')}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {tr('Live summary of registrations, orders, approvals & payouts')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          <button type="button" onClick={() => setCurrentTab('profile-approvals')} className="neu-btn px-3 py-2 text-xs">
            <UserCheck className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>{tr('Approvals')} ({stats.pendingProfileRequestsCount})</span>
          </button>
          <button type="button" onClick={() => setCurrentTab('orders')} className="neu-btn px-3 py-2 text-xs">
            <ShoppingBag className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>{tr('Orders')} ({stats.processingOrdersCount})</span>
          </button>
          <button
            type="button"
            onClick={handleRefreshDashboard}
            disabled={isRefreshingAll}
            className="neu-btn-primary px-3 py-2 text-xs disabled:opacity-60"
            title="Sync all live data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingAll ? 'animate-spin' : ''}`} />
            <span>{isRefreshingAll ? tr('Syncing...') : tr('Sync Live')}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. Sales Revenue */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-white to-teal-50/70 border border-teal-200/80 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#04433d] to-[#0d9488]" />
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-teal-400/15 blur-xl pointer-events-none" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-teal-800/80 uppercase tracking-wider block">
                {tr('Total Revenue')}
              </span>
              <p className="text-2xl sm:text-[28px] font-black text-slate-900 mt-1.5 tracking-tight tabular-nums leading-none">
                ₹{stats.totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#04433d] to-[#0d9488] text-white flex items-center justify-center font-black text-lg shadow-md shadow-teal-900/15 shrink-0">
              ₹
            </div>
          </div>
        </div>

        {/* 2. Network Users */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-white to-emerald-50/70 border border-emerald-200/80 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 to-teal-500" />
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-emerald-400/15 blur-xl pointer-events-none" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-emerald-800/80 uppercase tracking-wider block">
                {tr('Network Users')}
              </span>
              <p className="text-2xl sm:text-[28px] font-black text-slate-900 mt-1.5 tracking-tight tabular-nums leading-none">
                {stats.totalAssociates} <span className="text-xs font-bold text-emerald-700/70">{tr('Members')}</span>
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-900/15 shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* 3. Business Volume */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-white to-purple-50/70 border border-purple-200/80 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 to-indigo-500" />
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-purple-400/15 blur-xl pointer-events-none" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-purple-800/80 uppercase tracking-wider block">
                {tr('Business Volume')}
              </span>
              <p className="text-2xl sm:text-[28px] font-black text-slate-900 mt-1.5 tracking-tight tabular-nums leading-none">
                {stats.totalBV.toLocaleString('en-IN')} <span className="text-xs font-extrabold text-purple-600">BV</span>
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-purple-900/15 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* 4. Payout Claims */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-white to-amber-50/70 border border-amber-200/80 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-amber-800/80 uppercase tracking-wider block">
                {tr('Pending Payouts')}
              </span>
              <p className="text-2xl sm:text-[28px] font-black text-slate-900 mt-1.5 tracking-tight tabular-nums leading-none">
                ₹{stats.pendingPayoutTotal.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-900/15 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Compact Rank Distribution Strip ── */}
      <button
        type="button"
        onClick={() => setShowRankModal(true)}
        className="w-full neu-card px-4 py-3.5 flex items-center gap-3 cursor-pointer hover:border-purple-300/80 transition-colors group"
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#04433d] to-[#0d9488] text-white flex items-center justify-center shrink-0">
          <Award className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-slate-800">{tr('5×5 Matrix Leadership')}</span>
            <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
              {qualifiedLeadersCount} {tr('Ranked')}
            </span>
          </div>
          {/* Mini rank bar */}
          <div className="flex items-center gap-0.5 h-2.5 rounded-full overflow-hidden bg-slate-100">
            {rankDistribution.map(item => {
              const pct = totalRanked > 0 ? (item.count / Math.max(1, stats.totalAssociates)) * 100 : 0;
              return pct > 0 ? (
                <div
                  key={item.rank}
                  className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                  style={{ width: `${Math.max(pct, 2)}%`, backgroundColor: item.dotColor }}
                  title={`${item.rank}: ${item.count}`}
                />
              ) : null;
            })}
            {/* Unranked portion */}
            <div
              className="h-full bg-slate-200 rounded-r-full"
              style={{ flex: 1 }}
              title={`Unranked: ${Math.max(0, stats.totalAssociates - qualifiedLeadersCount)}`}
            />
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {rankDistribution.filter(r => r.count > 0).slice(0, 4).map(item => (
            <span key={item.rank} className="text-sm" title={`${item.rank}: ${item.count}`}>{item.emoji}</span>
          ))}
          <BarChart3 className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors ml-1" />
        </div>
      </button>

      {/* Main Two-Column Action Queues */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Profile Edit Approval Queue */}
        <div className="xl:col-span-6 neu-card p-5 flex flex-col h-[480px] sm:h-[540px]">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 shrink-0">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center text-[#0d9488] shrink-0 mt-0.5">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-bold text-slate-900 text-sm sm:text-base">{tr('Profile Edit Approvals')}</h2>
                  {stats.pendingProfileRequestsCount > 0 && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      {stats.pendingProfileRequestsCount} {tr('Pending')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{tr('Verify member profile edits from the website.')}</p>
              </div>
            </div>
            <button type="button" onClick={() => setCurrentTab('profile-approvals')} className="text-xs font-bold text-[#0d9488] hover:text-[#04433d] inline-flex items-center gap-0.5 shrink-0 cursor-pointer">
              <span>{tr('View All')}</span><ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3 flex-1 min-h-0 overflow-y-auto pr-1.5">
            {pendingProfileRequests.length === 0 ? (
              <div className="h-full min-h-[200px] flex flex-col items-center justify-center p-6 text-center text-slate-400 text-sm bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-600 text-xs">{tr('No pending profile edit requests')}</p>
              </div>
            ) : (
              pendingProfileRequests.map(req => {
                const diffs = buildFieldDiffs(req);
                return (
                  <div key={req.id} className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-3 hover:border-teal-300/80 transition-colors">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[11px] font-bold text-[#04433d] bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">{req.memberCode || req.memberId}</span>
                        <span className="text-sm font-bold text-slate-900 truncate">{req.memberName}</span>
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-slate-400">{req.id}</span>
                    </div>

                    <div className="space-y-1.5 bg-white rounded-xl p-3 border border-slate-200/70 text-xs">
                      {diffs.length === 0 ? (
                        <p className="text-slate-600 font-medium">Requested profile update review</p>
                      ) : (
                        diffs.map(d => (
                          <div key={d.label} className="flex items-center gap-1.5 flex-wrap leading-relaxed">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 min-w-[54px]">{d.label}:</span>
                            <span className="text-slate-400 line-through truncate max-w-[150px]">{d.oldVal}</span>
                            <ArrowRight className="w-3 h-3 text-[#0d9488] shrink-0" />
                            <span className="font-bold text-slate-900 break-words">{d.newVal}</span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        <strong className="text-slate-700">Reason:</strong> {req.reason}
                      </p>
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={processingReqId === req.id}
                          onClick={() => { setRejectTarget(req); setRejectReason(''); }}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 cursor-pointer inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" /><span>Reject</span>
                        </button>
                        <button
                          type="button"
                          disabled={processingReqId === req.id}
                          onClick={() => handleQuickApprove(req.id)}
                          className="px-3.5 py-1.5 rounded-xl text-[11px] font-bold text-white bg-[#04433d] hover:bg-[#065f56] shadow-xs cursor-pointer inline-flex items-center gap-1 transition-colors disabled:opacity-60"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{processingReqId === req.id ? 'Saving...' : 'Approve'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Orders Pending Dispatch */}
        <div className="xl:col-span-6 neu-card p-5 flex flex-col h-[480px] sm:h-[540px]">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 shrink-0">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">{tr('Orders Pending Dispatch')}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{tr('Activation kits & repurchase orders from member website.')}</p>
              </div>
            </div>
            <button type="button" onClick={() => setCurrentTab('orders')} className="text-xs font-bold text-[#0d9488] hover:text-[#04433d] inline-flex items-center gap-0.5 shrink-0 cursor-pointer">
              <span>{tr('All Orders')} ({orders.length})</span><ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pipeline Counters */}
          <div className="grid grid-cols-3 gap-2.5 mt-4 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-amber-50/80 border border-amber-200/80 text-center">
              <p className="text-sm font-black text-amber-800 tabular-nums">{stats.processingOrdersCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">{tr('Confirmed')}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-blue-50/80 border border-blue-200/80 text-center">
              <p className="text-sm font-black text-blue-800 tabular-nums">{shippedOrdersCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">{tr('Shipped')}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-center">
              <p className="text-sm font-black text-emerald-800 tabular-nums">{deliveredOrdersCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">{tr('Delivered')}</p>
            </div>
          </div>

          {/* Urgent Order Cards */}
          <div className="mt-4 space-y-3 flex-1 min-h-0 overflow-y-auto pr-1.5">
            {urgentOrders.length === 0 ? (
              <div className="h-full min-h-[200px] flex flex-col items-center justify-center p-6 text-center text-slate-400 text-sm bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-600 text-xs">{tr('All current orders have been dispatched!')}</p>
              </div>
            ) : (
              urgentOrders.map(order => (
                <div key={order.orderId} className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-2.5 hover:border-teal-300/80 transition-colors">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200">{order.orderId}</span>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">{tr(order.fulfillmentStatus)}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900 text-sm tabular-nums">₹{order.amount.toLocaleString('en-IN')}</span>
                      <span className="ml-1.5 text-[10px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">{order.bv} BV</span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {order.shippingAddress.name}
                        {order.shippingAddress.city ? ` • ${order.shippingAddress.city}` : ''}
                        {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{order.items.map(i => `${i.quantity}× ${i.name}`).join(', ')}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="shrink-0 self-end sm:self-center bg-white hover:bg-teal-50 text-[#04433d] px-3 py-1.5 rounded-xl text-[11px] font-bold border border-teal-200 transition-colors cursor-pointer"
                    >
                      {tr('Process & Invoice')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          5×5 MATRIX RANK DISTRIBUTION — PREMIUM MODAL
         ═══════════════════════════════════════════════════════════════════ */}
      {showRankModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowRankModal(false)}
        >
          <div
            className="relative bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200/90 overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header — dark gradient */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#04433d] via-[#065f56] to-[#0d9488] px-6 py-5">
              <div className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/[0.05]" />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                    <Award className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <h2 className="font-black text-white text-base sm:text-lg tracking-tight">
                      5×5 Matrix Leadership Ranks
                    </h2>
                    <p className="text-[11px] text-teal-200/80 font-medium mt-0.5">
                      {qualifiedLeadersCount} ranked leaders out of {stats.totalAssociates} total members
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRankModal(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Summary stats row */}
              <div className="relative z-10 mt-4 flex items-center gap-3 flex-wrap">
                <span className="text-[11px] font-extrabold text-white bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20">
                  {qualifiedLeadersCount} / {stats.totalAssociates} Ranked
                </span>
                <span className="text-[11px] font-extrabold text-white bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20">
                  Total BV: {stats.totalBV.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] font-extrabold text-white bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20">
                  Kits: ₹{Number(dashboardSummary?.totalKitCollections ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Modal Body — rank cards */}
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {rankDistribution.map(item => {
                  const totalMembers = Math.max(1, stats.totalAssociates);
                  const pct = Math.round((item.count / totalMembers) * 100);
                  return (
                    <div
                      key={item.rank}
                      className={`relative rounded-2xl border border-slate-200/90 bg-white p-4 ${item.borderHover} transition-all hover:shadow-md group`}
                    >
                      {/* Rank emoji + level */}
                      <div className="flex items-center justify-between gap-1.5 mb-3">
                        <span className="text-2xl leading-none">{item.emoji}</span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${item.badgeBg}`}>
                          L{item.level}
                        </span>
                      </div>

                      {/* Rank name */}
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{item.rank}</p>

                      {/* Count — big */}
                      <p className="text-3xl font-black text-slate-900 tabular-nums mt-1 leading-none">
                        {item.count}
                      </p>

                      {/* Percentage bar */}
                      <div className="mt-3">
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.max(pct, item.count > 0 ? 5 : 0)}%`,
                              backgroundColor: item.dotColor
                            }}
                          />
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 mt-1 tabular-nums">
                          {pct}% of network
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Unranked members row */}
              <div className="mt-4 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-slate-300 shrink-0" />
                  <span className="text-xs font-bold text-slate-700">Registered Associates (Unranked)</span>
                </div>
                <span className="text-lg font-black text-slate-900 tabular-nums">
                  {Math.max(0, stats.totalAssociates - qualifiedLeadersCount)}
                  <span className="text-[10px] font-semibold text-slate-400 ml-1.5">members</span>
                </span>
              </div>

              {/* Footer buttons */}
              <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setShowRankModal(false); setCurrentTab('genealogy'); }}
                  className="text-xs font-bold text-[#0d9488] hover:text-[#04433d] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>View Full Genealogy Tree</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowRankModal(false)}
                  className="px-5 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => !processingReqId && setRejectTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                Reject Profile Edit — {rejectTarget.memberName}
              </h3>
              <button type="button" onClick={() => !processingReqId && setRejectTarget(null)} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">
                Request <strong className="font-mono">{rejectTarget.id}</strong> ({rejectTarget.memberCode || rejectTarget.memberId})
              </p>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Rejection Reason (Optional):</label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="Enter reason for rejecting profile edit request"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488]"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  disabled={Boolean(processingReqId)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={Boolean(processingReqId)}
                  onClick={handleConfirmReject}
                  className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {processingReqId ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
