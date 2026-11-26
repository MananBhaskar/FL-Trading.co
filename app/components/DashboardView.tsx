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
  Sparkles
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ProfileChangeRequest, RankType } from '../types';

const RANK_STYLES: Array<{
  rank: RankType;
  level: number;
  dotColor: string;
  badgeBg: string;
  borderHover: string;
}> = [
  { rank: 'Star', level: 1, dotColor: '#FFB020', badgeBg: 'bg-amber-50 text-amber-800 border-amber-200/80', borderHover: 'hover:border-amber-300' },
  { rank: 'Silver', level: 2, dotColor: '#94A3B8', badgeBg: 'bg-slate-100 text-slate-700 border-slate-200', borderHover: 'hover:border-slate-300' },
  { rank: 'Gold', level: 3, dotColor: '#EAB308', badgeBg: 'bg-yellow-50 text-yellow-800 border-yellow-200/80', borderHover: 'hover:border-yellow-300' },
  { rank: 'Ruby', level: 4, dotColor: '#F12B62', badgeBg: 'bg-rose-50 text-rose-800 border-rose-200/80', borderHover: 'hover:border-rose-300' },
  { rank: 'Platinum', level: 5, dotColor: '#0D9488', badgeBg: 'bg-teal-50 text-teal-800 border-teal-200/80', borderHover: 'hover:border-teal-300' },
  { rank: 'Diamond', level: 6, dotColor: '#3B82F6', badgeBg: 'bg-blue-50 text-blue-800 border-blue-200/80', borderHover: 'hover:border-blue-300' },
  { rank: 'Crown', level: 7, dotColor: '#A855F7', badgeBg: 'bg-purple-50 text-purple-800 border-purple-200/80', borderHover: 'hover:border-purple-300' },
  { rank: 'King', level: 8, dotColor: '#D97706', badgeBg: 'bg-orange-50 text-orange-800 border-orange-200/80', borderHover: 'hover:border-orange-300' }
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
    setSelectedOrder
  } = useAdmin();

  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [processingReqId, setProcessingReqId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ProfileChangeRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    void Promise.all([
      refreshDashboardSummary(),
      refreshOrders(),
      refreshWithdrawals(),
      refreshProfileRequests({ status: 'PENDING_APPROVAL' }),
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
        refreshProfileRequests({ status: 'PENDING_APPROVAL' })
      ]);
    } finally {
      setIsRefreshingAll(false);
    }
  };

  // Rank Counts (aligned with User Website 8 MLM Ranks; uses backend rankDistribution when available)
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

  // Live Order Pipeline Breakdown (from User Website Checkout / Activation)
  const urgentOrders = orders
    .filter(o => o.fulfillmentStatus === 'Confirmed')
    .slice(0, 4);
  const paidOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.paid ??
    orders.filter(o => o.paymentStatus === 'Paid').length;
  const shippedOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.shipped ??
    orders.filter(o => o.fulfillmentStatus === 'Shipped').length;
  const deliveredOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.delivered ??
    orders.filter(o => o.fulfillmentStatus === 'Delivered').length;

  // Pending Profile Edit Requests (submitted from User Website My Profile)
  const pendingProfileRequests = profileRequests
    .filter(r => r.status === 'PENDING_APPROVAL')
    .slice(0, 4);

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
      diffs.push({
        label: 'Name',
        oldVal: req.currentData.name || '—',
        newVal: req.requestedChanges.name || '—'
      });
    }
    if (req.currentData.phone !== req.requestedChanges.phone) {
      diffs.push({
        label: 'Phone',
        oldVal: req.currentData.phone || '—',
        newVal: req.requestedChanges.phone || '—'
      });
    }
    if (req.currentData.email !== req.requestedChanges.email) {
      diffs.push({
        label: 'Email',
        oldVal: req.currentData.email || '—',
        newVal: req.requestedChanges.email || '—'
      });
    }
    const oldAddr = [
      req.currentData.address?.street,
      req.currentData.address?.city,
      req.currentData.address?.state,
      req.currentData.address?.pincode
    ]
      .filter(Boolean)
      .join(', ');
    const newAddr = [
      req.requestedChanges.address?.street,
      req.requestedChanges.address?.city,
      req.requestedChanges.address?.state,
      req.requestedChanges.address?.pincode
    ]
      .filter(Boolean)
      .join(', ');

    if (oldAddr !== newAddr) {
      diffs.push({
        label: 'Address',
        oldVal: oldAddr || '—',
        newVal: newAddr || '—'
      });
    }
    return diffs;
  };

  const activationPct = Math.round(
    (stats.activeAssociates / Math.max(1, stats.totalAssociates)) * 100
  );

  return (
    <div className="space-y-6">
      {/* Executive Header Bar */}
      <div className="neu-card px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#04433d] to-[#0d9488] text-white flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-tight">
              Operations Overview
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Live summary of user registrations, website orders, profile approvals, and payouts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setCurrentTab('profile-approvals')}
            className="neu-btn px-3.5 py-2 text-xs"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>Approvals ({stats.pendingProfileRequestsCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('orders')}
            className="neu-btn px-3.5 py-2 text-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>Orders ({stats.processingOrdersCount})</span>
          </button>
          <button
            type="button"
            onClick={handleRefreshDashboard}
            disabled={isRefreshingAll}
            className="neu-btn-primary px-3.5 py-2 text-xs disabled:opacity-60"
            title="Sync all live data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingAll ? 'animate-spin' : ''}`} />
            <span>{isRefreshingAll ? 'Syncing...' : 'Sync Live'}</span>
          </button>
        </div>
      </div>

      {/* Top 4 Equal-Height KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* 1. Sales Revenue */}
        <div className="neu-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Total Sales Revenue
              </span>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#0d9488] flex items-center justify-center font-black text-sm border border-teal-200/80 shrink-0">
                ₹
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-3 tabular-nums">
              ₹{stats.totalRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-xs font-semibold text-emerald-700 mt-1.5 flex items-center gap-1.5 truncate">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>{paidOrdersCount} Paid • {shippedOrdersCount + deliveredOrdersCount} Dispatched</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Orders: <strong className="text-slate-800">{stats.totalOrders}</strong></span>
            <span>
              Avg Order:{' '}
              <strong className="text-slate-800">
                ₹{stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders).toLocaleString('en-IN') : 0}
              </strong>
            </span>
          </div>
        </div>

        {/* 2. Network Users */}
        <div className="neu-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Network Users
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/80 shrink-0">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-3 tabular-nums">
              {stats.totalAssociates}{' '}
              <span className="text-xs font-semibold text-slate-400">Members</span>
            </p>
            <p className="text-xs font-semibold text-teal-700 mt-1.5 flex items-center gap-1.5 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>{stats.activeAssociates} Active IDs ({activationPct}%)</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Inactive: <strong className="text-slate-800">{Math.max(0, stats.totalAssociates - stats.activeAssociates)}</strong></span>
            <button
              type="button"
              onClick={() => setCurrentTab('associates')}
              className="text-[#0d9488] hover:text-[#04433d] font-bold inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Directory</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3. Business Volume & Ranked Leaders */}
        <div className="neu-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Business Volume
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200/80 shrink-0">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-3 tabular-nums">
              {stats.totalBV.toLocaleString('en-IN')}{' '}
              <span className="text-xs font-bold text-purple-600">BV</span>
            </p>
            <p className="text-xs font-semibold text-purple-700 mt-1.5 truncate">
              {qualifiedLeadersCount} Qualified Rank Leaders
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between gap-2">
            <span>
              Gen Liability: <strong className="text-slate-800">₹{Number(dashboardSummary?.generationPayoutLiability ?? 0).toLocaleString('en-IN')}</strong>
            </span>
            <span>
              Kits: <strong className="text-slate-800">₹{Number(dashboardSummary?.totalKitCollections ?? 0).toLocaleString('en-IN')}</strong>
            </span>
          </div>
        </div>

        {/* 4. Payout Claims */}
        <div className="neu-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Pending Payout Claims
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/80 shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-3 tabular-nums">
              ₹{stats.pendingPayoutTotal.toLocaleString('en-IN')}
            </p>
            <p className="text-xs font-semibold text-amber-700 mt-1.5 flex items-center gap-1.5 truncate">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{stats.pendingPayoutCount} Withdrawal Requests</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Approvals Due: <strong className="text-slate-800">{stats.pendingProfileRequestsCount}</strong></span>
            <button
              type="button"
              onClick={() => setCurrentTab('payouts')}
              className="text-[#0d9488] hover:text-[#04433d] font-bold inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Payments</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Action Queues */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Panel: User Profile Edit Approval Queue */}
        <div className="xl:col-span-6 neu-card p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center text-[#0d9488] shrink-0 mt-0.5">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                    Profile Edit Approvals
                  </h2>
                  {stats.pendingProfileRequestsCount > 0 && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      {stats.pendingProfileRequestsCount} Pending
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verify member profile edits submitted from the website.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentTab('profile-approvals')}
              className="text-xs font-bold text-[#0d9488] hover:text-[#04433d] inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {pendingProfileRequests.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-600 text-xs">No pending profile edit requests</p>
              </div>
            ) : (
              pendingProfileRequests.map(req => {
                const diffs = buildFieldDiffs(req);
                return (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-3 hover:border-teal-300/80 transition-colors"
                  >
                    {/* Header line */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[11px] font-bold text-[#04433d] bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                          {req.memberCode || req.memberId}
                        </span>
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {req.memberName}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-slate-400">
                        {req.id}
                      </span>
                    </div>

                    {/* Structured Field Diff List */}
                    <div className="space-y-1.5 bg-white rounded-xl p-3 border border-slate-200/70 text-xs">
                      {diffs.length === 0 ? (
                        <p className="text-slate-600 font-medium">Requested profile update review</p>
                      ) : (
                        diffs.map(d => (
                          <div key={d.label} className="flex items-center gap-1.5 flex-wrap leading-relaxed">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 min-w-[54px]">
                              {d.label}:
                            </span>
                            <span className="text-slate-400 line-through truncate max-w-[150px]">
                              {d.oldVal}
                            </span>
                            <ArrowRight className="w-3 h-3 text-[#0d9488] shrink-0" />
                            <span className="font-bold text-slate-900 break-words">
                              {d.newVal}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Reason + Action Footer */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        <strong className="text-slate-700">Reason:</strong> {req.reason}
                      </p>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={processingReqId === req.id}
                          onClick={() => {
                            setRejectTarget(req);
                            setRejectReason('');
                          }}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 cursor-pointer inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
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

        {/* Right Panel: Orders Requiring Dispatch & Logistics */}
        <div className="xl:col-span-6 neu-card p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                  Orders Pending Dispatch
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Activation kits and repurchase orders from the member website.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentTab('orders')}
              className="text-xs font-bold text-[#0d9488] hover:text-[#04433d] inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
            >
              <span>All Orders ({orders.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pipeline Counter Strip */}
          <div className="grid grid-cols-3 gap-2.5 mt-4">
            <div className="px-3 py-2 rounded-xl bg-amber-50/80 border border-amber-200/80 text-center">
              <p className="text-sm font-black text-amber-800 tabular-nums">{stats.processingOrdersCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Confirmed</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-blue-50/80 border border-blue-200/80 text-center">
              <p className="text-sm font-black text-blue-800 tabular-nums">{shippedOrdersCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Shipped</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-center">
              <p className="text-sm font-black text-emerald-800 tabular-nums">{deliveredOrdersCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Delivered</p>
            </div>
          </div>

          {/* Urgent Order Cards */}
          <div className="mt-4 space-y-3">
            {urgentOrders.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-600 text-xs">All current orders have been dispatched!</p>
              </div>
            ) : (
              urgentOrders.map(order => (
                <div
                  key={order.orderId}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-2.5 hover:border-teal-300/80 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                        {order.orderId}
                      </span>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                        {order.fulfillmentStatus}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900 text-sm tabular-nums">
                        ₹{order.amount.toLocaleString('en-IN')}
                      </span>
                      <span className="ml-1.5 text-[10px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                        {order.bv} BV
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {order.shippingAddress.name}
                        {order.shippingAddress.city ? ` • ${order.shippingAddress.city}` : ''}
                        {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {order.items.map(i => `${i.quantity}× ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="shrink-0 self-end sm:self-center bg-white hover:bg-teal-50 text-[#04433d] px-3 py-1.5 rounded-xl text-[11px] font-bold border border-teal-200 transition-colors cursor-pointer"
                    >
                      Process & Invoice
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Rank Distribution / Leadership Structure (Full Width) */}
      <div className="neu-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                5×5 Matrix Leadership Rank Distribution
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Active users distributed across the 8 rank tiers on the member network.
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 self-start sm:self-center">
            {qualifiedLeadersCount} / {stats.totalAssociates} Ranked Leaders
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mt-4">
          {rankDistribution.map(item => (
            <div
              key={item.rank}
              className={`p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/90 ${item.borderHover} transition-all flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${item.badgeBg}`}>
                  L{item.level}
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.dotColor }}
                />
              </div>
              <div className="mt-3">
                <p className="text-xl font-black text-slate-900 tabular-nums leading-none">
                  {item.count}
                </p>
                <p className="text-[11px] text-slate-600 font-semibold mt-1 truncate">
                  {item.rank} Leader
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reject Reason Modal on Dashboard */}
      {rejectTarget && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => !processingReqId && setRejectTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                Reject Profile Edit — {rejectTarget.memberName}
              </h3>
              <button
                type="button"
                onClick={() => !processingReqId && setRejectTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">
                Request <strong className="font-mono">{rejectTarget.id}</strong> ({rejectTarget.memberCode || rejectTarget.memberId})
              </p>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Rejection Reason (Optional):
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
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
