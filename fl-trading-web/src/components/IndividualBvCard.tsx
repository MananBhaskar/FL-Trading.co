'use client';

import React from 'react';
import { TrendingUp } from 'lucide-react';

interface IndividualBvCardProps {
  bvVolume: number;
  isInactive?: boolean;
  variant?: 'light' | 'vault';
  vaultTitle?: string;
}

/**
 * Shared Individual BV Volume card rendered on Dashboard, Wallet, and My Team pages.
 * Always displays the member's personal BV volume (in BV units, never currency amount).
 */
export function IndividualBvCard({
  bvVolume,
  isInactive = false,
  variant = 'light',
  vaultTitle = '3. Individual BV Volume',
}: IndividualBvCardProps) {
  const displayBv = isInactive ? 0 : bvVolume;

  if (variant === 'vault') {
    return (
      <div className="bg-[#021c19]/90 rounded-2xl border border-amber-500/40 p-5 space-y-3 shadow-md hover:border-amber-400 transition-colors flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-amber-300">
            {vaultTitle}
          </span>
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div>
          <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono">
            {displayBv.toLocaleString('en-IN')} <span className="text-lg font-bold">BV</span>
          </div>
          <div className="text-xs font-bold text-amber-200 mt-1">
            Personal Business Volume
          </div>
        </div>

        <div className="pt-3 border-t border-amber-500/20 flex items-center justify-between text-[11px] text-amber-200/80">
          <span>Volume Source:</span>
          <strong className="text-amber-200 font-bold">
            {isInactive ? '0 BV (Unactivated)' : 'Your Kits & Orders'}
          </strong>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-purple-300/80 transition-all duration-200 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Your BV Points
          </span>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100/80 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="my-2">
          <div className="text-2xl font-black text-purple-700 tracking-tight">
            {displayBv.toLocaleString('en-IN')} <span className="text-sm font-bold">BV</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Points from your orders
          </p>
        </div>
      </div>
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">Status:</span>
        <strong className="text-purple-700 font-bold">
          {isInactive ? 'Not Active' : 'Active'}
        </strong>
      </div>
    </div>
  );
}
