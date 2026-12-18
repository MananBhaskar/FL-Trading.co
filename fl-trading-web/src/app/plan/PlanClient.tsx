'use client';

import React, { useState } from 'react';
import {
  FileText,
  CheckCircle2,
  TrendingUp,
  Award,
  Coins,
  Repeat,
  ShieldCheck,
  Users,
  Sparkles,
  ArrowRight,
  Clock,
  Gift,
  Check,
  Layers,
  Info,
  Phone,
  Mail,
  Zap,
  Globe,
  HelpCircle,
  Gem,
  Crown,
  Trophy,
  Medal,
  Calendar
} from 'lucide-react';
import { RANKS_DATA } from '@/data/planData';
import { formatLeaderRank } from '@/lib/rankUtils';
import { useApp } from '@/context/AppContext';

// Clear, easy-to-understand level-by-level explanations for the 5x5 plan
const LEVEL_EXPLANATIONS: Record<number, {
  summary: string;
  duplicationRule: string;
  payoutDetail: string;
  rewardDetail: string;
}> = {
  1: {
    summary: "Your first step. Invite 5 people directly who each activate their account with the Starter Kit.",
    duplicationRule: "Bring in 5 direct members. When all 5 activate their accounts, you become a Star Leader and start earning level payouts.",
    payoutDetail: "₹1,500 Level Income is added to your wallet as soon as 5 direct members activate.",
    rewardDetail: "First-Time 5 Directs Bonus Stock (1 Sanitary Pad Pack)."
  },
  2: {
    summary: "Become a Silver Leader by helping your 5 direct members each reach Star Leader.",
    duplicationRule: "Help each of your 5 direct members bring in 5 active people so all 5 of them become Star Leaders.",
    payoutDetail: "₹2,500 Level Income is added to your wallet when your 5 direct members become Star Leaders.",
    rewardDetail: "2 Bonus Sanitary Pad Packs."
  },
  3: {
    summary: "Become a Gold Leader when your 5 direct members reach Silver Leader.",
    duplicationRule: "Help your 5 direct members reach Silver Leader by guiding their teams to do the same 5-person step.",
    payoutDetail: "₹6,000 Level Income is added to your wallet when your 5 direct members become Silver Leaders.",
    rewardDetail: "Premium Dinner Set."
  },
  4: {
    summary: "Become a Ruby Leader when your 5 direct members reach Gold Leader—and unlock your first luxury trip.",
    duplicationRule: "Guide your 5 direct members to reach Gold Leader so your team grows strong across levels.",
    payoutDetail: "₹30,000 Level Income is added to your wallet when your 5 direct members become Gold Leaders.",
    rewardDetail: "Microwave Oven + Kasauli & Shimla Luxury Trip (2N/3D, 100% Lifetime Validity - never expires)."
  },
  5: {
    summary: "Become a Platinum Leader when your 5 direct members reach Ruby Leader—unlocking big earnings and a mountain trip.",
    duplicationRule: "Help your 5 direct members reach Ruby Leader as your team keeps growing.",
    payoutDetail: "₹1,50,000 Level Income is added to your wallet when your 5 direct members become Ruby Leaders.",
    rewardDetail: "Brand-New Smartphone + Manali Luxury Trip (2N/3D, 100% Lifetime Validity)."
  },
  6: {
    summary: "Become a Diamond Leader when your 5 direct members reach Platinum Leader—and unlock a scooter and Goa holiday.",
    duplicationRule: "Support your 5 direct members in reaching Platinum Leader across all 5 team lines.",
    payoutDetail: "₹7,50,000 Level Income is added to your wallet when your 5 direct members become Platinum Leaders.",
    rewardDetail: "Honda Activa Scooter + Goa Luxury Beach Holiday (6N/7D with 100% Lifetime Validity)."
  },
  7: {
    summary: "Become a Crown Leader when your 5 direct members reach Diamond Leader—unlocking a car and an international trip.",
    duplicationRule: "Help 5 direct members reach Diamond Leader to unlock a car and a company-paid international holiday.",
    payoutDetail: "₹37,50,000 Level Income is added to your wallet when your 5 direct members become Diamond Leaders.",
    rewardDetail: "Brand-New Maruti Suzuki Swift Car + Singapore & Malaysia International Holiday (6N/7D with 100% Lifetime Validity)."
  },
  8: {
    summary: "The highest rank at FL Trading.co. Become a King Leader when your 5 direct members reach Crown Leader.",
    duplicationRule: "Help 5 direct members reach Crown Leader to unlock the top level bonus and a luxury car.",
    payoutDetail: "₹2,00,00,000 (₹2.00 Crore) Level Income is added to your wallet when you complete the King level.",
    rewardDetail: "BMW Luxury Sedan + 30-Day Grand Europe Tour (100% Lifetime Validity, all travel and luxury stay paid by the company)."
  }
};

