'use client';

import React from 'react';
import { Layers, Wallet, ChevronRight } from 'lucide-react';
import type { WeeklyPayoutSummary } from '@/lib/weeklyPayout';

interface GenerationWalletCardProps {
  generationWallet: number;
  availableInWallet: number;
  isInactive?: boolean;
}

/**
 * Shared Generation Wallet card rendered identically on Dashboard and Wallet pages.
 * Shows total generation income and the cleared balance accessible in the wallet.
 */
export function GenerationWalletCard({
  generationWallet,
  availableInWallet,
  isInactive = false,
}: GenerationWalletCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-sky-300/80 transition-all duration-200 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Total Earnings
          </span>
          <div className="p-2 rounded-xl bg-sky-50 text-[#0c4a6e] border border-sky-100/80 group-hover:bg-[#0c4a6e] group-hover:text-white transition-colors">
            <Layers className="w-4 h-4" />
          </div>
        </div>
        <div className="my-2">
          <div className="text-2xl font-black text-[#0c4a6e] tracking-tight">
            ₹{(isInactive ? 0 : generationWallet).toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Team &amp; repurchase earnings
          </p>
        </div>
      </div>
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">Can Withdraw:</span>
        <strong className="text-sky-700 font-bold">
          {isInactive ? 'Locked' : `₹${availableInWallet.toLocaleString('en-IN')}`}
        </strong>
      </div>
    </div>
  );
}

interface WeeklyPayoutCardProps {
  summary: WeeklyPayoutSummary;
  isInactive?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Shared Weekly Payout card rendered identically on Dashboard and Wallet pages.
 * Displays the settled payout from the last Sunday closing along with accessible wallet balance.
 */
export function WeeklyPayoutCard({
  summary,
  isInactive = false,
  actionLabel = 'Open Wallet',
  onAction,
}: WeeklyPayoutCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-emerald-300/80 transition-all duration-200 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Last Week Payout
          </span>
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/80 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div className="my-2">
          <div className="text-2xl font-black text-[#0c4a6e] tracking-tight">
            ₹{summary.lastWeekPayout.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-emerald-600 font-semibold mt-0.5">
            {isInactive ? 'Activate account to unlock' : summary.weekLabel}
          </p>
        </div>
      </div>
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
        <span className="text-slate-500 font-medium truncate">
          {isInactive
            ? 'Wallet: ₹0'
            : `Wallet: ₹${summary.availableInWallet.toLocaleString('en-IN')}`}
        </span>
        {onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="text-[#0c4a6e] hover:text-white font-bold cursor-pointer text-[11px] flex items-center gap-1 group/btn shrink-0"
          >
            <span>{actionLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        ) : (
          <strong className="text-emerald-700 font-bold text-[11px] shrink-0">
            {summary.closedAtLabel}
          </strong>
        )}
      </div>
    </div>
  );
}
