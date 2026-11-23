'use client';

import React from 'react';
import {
  TrendingUp,
  Users,
  CreditCard,
  ShoppingBag,
  Award,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  CheckCircle,
  Truck,
  Sparkles,
  ChevronRight,
  Layers,
  Zap,
  Building
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType } from '../types';

export const DashboardView: React.FC = () => {
  const {
    stats,
    orders,
    associates,
    payouts,
    setCurrentTab,
    setSelectedOrder,
    approvePayout,
    runSundayClosing
  } = useAdmin();

  // Rank Distribution
  const ranksList: RankType[] = [
    'Star',
    'Silver',
    'Gold',
    'Ruby',
    'Platinum',
    'Diamond',
    'Crown',
    'King'
  ];

  const rankCounts = ranksList.map(rank => ({
    rank,
    count: associates.filter(a => a.rank === rank).length
  }));

  const pendingPayoutsList = payouts.filter(p => p.status === 'Pending').slice(0, 4);
  const urgentOrders = orders
    .filter(o => o.fulfillmentStatus === 'Confirmed - Packaging in Progress')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Sunday Midnight Closing Action Alert */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#032e29] via-[#044841] to-[#0d9488] p-6 text-white shadow-xl border border-teal-500/30">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-400 text-slate-900 font-extrabold text-[11px] px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Zap className="w-3 h-3 fill-slate-900" /> Closing Engine
              </span>
              <span className="text-teal-200 text-xs">Every Sunday 12:00 AM Midnight</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Weekly Generation & BV Payout Settlement
            </h2>
            <p className="text-sm text-teal-100 max-w-2xl leading-relaxed">
              Automatic calculation of 5-level generation entries, 8% BV repurchase bonuses, and fast-track rank milestone pools.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={runSundayClosing}
              className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-5 py-3 rounded-xl shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] text-sm"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>Simulate Sunday Closing</span>
            </button>
            <button
              onClick={() => setCurrentTab('payouts')}
              className="bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-3 rounded-xl text-sm border border-white/20 transition-all"
            >
              View Settlements
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-300 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Sales Revenue</span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0d9488] flex items-center justify-center font-bold border border-teal-200">
              ₹
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">
              ₹{stats.totalRevenue.toLocaleString('en-IN')}
            </p>
            <div className="flex items-center gap-1 text-emerald-600 text-xs font-semibold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+24.8% from last month</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between">
            <span>Direct Orders: <strong>{stats.totalOrders}</strong></span>
            <span>Avg: <strong>₹{stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders).toLocaleString('en-IN') : 0}</strong></span>
          </div>
        </div>

        {/* Associates */}
        <div className="bg-white p-5 rounded-2xl border border-slate-300 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Network Associates</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">
              {stats.totalAssociates} <span className="text-xs font-medium text-slate-400">Total</span>
            </p>
            <div className="flex items-center gap-1 text-teal-600 text-xs font-semibold mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span>{stats.activeAssociates} Active Activated IDs ({Math.round((stats.activeAssociates / Math.max(1, stats.totalAssociates)) * 100)}%)</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between">
            <span>Free Registered: <strong>{stats.totalAssociates - stats.activeAssociates}</strong></span>
            <button
              onClick={() => setCurrentTab('associates')}
              className="text-[#0d9488] font-bold hover:underline flex items-center gap-0.5"
            >
              View Directory <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* BV Points */}
        <div className="bg-white p-5 rounded-2xl border border-slate-300 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Business Volume (BV)</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">
              {stats.totalBV.toLocaleString('en-IN')} <span className="text-xs font-semibold text-purple-600">BV</span>
            </p>
            <div className="flex items-center gap-1 text-purple-700 text-xs font-semibold mt-1">
              <span>8% Repurchase Residual Pool Active</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between">
            <span>Starter Kit BV: <strong>100 BV / unit</strong></span>
            <span>Repurchase: <strong>8% / Level</strong></span>
          </div>
        </div>

        {/* Pending Payouts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-300 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Payout Claims</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">
              ₹{stats.pendingPayoutTotal.toLocaleString('en-IN')}
            </p>
            <div className="flex items-center gap-1 text-amber-700 text-xs font-semibold mt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{stats.pendingPayoutCount} Requests Awaiting Transfer</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between">
            <span>TDS + Admin: <strong>10% Deducted</strong></span>
            <button
              onClick={() => setCurrentTab('payouts')}
              className="text-[#0d9488] font-bold hover:underline flex items-center gap-0.5"
            >
              Approve Now <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Orders & Payouts Workflows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Urgent Dispatch Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#0d9488]" />
                  Orders Requiring Dispatch & Logistics
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pack and ship Skyfee™ activation kits and customer repurchase orders.
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('orders')}
                className="text-xs font-bold text-[#0d9488] hover:underline flex items-center gap-1"
              >
                All Orders ({orders.length}) <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {urgentOrders.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-sm">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  All current orders have been dispatched!
                </div>
              ) : (
                urgentOrders.map(order => (
                  <div key={order.orderId} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                          {order.orderId}
                        </span>
                        <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-300">
                          {order.fulfillmentStatus}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        {order.shippingAddress.name} • {order.shippingAddress.city}, {order.shippingAddress.state}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right">
                        <p className="font-black text-slate-900 text-sm">₹{order.amount.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-teal-600 font-bold">{order.bv} BV</p>
                      </div>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="bg-[#032e29] hover:bg-[#022420] text-teal-300 px-3 py-1.5 rounded-xl text-xs font-semibold border border-teal-600/50 transition-all shadow-xs"
                      >
                        Process & Invoice
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Rank Distribution / Leadership Structure */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  5x5 Matrix Leadership Rank Distribution
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Count of qualified associates across the 8 MLM rank levels.
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('genealogy')}
                className="text-xs font-bold text-[#0d9488] hover:underline flex items-center gap-1"
              >
                Inspect Network Tree <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {rankCounts.map(item => (
                <div
                  key={item.rank}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 hover:border-teal-500 transition-all shadow-xs"
                >
                  <p className="text-xs text-slate-600 font-semibold">{item.rank} Leader</p>
                  <p className="text-xl font-black text-slate-900 mt-1">{item.count}</p>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 border border-slate-300 overflow-hidden">
                    <div
                      className="bg-[#0d9488] h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(10, item.count * 20))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pending Payout Requests & Fast Actions */}
        <div className="space-y-6">
          {/* Pending Payout Claims */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  Pending Payouts
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Awaiting bank/UPI transfer</p>
              </div>
              <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                {stats.pendingPayoutCount} Pending
              </span>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {pendingPayoutsList.length === 0 ? (
                <div className="py-6 text-center text-slate-400 text-xs">
                  No pending payout requests at this time.
                </div>
              ) : (
                pendingPayoutsList.map(req => (
                  <div key={req.id} className="py-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">{req.associateName}</p>
                        <p className="text-[11px] text-slate-500">{req.associateId} • {req.withdrawalMode}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-emerald-700">₹{req.netPayable.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-slate-400">Net after 10% TDS/Fee</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => approvePayout(req.id)}
                        className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white text-[11px] font-bold py-1.5 rounded-lg transition-colors shadow-xs"
                      >
                        Approve Payout
                      </button>
                      <button
                        onClick={() => setCurrentTab('payouts')}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium px-2 py-1.5 rounded-lg border border-slate-300"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200">
              <button
                onClick={() => setCurrentTab('payouts')}
                className="w-full text-center text-xs font-bold text-[#0d9488] hover:underline"
              >
                Go to Payouts & Banking Ledger &rarr;
              </button>
            </div>
          </div>

          {/* Quick Operations Box */}
          <div className="bg-[#022420] text-slate-100 rounded-2xl p-6 border border-[#0d9488]/60 shadow-lg">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2dd4bf]" />
              SS Healthcare Brand Summary
            </h4>
            <div className="mt-4 space-y-2.5 text-xs text-teal-100/90">
              <div className="flex justify-between py-1 border-b border-teal-800/50">
                <span className="text-teal-300">Brand:</span>
                <span className="font-bold text-white">Skyfee™ Anion Sanitary Pads</span>
              </div>
              <div className="flex justify-between py-1 border-b border-teal-800/50">
                <span className="text-teal-300">Certification:</span>
                <span className="font-mono text-white">IS 5405:2019 Certified</span>
              </div>
              <div className="flex justify-between py-1 border-b border-teal-800/50">
                <span className="text-teal-300">GSTIN:</span>
                <span className="font-mono text-white">07AAGCS1982Q1Z5</span>
              </div>
              <div className="flex justify-between py-1 border-b border-teal-800/50">
                <span className="text-teal-300">Activation Package:</span>
                <span className="font-bold text-amber-300">₹1,100 (4 Packs = 80 Pads)</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-teal-300">Repurchase Commission:</span>
                <span className="font-bold text-emerald-400">8% across 8 Levels (₹8/pack)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
