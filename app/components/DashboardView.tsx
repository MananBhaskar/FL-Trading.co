'use client';

import React from 'react';
import {
  TrendingUp,
  Users,
  CreditCard,
  Award,
  Clock,
  CheckCircle,
  Truck,
  ChevronRight,
  Layers
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType } from '../types';

export const DashboardView: React.FC = () => {
  const {
    stats,
    orders,
    associates,
    setCurrentTab,
    setSelectedOrder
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

  const urgentOrders = orders
    .filter(o => o.fulfillmentStatus === 'Confirmed - Packaging in Progress')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Sales Revenue</span>
            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#0d9488] flex items-center justify-center font-bold border border-teal-200/80 shadow-2xs">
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
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>Direct Orders: <strong>{stats.totalOrders}</strong></span>
            <span>Avg: <strong>₹{stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders).toLocaleString('en-IN') : 0}</strong></span>
          </div>
        </div>

        {/* Associates */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Network Users</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/80 shadow-2xs">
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
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>Registered Users: <strong>{stats.totalAssociates - stats.activeAssociates}</strong></span>
            <button
              onClick={() => setCurrentTab('associates')}
              className="text-[#0d9488] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              View Directory <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* BV Points */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Business Volume (BV)</span>
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200/80 shadow-2xs">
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
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>Starter Kit BV: <strong>100 BV / unit</strong></span>
            <span>Repurchase: <strong>8% / Level</strong></span>
          </div>
        </div>

        {/* Pending Payouts */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Payout Claims</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/80 shadow-2xs">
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
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>TDS + Admin: <strong>10% Deducted</strong></span>
            <button
              onClick={() => setCurrentTab('payouts')}
              className="text-[#0d9488] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Approve Now <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Full Width: Orders Requiring Dispatch & Logistics */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#0d9488]" />
              Orders Requiring Dispatch & Logistics
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pack and ship product activation kits and customer repurchase orders.
            </p>
          </div>
          <button
            onClick={() => setCurrentTab('orders')}
            className="text-xs font-bold text-[#0d9488] hover:underline flex items-center gap-1 cursor-pointer"
          >
            All Orders ({orders.length}) <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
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
                    <span className="font-mono text-xs font-bold text-slate-800 bg-slate-50 px-2.5 py-0.5 rounded-lg border border-slate-200 shadow-2xs">
                      {order.orderId}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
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
                    className="bg-teal-50 hover:bg-teal-100/70 text-[#04433d] px-3.5 py-1.5 rounded-xl text-xs font-bold border border-teal-200/80 transition-all shadow-2xs cursor-pointer"
                  >
                    Process & Invoice
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Rank Distribution / Leadership Structure (Full Width) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              5x5 Matrix Leadership Rank Distribution
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Count of qualified users across the 8 MLM rank levels.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mt-4">
          {rankCounts.map(item => (
            <div
              key={item.rank}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-teal-500 transition-all shadow-xs"
            >
              <p className="text-xs text-slate-600 font-semibold">{item.rank} Leader</p>
              <p className="text-xl font-black text-slate-900 mt-1">{item.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
