'use client';

import React, { useState, useEffect } from 'react';
import {
  Gift,
  Sparkles,
  Clock,
  Award,
  Trophy,
  Compass,
  Check,
  Flame,
  Plane,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { rewardsService } from '@/services/rewards';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';
import { PublicFastTrackRewardItem, PublicLifetimeTourItem } from '@/types/rewards';
import { RANKS_DATA } from '@/data/planData';

const MONTH_RANKS: Record<number, string> = {
  1: 'Star Leader',
  2: 'Silver Leader',
  3: 'Gold Leader',
  4: 'Ruby Leader',
  5: 'Platinum Leader',
  6: 'Diamond Leader',
  7: 'Crown Leader',
  8: 'King Leader',
};

export default function RewardsPage() {
  const { setCurrentPage } = useApp();

  const [specialRewardsTab, setSpecialRewardsTab] = useState<'all' | 'fast-track' | 'tours' | 'pools'>('all');
  const [fastTrackRewards, setFastTrackRewards] = useState<PublicFastTrackRewardItem[]>([]);
  const [toursList, setToursList] = useState<PublicLifetimeTourItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const kingRank = RANKS_DATA.find((r) => r.level === 8) || RANKS_DATA[7];
  const milestonePoolRanks = RANKS_DATA.filter((r) => r.level >= 4);

  const fetchPublicRewards = async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const res = await rewardsService.getPublicCatalog();
      if (res.success && res.data) {
        setFastTrackRewards(Array.isArray(res.data.fastTrackRewards) ? res.data.fastTrackRewards : []);
        setToursList(Array.isArray(res.data.tours) ? res.data.tours : []);
      } else {
        setFastTrackRewards([]);
        setToursList([]);
        setCatalogError(extractErrorMessage(res, 'Unable to load rewards and tours catalog.'));
      }
    } catch (err: any) {
      setFastTrackRewards([]);
      setToursList([]);
      setCatalogError(normalizeThrownError(err, 'Unable to connect to rewards catalog.'));
    } finally {
      setCatalogLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicRewards();
  }, []);

  return (
    <div className="w-full pb-20 space-y-16 sm:space-y-24 bg-slate-50/50">

      {/* ========================================================= */}
      {/* 1. RANKS OVERVIEW                                         */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#011a18] via-[#04332e] to-[#011614] text-white pt-10 sm:pt-14 lg:pt-16 pb-14 sm:pb-20 border-b border-[#14b8a6]/30 shadow-2xl">
        {/* Ambient Glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#14b8a6]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-96 h-96 bg-[#1e1b4b]/40 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">

            {/* Left Column: Heading & Introduction */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/15 border border-teal-400/30 text-[#2dd4bf] text-xs font-bold uppercase tracking-wider shadow-sm mb-2 sm:mb-3">
                <Award className="w-3.5 h-3.5" />
                <span>8 Simple Levels to Grow</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12]">
                Ranks &amp;{' '}
                <span className="bg-gradient-to-r from-[#2dd4bf] via-[#5eead4] to-[#fef08a] bg-clip-text text-transparent">
                  Rewards
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-teal-100/90 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Grow through <strong>8 simple levels</strong>—from Star to King—and earn level income, cash bonuses, cars, and free trips in India and abroad.
              </p>

              {/* 4 Pillars Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
                <div className="bg-[#02211e]/90 p-3 rounded-xl border border-[#14b8a6]/30 text-teal-100">
                  <span className="text-[10px] text-teal-300 font-bold block uppercase tracking-wider">Total Levels</span>
                  <span className="text-sm font-black text-white block mt-0.5">8 Levels</span>
                  <span className="text-[10px] text-teal-300">Star to King</span>
                </div>
                <div className="bg-[#02211e]/90 p-3 rounded-xl border border-[#14b8a6]/30 text-teal-100">
                  <span className="text-[10px] text-teal-300 font-bold block uppercase tracking-wider">How It Works</span>
                  <span className="text-sm font-black text-white block mt-0.5">Team of 5</span>
                  <span className="text-[10px] text-emerald-400">Each member brings 5</span>
                </div>
                <div className="bg-[#02211e]/90 p-3 rounded-xl border border-[#14b8a6]/30 text-teal-100">
                  <span className="text-[10px] text-teal-300 font-bold block uppercase tracking-wider">Free Trips</span>
                  <span className="text-sm font-black text-white block mt-0.5">Never Expire</span>
                  <span className="text-[10px] text-amber-300">Use Anytime</span>
                </div>
                <div className="bg-[#02211e]/90 p-3 rounded-xl border border-[#14b8a6]/30 text-teal-100">
                  <span className="text-[10px] text-teal-300 font-bold block uppercase tracking-wider">Top Cash Bonus</span>
                  <span className="text-sm font-black text-white block mt-0.5">₹2 Crore</span>
                  <span className="text-[10px] text-teal-300">At King Level</span>
                </div>
              </div>

            </div>

            {/* Right Column: Featured Milestone Snapshot Card */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-2xl bg-gradient-to-b from-[#032f29]/95 via-[#022420]/90 to-[#011a18]/95 border border-[#2dd4bf]/40 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl space-y-4">

                <div className="flex items-center justify-between pb-3 border-b border-teal-500/20">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4" /> Top Rank Reward
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-[#04433d] text-[#5eead4] px-2 py-0.5 rounded-full border border-[#14b8a6]/40">
                    Level 8
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
                  <div className="bg-[#021f1c] p-3.5 rounded-xl border border-teal-500/20 text-xs text-teal-100/90 space-y-2.5 flex flex-col justify-between">
                  <div className="w-full h-32 rounded-lg overflow-hidden border border-teal-500/20">
                    <img
                      src="https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80"
                      alt="BMW Luxury Sedan Car"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Top Level Rewards</span>
                    <p className="font-semibold text-white">BMW Luxury Sedan Car + 30-Day Grand Europe Tour</p>
                    <p className="text-[11px] text-teal-300/70">100% paid by the company. Never expires.</p>
                  </div>
                </div>

                  <div className="p-5 rounded-xl bg-[#02211e]/90 border border-teal-500/30 text-center space-y-2 flex flex-col justify-between">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black text-white">King Leader</h3>
                  <p className="text-xs text-teal-200/80">How to reach: Help 5 team members reach Crown</p>

                  <div className="pt-2 border-t border-teal-500/20 grid grid-cols-2 gap-2 text-left text-xs">
                    <div>
                      <span className="text-teal-300 block text-[10px]">Level Income:</span>
                      <strong className="text-white">₹{kingRank.generationIncome.toLocaleString('en-IN')}</strong>
                    </div>
                    <div>
                      <span className="text-teal-300 block text-[10px]">Cash Bonus:</span>
                      <strong className="text-amber-400">₹2 Crore</strong>
                    </div>
                  </div>
                </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. SPECIAL REWARDS & RECOGNITION (Shown at top)           */}
      {/* ========================================================= */}
      <section id="special-rewards" className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8 scroll-mt-24">

        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-teal-50 border border-teal-200 text-[#0d9488] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3.5">
            <Flame className="w-3.5 h-3.5" />
            <span>Extra Rewards</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Rewards &amp; Free Trips
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Earn physical rewards as you reach each rank, plus free trips that never expire.
          </p>
        </div>

        {/* Section 1: Fast-Track Rewards */}
        {(specialRewardsTab === 'all' || specialRewardsTab === 'fast-track') && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d9488] uppercase tracking-wider mb-1">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Monthly Rewards</span>
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  Rewards You Can Earn
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Reach each rank on time to win home appliances, smartphones, scooters, and cars.
                </p>
              </div>
              <span className="text-xs font-bold text-[#0d9488] bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200 self-start sm:self-auto shrink-0">
                {fastTrackRewards.length} Rewards
              </span>
            </div>

            {catalogLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-72 rounded-3xl bg-slate-100 border border-slate-200" />
                ))}
              </div>
            ) : catalogError ? (
              <div className="p-8 text-center rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
                <p className="text-sm font-bold text-rose-900">{catalogError}</p>
                <button
                  onClick={fetchPublicRewards}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : fastTrackRewards.length === 0 ? (
              <div className="p-10 text-center rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <Gift className="w-10 h-10 text-slate-300 mx-auto" />
                <h4 className="text-base font-black text-slate-700">No Milestone Rewards Available Yet</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Physical milestone rewards published from the admin catalog will appear here automatically.
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {fastTrackRewards.map((item, idx) => {
                const monthNum = item.monthNumber || idx + 1;
                const requiredRankLabel = item.requiredRank || MONTH_RANKS[monthNum] || 'Star Leader';
                return (
                  <div
                    key={item.id || idx}
                    className="bg-gradient-to-b from-white to-teal-50/25 rounded-3xl border border-slate-200 hover:border-teal-400 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-xl hover:shadow-teal-900/10 group"
                  >
                    {/* Top Card Image & Category Header */}
                    <div className="relative h-52 bg-slate-100 overflow-hidden group">
                      <img
                        src={item.image || (item.reward.toLowerCase().includes('dinner') ? '/dinner-set.jpg' : '/skyfee-product.jpg')}
                        alt={item.reward}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (item.reward.toLowerCase().includes('dinner') || monthNum === 3) {
                            target.src = '/dinner-set.jpg';
                          } else {
                            target.src = '/skyfee-product.jpg';
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Top Badges */}
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-full bg-[#04433d]/90 backdrop-blur-md text-[#2dd4bf] font-extrabold text-[10px] tracking-wider uppercase border border-[#2dd4bf]/40 shadow-sm">
                          {item.month}
                        </span>
                      </div>

                    </div>

                    {/* Card Body */}
                    <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0d9488] border border-teal-200/70 text-[10px] font-extrabold uppercase tracking-wider">
                          {item.category}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#04433d] transition-colors">
                          {item.reward}
                        </h4>
                      </div>
                      <div className="space-y-3 pt-2 border-t border-slate-100">
                        {/* Rank Requirement & Policy */}
                        <div className="bg-gradient-to-r from-teal-50/80 to-slate-50 rounded-2xl p-3 border border-teal-100/80 space-y-1.5">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-slate-500 font-bold">Rank Needed:</span>
                            <span className="font-extrabold text-[#0d9488] bg-teal-50 px-2.5 py-0.5 rounded-xl border border-teal-200/80">
                              {requiredRankLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="text-slate-400">Time Limit:</span>
                            <span className="text-slate-600 font-bold">
                              {monthNum === 1 ? 'Within 1 Month' : `Within ${monthNum} Months`}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        )}

        {/* Section 2: Lifetime Tours */}
        {(specialRewardsTab === 'all' || specialRewardsTab === 'tours') && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d9488] uppercase tracking-wider mb-1">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Free Trips</span>
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {toursList.length > 0 ? `${toursList.length} Free Trips That Never Expire` : 'Free Trips That Never Expire'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Unlock company-paid trips as you move up—once unlocked, you can take them anytime.
                </p>
              </div>
              <span className="text-xs font-bold text-[#0d9488] bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200 self-start sm:self-auto shrink-0">
                100% Paid by Company
              </span>
            </div>

            {catalogLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-96 rounded-3xl bg-slate-100 border border-slate-200" />
                ))}
              </div>
            ) : catalogError ? (
              <div className="p-8 text-center rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
                <p className="text-sm font-bold text-rose-900">{catalogError}</p>
                <button
                  onClick={fetchPublicRewards}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : toursList.length === 0 ? (
              <div className="p-10 text-center rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <Compass className="w-10 h-10 text-slate-300 mx-auto" />
                <h4 className="text-base font-black text-slate-700">No Lifetime Tour Packages Available Yet</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Lifetime national and international tour packages published from the admin catalog will appear here automatically.
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {toursList.map((tour, idx) => (
                <div
                  key={tour.id || idx}
                  className="group/card bg-gradient-to-b from-white to-teal-50/25 rounded-3xl border border-slate-200 hover:border-teal-400 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:shadow-teal-900/10 transition-all duration-300 flex flex-col justify-between overflow-hidden"
                >
                  {/* Tour Image Banner */}
                  <div className="relative h-64 bg-slate-900 overflow-hidden">
                    <img
                      src={tour.image || '/skyfee-product.jpg'}
                      alt={tour.destination}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = '/skyfee-product.jpg';
                      }}
                      className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-700"
                    />
                    {/* Top Rank & Duration Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-3 py-1.5 rounded-full bg-slate-950/65 backdrop-blur-md text-white font-black text-xs border border-white/20 flex items-center gap-1.5 shadow-sm">
                        <Trophy className="w-3 h-3 text-amber-300" />
                        <span>{tour.rank}</span>
                      </span>
                      <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#0d9488] to-teal-500 text-white font-extrabold text-xs shadow-md shadow-teal-950/30 flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-teal-100" />
                        <span>{tour.duration}</span>
                      </span>
                    </div>

                  </div>

                  {/* Tour Content */}
                  <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <h4 className="text-xl font-black text-slate-900 leading-tight tracking-tight group-hover/card:text-[#04433d] transition-colors">
                          {tour.destination}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 flex items-start gap-1.5">
                          <Plane className="w-3.5 h-3.5 text-[#0d9488] shrink-0 mt-0.5" />
                          <span>{tour.type}</span>
                        </p>
                      </div>
                      {/* Criteria Badge - Rank Based */}
                      <div className="p-3.5 bg-gradient-to-r from-teal-50 via-emerald-50/60 to-teal-50 rounded-2xl border border-teal-200/80 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-xl bg-white border border-teal-200/80 flex items-center justify-center shadow-2xs">
                            <Award className="w-4 h-4 text-[#0d9488]" />
                          </div>
                          <span className="font-bold text-slate-600 text-[11px] uppercase tracking-wide">
                            Rank Needed
                          </span>
                        </div>
                        <span className="font-black text-[#0d9488] text-sm text-right">
                          {tour.rank}
                        </span>
                      </div>

                      {/* Highlights List */}
                      <div className="space-y-2.5">
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
                          What&apos;s Included
                        </span>
                        <ul className="space-y-2">
                          {(Array.isArray(tour.highlights) ? tour.highlights : []).map((h, hIdx) => (
                            <li key={hIdx} className="text-xs font-medium text-slate-700 flex items-start gap-2.5">
                              <span className="w-4 h-4 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0 mt-0.5">
                                <Check className="w-2.5 h-2.5 text-[#0d9488]" />
                              </span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-dashed border-slate-200">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Never Expires</span>
                        </span>
                        <span className="font-bold text-slate-700">{tour.duration} • Lifetime</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

      </section>

    </div>
  );
}
