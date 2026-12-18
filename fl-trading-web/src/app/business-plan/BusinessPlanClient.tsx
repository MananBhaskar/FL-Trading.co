'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { 
  TrendingUp, 
  Award, 
  Sparkles, 
  CheckCircle2, 
  Gift, 
  Plane, 
  Zap, 
  Layers, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useApp } from '@/context/AppContext';
import { RANKS_DATA, FAST_TRACK_REWARDS, TOURS_DATA } from '@/data/planData';
import { formatLeaderRank } from '@/lib/rankUtils';

const MatrixCalculator = dynamic(
  () => import('@/components/MatrixCalculator').then((mod) => mod.MatrixCalculator),
  {
    loading: () => (
      <div className="w-full h-64 rounded-3xl bg-slate-100 border border-slate-200 animate-pulse flex items-center justify-center text-xs font-bold text-slate-400">
        Loading Matrix Calculator...
      </div>
    ),
  }
);

export default function MemberBusinessPlanPage() {
  const { companyInfo } = useApp();
  return (
    <MemberLayout
      title="Member Business Plan & Payout Architecture"
      subtitle="Complete 5×5 matrix guide, 8-level formula, generation calculations and executive incentives."
    >
      {/* Overview Card */}
      <div className="bg-gradient-to-r from-[#082f49] via-[#0c4a6e] to-[#0284c7] rounded-3xl p-6 sm:p-10 text-white border border-[#0c4a6e]/40 shadow-2xl relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0c4a6e]/25 border border-[#38bdf8]/40 text-[#38bdf8] text-xs font-bold uppercase tracking-wider mb-2 sm:mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Product-Based Direct Selling Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            The Power of 5 × 8-Level Growth Formula
          </h2>
          <p className="text-sky-200 text-xs sm:text-sm leading-relaxed">
            {companyInfo.name} combines affordable daily-necessity sanitary hygiene products with a mathematical 5-frontline duplication structure. When each associate sponsors 5 direct leaders, the matrix replicates automatically across 8 generations.
          </p>
        </div>
      </div>

      {/* Interactive Matrix Calculator */}
      <div className="space-y-4">
        <div className="pb-2 border-b border-slate-200">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            Interactive 5×5 Duplication Calculator
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Simulate your team depth, entry volume and generation earnings potential at each level.
          </p>
        </div>
        <MatrixCalculator />
      </div>

      {/* 8-Level Formula Payout Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            Official 8-Level Payout & Rank Hierarchy
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Exact compensation figures from official {companyInfo.name} plan documents.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-700 font-bold">
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Rank Name</th>
                <th className="py-3 px-4 text-center">Team Target</th>
                <th className="py-3 px-4">Qualification Requirement</th>
                <th className="py-3 px-4 text-right">Generation Income</th>
                <th className="py-3 px-4">Milestone Pool / Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RANKS_DATA.map((rank) => (
                <tr key={rank.level} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">Level {rank.level}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] text-white bg-gradient-to-r ${rank.badgeColor}`}>
                      {formatLeaderRank(rank.rank)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">{rank.teamSize}</td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">{rank.qualification}</td>
                  <td className="py-3.5 px-4 text-right font-black text-[#0c4a6e]">₹{rank.generationIncome.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4 text-amber-700 font-bold">{rank.perks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Incentives Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly Fast-Track Rewards */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="p-2.5 rounded-xl bg-sky-50 text-[#0c4a6e]">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-slate-900">Monthly Fast-Track Rewards</h4>
              <p className="text-xs text-slate-500">Accelerated milestone bonuses for timely rank advancement</p>
            </div>
          </div>

          <div className="space-y-3">
            {FAST_TRACK_REWARDS.map((ft, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-slate-900">{ft.month}: {ft.milestone}</span>
                  <span className="text-[11px] text-slate-500 block">{ft.reward}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-emerald-600 font-bold block">{ft.badge}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lifetime Tour Bonanza */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-slate-900">Lifetime Tour Bonanza</h4>
              <p className="text-xs text-slate-500">Zero expiry international & domestic luxury travel</p>
            </div>
          </div>

          <div className="space-y-3">
            {TOURS_DATA.map((tour, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-slate-900">{tour.destination}</span>
                  <span className="text-[11px] text-slate-500 block">Duration: {tour.duration} • Rank: {tour.rank}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-amber-700">{tour.type}</span>
                  <span className="text-[10px] text-slate-400 block">Lifetime Validity</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MemberLayout>
  );
}
