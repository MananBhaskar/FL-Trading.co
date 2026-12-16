'use client';

import React, { useState } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  Users, 
  Coins, 
  Gift, 
  Repeat, 
  CheckCircle, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { RANKS_DATA } from '../data/planData';
import { useApp } from '../context/AppContext';

export const MatrixCalculator = () => {
  const { setCurrentPage, starterProduct } = useApp();
  const [activeLevel, setActiveLevel] = useState(1); // Default to Level 1 (Star)

  // Current rank stats
  const rank = RANKS_DATA[activeLevel - 1];

  // Cumulative generation income up to this level
  const cumulativeGenIncome = RANKS_DATA
    .slice(0, activeLevel)
    .reduce((sum, r) => sum + r.generationIncome, 0);

  return (
    <div className="w-full py-2 sm:py-4 relative">
      {/* Main Container */}
      <div className="w-full relative z-10">
        <div className="bg-[#f0fdf9] rounded-3xl border border-teal-200/80 shadow-xl p-6 sm:p-10 space-y-6 sm:space-y-8">
        
        {/* Centered Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-[#0d9488] text-[10px] sm:text-xs font-bold uppercase tracking-wider">
            <Calculator className="w-3.5 h-3.5 shrink-0" />
            <span>8-Level Income &amp; Rewards Plan</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
            How Your Team &amp; Income Grow
          </h3>
          <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
            Join for ₹0, activate your account with the ₹1,500 starter kit ({starterProduct?.packCount || 6} packs), and bring in 5 new people. When each of them also brings in 5 people, see how your income grows across 8 levels.
          </p>
        </div>

        {/* Combined Left (3 Cards) + Right (Interactive 8-Level Table) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: 3 Stats Cards stacked in rows (1/3 width) */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-3.5">
          
          {/* Card 1: Team & Qualification */}
          <div className="bg-[#02211e]/90 p-5 rounded-2xl border border-[#14b8a6]/30 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider">Level {rank.level} Target</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${rank.badgeColor} text-white shrink-0`}>
                  {rank.rank}
                </span>
              </div>
              <div className="mt-3">
                <span className="text-xl sm:text-2xl font-black text-white block leading-snug">
                  {rank.qualification}
                </span>
                <span className="text-xs text-teal-200/70 block mt-1">People Needed to Qualify</span>
              </div>
            </div>
            <div className="pt-3 mt-4 border-t border-[#0d9488]/30 flex items-center justify-between text-[11px] text-teal-300">
              <span>How It Grows:</span>
              <span className="font-bold text-[#5eead4]">Each Person Adds 5</span>
            </div>
          </div>

          {/* Card 2: Generation Income */}
          <div className="bg-[#02211e]/90 p-5 rounded-2xl border border-[#14b8a6]/30 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider">Income at This Level</span>
                <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-black text-amber-300 block">
                  ₹{rank.generationIncome.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-teal-200/70 block mt-1">Earning for Level {rank.level}</span>
              </div>
            </div>
            <div className="pt-3 mt-4 border-t border-[#0d9488]/30 flex items-center justify-between text-[11px] text-teal-300">
              <span>Total So Far:</span>
              <span className="font-bold text-amber-400">
                ₹{cumulativeGenIncome.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Card 3: Unlocked Fast-Track Perk / Tour */}
          <div className="bg-gradient-to-br from-[#06423b] to-[#022a25] p-5 rounded-2xl border border-[#2dd4bf]/40 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-[#2dd4bf] uppercase tracking-wider">Extra Reward &amp; Trip</span>
                <Gift className="w-4 h-4 text-[#2dd4bf] shrink-0" />
              </div>
              <div className="mt-3">
                <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                  {rank.perks}
                </h4>
              </div>
            </div>
            <div className="pt-3 mt-4 border-t border-[#0d9488]/40 flex items-center justify-between text-[11px]">
              <span className="text-teal-200">Goal Time:</span>
              <span className="font-bold text-[#5eead4]">Month {rank.targetMonths}</span>
            </div>
          </div>

          </div>

          {/* Right: Compact Interactive 8-Level Table (2/3 width) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col">
            <div className="bg-[#04433d] text-white px-4 py-2.5 grid grid-cols-12 items-center text-[11px] font-bold uppercase tracking-wider gap-2">
              <span className="col-span-4">Level &amp; Rank <span className="hidden sm:inline text-[#5eead4] font-normal normal-case">(Click to view)</span></span>
              <span className="col-span-4 text-center">How to Qualify</span>
              <span className="col-span-4 text-right">Income</span>
            </div>
            <div className="divide-y divide-slate-100 flex-1 flex flex-col">
              {RANKS_DATA.map((row) => {
                const isSelected = activeLevel === row.level;
                return (
                  <button
                    key={row.level}
                    type="button"
                    onClick={() => setActiveLevel(row.level)}
                    className={`w-full flex-1 px-4 py-2 grid grid-cols-12 items-center gap-2 text-left transition-all duration-150 active:scale-[0.995] cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50 border-l-4 border-[#0d9488] ring-1 ring-inset ring-teal-200'
                        : 'hover:bg-teal-50/50 even:bg-slate-50/50'
                    }`}
                  >
                    <div className="col-span-4 flex items-center gap-2 min-w-0">
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-md border shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#0d9488] text-white border-[#0d9488]'
                          : 'bg-teal-50 text-[#04433d] border-teal-200'
                      }`}>
                        L{row.level}
                      </span>
                      <span className={`text-xs sm:text-sm font-extrabold truncate ${isSelected ? 'text-[#04433d]' : 'text-slate-900'}`}>{row.rank}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        isSelected
                          ? 'bg-[#0d9488] text-white border-[#0d9488]'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {isSelected ? 'Viewing' : 'Click to view'}
                      </span>
                    </div>
                    <span className="col-span-4 text-xs text-slate-600 truncate text-center">{row.qualification}</span>
                    <span className="col-span-4 text-right text-xs sm:text-sm font-black text-amber-600 tabular-nums">
                      ₹{row.generationIncome.toLocaleString('en-IN')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        </div>
      </div>
    </div>
  );
};