export default function BusinessPlanPage() {
  const { setCurrentPage, starterProduct, companyInfo } = useApp();
  const kitPacks = Number(starterProduct?.packCount) || 6;
  const kitPads = Number(starterProduct?.padCount) || 120;
  const kitPrice = Number(starterProduct?.price) || 1500;

  // Interactive state for 8-level inspection
  const [duplicationLevel, setDuplicationLevel] = useState<number>(1);

  const activeDupRank = RANKS_DATA.find(r => r.level === duplicationLevel) || RANKS_DATA[0];

  return (
    <div className="w-full pb-20 space-y-16 sm:space-y-24 bg-slate-50/50">

      {/* ========================================================= */}
      {/* 1. BUSINESS PLAN OVERVIEW                                 */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#082f49] via-[#0c4a6e] to-[#075985] text-white pt-10 sm:pt-14 lg:pt-16 pb-14 sm:pb-20 border-b border-[#0c4a6e]/30 shadow-2xl">
        {/* Ambient Glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0c4a6e]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-96 h-96 bg-[#1e1b4b]/40 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">

            {/* Left Column: Heading, Subtitle & Value Proposition */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12]">
                Sanitary Pads Income &amp;{' '}
                <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#fef08a] bg-clip-text text-transparent">
                  Rank Plan
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-sky-100/90 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                A simple, product-based direct-selling plan made for anyone who wants to earn—homemakers, students, or first-time earners. Built around everyday personal hygiene pads with <strong>₹0 Free Joining</strong>, an easy <strong>5×5 team step</strong>, and <strong>8 leadership levels</strong> with lifetime trip rewards.
              </p>

              {/* 4 Key Plan Pillars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
                <div className="bg-[#082f49]/90 p-3 rounded-xl border border-[#0c4a6e]/30 text-sky-100">
                  <span className="text-[10px] text-sky-300 font-bold block uppercase tracking-wider">Joining Cost</span>
                  <span className="text-sm font-black text-white block mt-0.5">₹0 Free Joining</span>
                  <span className="text-[10px] text-emerald-400">No Renewal Fees</span>
                </div>
                <div className="bg-[#082f49]/90 p-3 rounded-xl border border-[#0c4a6e]/30 text-sky-100">
                  <span className="text-[10px] text-sky-300 font-bold block uppercase tracking-wider">Starter Kit</span>
                  <span className="text-sm font-black text-white block mt-0.5">₹{kitPrice.toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-sky-300">{kitPacks} Packs ({kitPads} Pads)</span>
                </div>
                <div className="bg-[#082f49]/90 p-3 rounded-xl border border-[#0c4a6e]/30 text-sky-100">
                  <span className="text-[10px] text-sky-300 font-bold block uppercase tracking-wider">Team Rule</span>
                  <span className="text-sm font-black text-white block mt-0.5">5×5 Step-by-Step</span>
                  <span className="text-[10px] text-sky-300">8 Leadership Levels</span>
                </div>
                <div className="bg-[#082f49]/90 p-3 rounded-xl border border-[#0c4a6e]/30 text-sky-100">
                  <span className="text-[10px] text-sky-300 font-bold block uppercase tracking-wider">Weekly Closing</span>
                  <span className="text-sm font-black text-white block mt-0.5">Sunday Midnight</span>
                  <span className="text-[10px] text-amber-300">Anytime Bank Payout</span>
                </div>
              </div>

              {/* Direct Action CTAs */}
              <div className="pt-3 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <button
                  onClick={() => setCurrentPage('register')}
                  className="w-full sm:w-auto justify-center px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white hover:text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Join Free Now (₹0)</span>
                </button>

                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-sky-100 hover:text-white font-bold text-xs uppercase tracking-wider border border-sky-500/30 transition-all cursor-pointer flex items-center gap-2"
                >
                  <TrendingUp className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>View 5×5 Team Plan</span>
                </a>
              </div>

            </div>

            {/* Right Column: Architectural Parameter Summary Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md bg-gradient-to-b from-[#082f49]/95 via-[#082f49]/90 to-[#0c4a6e]/95 border border-[#38bdf8]/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl space-y-4">

                <div className="flex items-center justify-between pb-3 border-b border-sky-500/20">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Direct Selling Guidelines 2021
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-[#0c4a6e] text-[#7dd3fc] px-2 py-0.5 rounded-full border border-[#0c4a6e]/40">
                    Compliant
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="bg-[#082f49]/90 p-3 rounded-xl border border-sky-500/20 flex items-start justify-between gap-3">
                    <span className="text-sky-300 font-semibold">Who Can Join</span>
                    <span className="text-white font-bold text-right">Anyone Ready to Earn</span>
                  </div>

                  <div className="bg-[#082f49]/90 p-3 rounded-xl border border-sky-500/20 flex items-start justify-between gap-3">
                    <span className="text-sky-300 font-semibold">Joining Fee</span>
                    <span className="text-emerald-400 font-bold text-right">₹0 (No Joining or Renewal Fee)</span>
                  </div>

                  <div className="bg-[#082f49]/90 p-3 rounded-xl border border-sky-500/20 flex items-start justify-between gap-3">
                    <span className="text-sky-300 font-semibold">Starter Kit</span>
                    <span className="text-white font-bold text-right">₹{kitPrice.toLocaleString('en-IN')} ({kitPacks} Packs = {kitPads} XL Pads)</span>
                  </div>

                  <div className="bg-[#082f49]/90 p-3 rounded-xl border border-sky-500/20 flex items-start justify-between gap-3">
                    <span className="text-sky-300 font-semibold">Rank Progression</span>
                    <span className="text-white font-bold text-right">8 Ranks (Star to King)</span>
                  </div>

                  <div className="bg-[#082f49]/90 p-3 rounded-xl border border-sky-500/20 flex items-start justify-between gap-3">
                    <span className="text-sky-300 font-semibold">Monthly Reorder Bonus</span>
                    <span className="text-amber-300 font-bold text-right">Flat 8% across 8 Levels</span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-sky-200/80 text-center flex items-center justify-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>IS 5405:2019 Certified Quality • GST Registered</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. HOW THE BUSINESS WORKS (4-Step Visual Process)          */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8">

        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0c4a6e] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3.5">
            <Zap className="w-3.5 h-3.5" />
            <span>Simple 4-Step Guide</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            How The Business Works
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Follow these 4 easy steps—from signing up for free to activating your account and growing your team.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Step 1: Free Registration */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-200 text-[#0c4a6e] flex items-center justify-center font-black text-lg">
                01
              </div>
              <h3 className="text-lg font-black text-slate-900">Free Sign-Up (₹0)</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Create your account 100% free using a sponsor ID and complete a quick KYC check (PAN & Aadhaar). You get your official {companyInfo.name} ID and dashboard access right away.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>No Renewal or Hidden Charges</span>
            </div>
          </div>

          {/* Step 2: Starter Kit Activation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black text-lg">
                02
              </div>
              <h3 className="text-lg font-black text-slate-900">Activate with Starter Kit</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Order your ₹1,500 Starter Kit. You get {kitPacks} packs of 20 pads ({kitPads} pads total), which permanently activates your ID so you can start earning payouts.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>Ready for Payouts Right Away</span>
            </div>
          </div>

          {/* Step 3: Product Distribution */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-black text-lg">
                03
              </div>
              <h3 className="text-lg font-black text-slate-900">Use or Share the Product</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Use the Anion Green Strip pads yourself or sell packs at ₹250 to meet everyday hygiene needs—with no pressure to stock extra inventory.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-xs font-bold text-amber-700 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>Natural Repeat Orders</span>
            </div>
          </div>

          {/* Step 4: Network Growth & Duplication */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center font-black text-lg">
                04
              </div>
              <h3 className="text-lg font-black text-slate-900">Invite 5 & Grow Together</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bring in 5 people who activate their kits, and you immediately reach Star Rank. Help them do the same across 8 levels so everyone&apos;s team and income keep growing.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-xs font-bold text-indigo-700 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>5×5 Team Growth</span>
            </div>
          </div>

        </div>

      </section>

      {/* ========================================================= */}
      {/* 3. POWER OF 5 (Visual Network Duplication Diagram)        */}
      {/* ========================================================= */}
      <section id="how-it-works" className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8 scroll-mt-24">

        <div className="bg-gradient-to-br from-[#0c4a6e] via-[#0c4a6e] to-[#1e1b4b] rounded-3xl border border-[#38bdf8]/40 p-6 sm:p-10 lg:p-12 text-white shadow-2xl relative overflow-hidden space-y-8">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-sky-500/30 pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-[#38bdf8] text-xs font-bold uppercase tracking-wider mb-2 sm:mb-3">
                <Users className="w-3.5 h-3.5" />
                <span>How Your Team Grows</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                The Power of 5: Simple Team Plan
              </h2>
              <p className="text-sky-100/90 text-sm max-w-2xl leading-relaxed">
                You never need to bring in hundreds of people yourself. Activate your ID with the ₹{kitPrice.toLocaleString('en-IN')} Starter Kit, invite <strong>5 active people</strong>, and repeat the same step across 8 levels.
              </p>
            </div>
          </div>

          {/* Compounding Multiplier Flow Cards (Interactive Selection for Level Explanation) */}
          <div className="space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-sky-200/80 px-1">
                <span className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Click any Level card below to see how it works and what you earn:</span>
                </span>
                <span className="text-[11px] font-mono text-amber-300 hidden sm:inline">
                  Viewing: <strong>Level {activeDupRank.level} ({formatLeaderRank(activeDupRank.rank)})</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {RANKS_DATA.map((r) => {
                  const isSelected = duplicationLevel === r.level;
                  return (
                    <button
                      key={r.level}
                      type="button"
                      onClick={() => setDuplicationLevel(r.level)}
                      className={`p-3 sm:p-3.5 rounded-2xl border text-center flex flex-col justify-between transition-all cursor-pointer relative group text-left select-none ${isSelected
                        ? 'bg-[#0c4a6e] border-amber-400 shadow-xl shadow-sky-950/80 ring-2 ring-amber-400/50 scale-[1.03]'
                        : 'bg-[#082f49]/90 hover:bg-[#0c4a6e] border-sky-500/30 hover:border-sky-300'
                        }`}
                    >
                      <div>
                        <span className={`text-[10px] font-bold block ${isSelected ? 'text-amber-300' : 'text-sky-300'}`}>
                          Level {r.level}
                        </span>
                        <span className="text-xs font-black text-white block mt-0.5">{formatLeaderRank(r.rank)}</span>
                      </div>

                      <div className="my-2 min-h-[44px] flex flex-col justify-center">
                        <span className={`text-xs sm:text-sm font-black block leading-snug ${isSelected ? 'text-white' : 'text-[#7dd3fc]'}`}>
                          {r.qualification}
                        </span>
                      </div>

                      {isSelected && (
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-amber-400 rotate-45 z-20 shadow-sm" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Level Detailed Explanation Box */}
              <div className="mt-4 p-5 sm:p-7 rounded-2xl bg-[#082f49] border border-amber-400/40 shadow-2xl relative animate-fadeIn space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sky-500/30">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-600 text-slate-950 font-black text-lg flex items-center justify-center shadow-md shrink-0">
                      L{activeDupRank.level}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base sm:text-xl font-black text-white">
                          Level {activeDupRank.level}: {formatLeaderRank(activeDupRank.rank)}
                        </h4>
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 whitespace-nowrap shrink-0">
                          5×5 Step-by-Step
                        </span>
                      </div>
                      <p className="text-xs text-sky-200/90 mt-0.5">
                        {LEVEL_EXPLANATIONS[activeDupRank.level]?.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-sky-300/80 font-medium hidden md:inline">Inspect Level:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setDuplicationLevel(lvl)}
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${duplicationLevel === lvl
                            ? 'bg-amber-400 text-slate-950 font-black shadow'
                            : 'bg-white/10 text-sky-200 hover:bg-white/20'
                            }`}
                          title={`Switch to Level ${lvl}`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2 Key Level Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-[#0c4a6e] p-4 rounded-xl border border-sky-500/30 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-sky-300 block">What You Need</span>
                    <span className="text-base sm:text-lg font-black text-white block">
                      {activeDupRank.qualification}
                    </span>
                    <span className="text-[10px] text-sky-200/70 block">Direct Team Goal</span>
                  </div>

                  <div className="bg-[#0c4a6e] p-4 rounded-xl border border-sky-500/30 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-sky-300 block">Income at This Level</span>
                    <span className="text-lg sm:text-xl font-black text-emerald-400 block">
                      ₹{activeDupRank.generationIncome.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-sky-200/70 block">Added to Your Income Wallet</span>
                  </div>
                </div>

                {/* Detailed Duplication & Earnings Walkthrough */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-4 rounded-xl bg-black/30 border border-sky-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7dd3fc]">
                      <Users className="w-4 h-4 text-[#38bdf8]" />
                      <span>How Level {activeDupRank.level} Works</span>
                    </div>
                    <p className="text-xs text-sky-100/90 leading-relaxed">
                      {LEVEL_EXPLANATIONS[activeDupRank.level]?.duplicationRule}
                    </p>
                    <div className="text-[11px] font-bold text-sky-300/80 pt-1">
                      To Qualify: <strong className="text-white">{activeDupRank.qualification}</strong>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-black/30 border border-amber-400/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                      <Gift className="w-4 h-4 text-amber-400" />
                      <span>Level Income &amp; Bonus Rewards</span>
                    </div>
                    <p className="text-xs text-sky-100/90 leading-relaxed">
                      {LEVEL_EXPLANATIONS[activeDupRank.level]?.rewardDetail}
                    </p>
                    <div className="text-[11px] font-bold text-emerald-400 pt-1">
                      {LEVEL_EXPLANATIONS[activeDupRank.level]?.payoutDetail}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* ========================================================= */}
      {/* 5. GENERATION PAYOUT (Structured Table)                   */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8">

        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0c4a6e] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3.5">
            <Coins className="w-3.5 h-3.5" />
            <span>8-Level Income Breakdown</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Level Income Table
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            See all 8 leadership levels, how to qualify for each one, and how much you earn.
          </p>
        </div>

        {/* Structured Table Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">
          {/* Mobile Card List (No Horizontal Scroll) */}
          <div className="sm:hidden">
            <div className="bg-[#0c4a6e] text-white px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span>Level &amp; Qualification</span>
              <span>Level Income</span>
            </div>
            <div className="divide-y divide-slate-100">
              {RANKS_DATA.map((row) => (
                <div key={row.level} className="px-4 py-3.5 even:bg-slate-50/60 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[#0c4a6e] bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                        L{row.level}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">{formatLeaderRank(row.rank)}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{row.qualification}</p>
                  </div>
                  <div className="text-right font-black text-amber-600 text-sm tabular-nums shrink-0">
                    ₹{row.generationIncome.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full min-w-[640px] table-fixed text-left text-sm sm:text-base">
              <thead className="bg-[#0c4a6e] text-white">
                <tr>
                  <th className="w-[15%] py-4 px-5 sm:px-6 lg:px-8 font-bold whitespace-nowrap">Level</th>
                  <th className="w-[25%] py-4 px-5 sm:px-6 lg:px-8 font-bold whitespace-nowrap">Rank Name</th>
                  <th className="w-[35%] py-4 px-5 sm:px-6 lg:px-8 font-bold whitespace-nowrap">How to Qualify</th>
                  <th className="w-[25%] py-4 px-5 sm:px-6 lg:px-8 font-bold text-right whitespace-nowrap">Level Income</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RANKS_DATA.map((row) => (
                  <tr key={row.level} className="even:bg-slate-50/60 hover:bg-sky-50/60 transition-colors">
                    <td className="py-4 px-5 sm:px-6 lg:px-8 font-bold text-[#0c4a6e] whitespace-nowrap">L{row.level}</td>
                    <td className="py-4 px-5 sm:px-6 lg:px-8 whitespace-nowrap">
                      <span className="font-extrabold text-slate-900">{formatLeaderRank(row.rank)}</span>
                    </td>
                    <td className="py-4 px-5 sm:px-6 lg:px-8 text-slate-600 text-xs sm:text-sm whitespace-nowrap">{row.qualification}</td>
                    <td className="py-4 px-5 sm:px-6 lg:px-8 text-right font-black text-amber-600 tabular-nums whitespace-nowrap">
                      ₹{row.generationIncome.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recurring Repurchase BV Model Card */}
        <div className="bg-gradient-to-br from-[#082f49] via-[#0c4a6e] to-[#075985] rounded-3xl p-6 sm:p-10 border border-[#38bdf8]/40 shadow-xl space-y-4 text-white">
          <div className="flex items-center gap-2 text-[#38bdf8] font-bold text-xs uppercase tracking-wider">
            <Repeat className="w-4 h-4 text-[#38bdf8]" />
            <span>Monthly Reorder Bonus</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Earn Steady Monthly Income with a Flat 8% Reorder Bonus
          </h3>
          <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-4xl">
            Sanitary pads are needed every month. Once you activate your ID with the ₹{kitPrice.toLocaleString('en-IN')} Starter Kit, every time your team reorders Skyfee™ single packs, you earn a <strong className="text-[#38bdf8]">flat 8% bonus</strong> across all 8 levels.
          </p>
        </div>

      </section>

      {/* ========================================================= */}
      {/* 7. ELIGIBILITY & QUALIFICATIONS                           */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8">

        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0c4a6e] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Simple Rules</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Eligibility &amp; Qualification Rules
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Clear rules for moving up ranks, getting paid, and claiming your rewards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center font-bold">
              01
            </div>
            <h4 className="font-black text-slate-900 text-base">How to Activate Your Account</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every new member needs to buy 1 Starter Kit (₹{kitPrice.toLocaleString('en-IN')}) once to activate their account and start earning level payouts.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center font-bold">
              02
            </div>
            <h4 className="font-black text-slate-900 text-base">Your First 5 Direct Members</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              To reach Level 1 (Star Rank), you need 5 active members who joined directly through you. These 5 people are the start of your 5 team lines.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center font-bold">
              03
            </div>
            <h4 className="font-black text-slate-900 text-base">How to Reach Higher Ranks</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              To move up to the next rank, your 5 direct members need to reach the rank just below it (for example, Silver needs 5 Stars; Gold needs 5 Silvers).
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center font-bold">
              04
            </div>
            <h4 className="font-black text-slate-900 text-base">Lifetime Trip Rewards</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              All trip rewards (from Ruby to King) have no expiry date and no time limit. Once you qualify, you can claim your trip anytime.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center font-bold">
              05
            </div>
            <h4 className="font-black text-slate-900 text-base">Weekly Closing &amp; Withdrawals</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Weekly sales close automatically every Sunday at midnight (12:00 AM). You can request a bank withdrawal anytime, which is sent after admin approval.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center font-bold">
              06
            </div>
            <h4 className="font-black text-slate-900 text-base">100% Legal &amp; Product-Based</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Follows all Consumer Protection (Direct Selling) Rules 2021. All earnings come strictly from real product sales.
            </p>
          </div>

        </div>

      </section>

      {/* ========================================================= */}
      {/* 8. CALL TO ACTION                                         */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">

        <div className="bg-gradient-to-br from-[#0c4a6e] via-[#0c4a6e] to-[#1e1b4b] rounded-3xl border border-[#38bdf8]/40 p-6 sm:p-8 lg:p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#38bdf8]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-4 text-center">

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/20 text-[#38bdf8] text-xs font-bold uppercase tracking-wider mb-1 sm:mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Start Today</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Ready to Start Growing With {companyInfo.name}?
            </h2>

            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed">
              Join 100% free with ₹0 joining fee, activate your account with your ₹{kitPrice.toLocaleString('en-IN')} hygiene starter kit ({kitPads} pads), and start inviting your first 5 members.
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => setCurrentPage('register')}
                className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Join Free Now (₹0)</span>
              </button>
            </div>

          </div>

        </div>

      </section>

    </div>
  );
}
