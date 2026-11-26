'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Network,
  ChevronDown,
  ChevronRight,
  Layers,
  Users
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate } from '../types';

const DEFAULT_LEVEL_REWARDS: Record<number, string> = {
  1: '1 Bonus Pack',
  2: '2 Bonus Packs',
  3: 'Dinner Set + Trophy',
  4: 'Microwave + Shimla Tour',
  5: 'Smartphone + Manali',
  6: 'Honda Activa + Goa',
  7: 'Swift Car + Singapore',
  8: 'BMW Car + Grand Europe'
};

const DEFAULT_MILESTONES = [
  { level: 1, rank: 'Star', team: 5, generation: '₹1,000', pool: '₹1,000', reward: '1 Bonus Pack' },
  { level: 2, rank: 'Silver', team: 25, generation: '₹2,000', pool: '₹2,000', reward: '2 Bonus Packs' },
  { level: 3, rank: 'Gold', team: 125, generation: '₹4,000', pool: '₹4,000', reward: 'Dinner Set + Trophy' },
  { level: 4, rank: 'Ruby', team: 625, generation: '₹20,000', pool: '₹25,000', reward: 'Microwave + Shimla Tour' },
  { level: 5, rank: 'Platinum', team: 3125, generation: '₹1.00 Lakh', pool: '₹1.25 Lakh', reward: 'Smartphone + Manali' },
  { level: 6, rank: 'Diamond', team: 15625, generation: '₹5.00 Lakh', pool: '₹6.25 Lakh', reward: 'Honda Activa + Goa' },
  { level: 7, rank: 'Crown', team: 78125, generation: '₹25.00 Lakh', pool: '₹31.25 Lakh', reward: 'Swift Car + Singapore' },
  { level: 8, rank: 'King', team: 390625, generation: '₹3.00 Crore', pool: '₹3.00 Crore', reward: 'BMW Car + Grand Europe' }
];

const getDirectChildren = (node: Associate | undefined, list: Associate[]): Associate[] => {
  if (!node) return [];
  const keys = new Set(
    [node.id, node.referralCode || '', node.dbId !== undefined ? String(node.dbId) : '']
      .map(k => k.trim())
      .filter(Boolean)
  );
  return list.filter(item => {
    if (item.id === node.id) return false;
    const parentMatrixKey = item.parentMatrixId !== undefined ? String(item.parentMatrixId) : '';
    const sponsorKey = (item.sponsorId || '').trim();
    return (parentMatrixKey && keys.has(parentMatrixKey)) || (sponsorKey && keys.has(sponsorKey));
  });
};

export const GenealogyView: React.FC = () => {
  const { associates, ranksList } = useAdmin();

  const [selectedRootId, setSelectedRootId] = useState<string>(associates[0]?.id || '');
  const [expandedLeg, setExpandedLeg] = useState<number | null>(0);

  useEffect(() => {
    if (associates.length > 0 && !associates.some(a => a.id === selectedRootId)) {
      setSelectedRootId(associates[0].id);
    }
  }, [associates, selectedRootId]);

  const rootUser = associates.find(a => a.id === selectedRootId) || associates[0];

  const directLegs = useMemo(() => {
    const children = getDirectChildren(rootUser, associates);
    return children.map(child => {
      const subTeam = getDirectChildren(child, associates).map(sub => ({
        id: sub.id,
        name: sub.name,
        rank: sub.rank,
        bv: sub.bvPoints,
        active: sub.isActivated
      }));
      return {
        id: child.id,
        name: child.name,
        rank: child.rank,
        joined: child.joinedDate,
        teamCount: child.teamSize || subTeam.length,
        bv: child.bvPoints,
        active: child.isActivated,
        subTeam
      };
    });
  }, [rootUser, associates]);

  const levelsMilestones = useMemo(() => {
    if (ranksList && ranksList.length > 0) {
      return [...ranksList]
        .sort((a, b) => a.level - b.level)
        .map(r => {
          const perEntry = Number(r.perEntryAmount || 0);
          const genIncome = perEntry * (r.teamTarget || 0);
          const poolAmt = Number(r.poolAmount || 0);
          return {
            level: r.level,
            rank: r.name,
            team: r.teamTarget,
            generation: `₹${Math.round(genIncome).toLocaleString('en-IN')}`,
            pool: `₹${Math.round(poolAmt).toLocaleString('en-IN')}`,
            reward: DEFAULT_LEVEL_REWARDS[r.level] || `${r.name} Milestone`
          };
        });
    }
    return DEFAULT_MILESTONES;
  }, [ranksList]);

  return (
    <div className="space-y-6">
      {/* Top Bar: Selector & Overview */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-5 flex flex-col md:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Network className="w-5 h-5 text-[#0d9488]" />
            5×5 Matrix Downline & Genealogy Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect any leader&apos;s 5 direct power legs, downline team count, and rank progression.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-xs font-bold text-slate-600 whitespace-nowrap">
            Root Leader:
          </label>
          <select
            value={selectedRootId}
            onChange={e => setSelectedRootId(e.target.value)}
            className="w-full md:w-64 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-hidden focus:border-[#0d9488]"
          >
            {associates.map(a => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.id}) - {a.rank}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Genealogy Tree Visualizer Canvas */}
      <div className="bg-[#022420] rounded-2xl border border-[#0d9488]/40 p-6 sm:p-8 shadow-2xl text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#0d9488]/30">
          <div>
            <span className="text-[11px] font-bold text-[#2dd4bf] tracking-widest uppercase">
              Genealogy Tree Hierarchy
            </span>
            <h3 className="text-xl font-black text-white mt-1">
              Downline Tree for {rootUser?.name || 'Selected Leader'}
            </h3>
          </div>
          <div className="flex items-center gap-2 bg-[#032e29] px-3.5 py-1.5 rounded-xl border border-[#14b8a6]/40 text-xs text-teal-200 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>
              {directLegs.length}/5 Directs Active ({rootUser?.rank || 'Registered Associate'})
            </span>
          </div>
        </div>

        {/* Root Node */}
        <div className="flex flex-col items-center my-8">
          <div className="relative p-0.5 rounded-2xl bg-gradient-to-r from-amber-400 via-teal-400 to-emerald-400 shadow-xl max-w-sm w-full">
            <div className="bg-[#032c28] p-5 rounded-[14px] text-center border border-[#2dd4bf]/40 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#14b8a6] to-[#044841] flex items-center justify-center text-white font-extrabold text-xl border-2 border-amber-400 shadow-inner">
                {rootUser?.name?.charAt(0) || 'U'}
              </div>
              <h4 className="font-black text-white text-base mt-2.5">{rootUser?.name}</h4>
              <p className="text-xs text-teal-300 font-mono mt-0.5">{rootUser?.id}</p>

              <div className="flex items-center gap-2 mt-2">
                <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full">
                  {rootUser?.rank} Leader
                </span>
                <span className="bg-[#021f1c] text-[#2dd4bf] font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-teal-500/40">
                  {rootUser?.bvPoints ?? 0} BV
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full mt-4 pt-3 border-t border-teal-800/60 text-xs">
                <div>
                  <span className="text-teal-300/80 text-[10px] uppercase font-semibold">Direct Leg Count</span>
                  <p className="font-black text-white text-sm">{rootUser?.directCount ?? directLegs.length} Directs</p>
                </div>
                <div>
                  <span className="text-teal-300/80 text-[10px] uppercase font-semibold">Total Downline</span>
                  <p className="font-black text-white text-sm">{rootUser?.teamSize ?? 0} Associates</p>
                </div>
              </div>
            </div>
          </div>

          {/* Connection Line */}
          <div className="w-0.5 h-8 bg-gradient-to-b from-teal-400 to-teal-600 my-1" />
          <div className="text-[11px] font-bold bg-[#032e29] text-teal-300 px-3 py-1 rounded-full border border-teal-500/30">
            Generation 1 ({directLegs.length} Direct Power {directLegs.length === 1 ? 'Leg' : 'Legs'})
          </div>
          <div className="w-0.5 h-6 bg-teal-600 my-1" />
        </div>

        {/* First-Generation Legs */}
        {directLegs.length === 0 ? (
          <div className="bg-[#032e29] border border-dashed border-teal-500/30 rounded-2xl p-8 text-center text-teal-200/80">
            <Users className="w-8 h-8 mx-auto mb-2 text-teal-400/80" />
            <p className="text-sm font-bold text-white">No direct downline legs synced for {rootUser?.name || 'this user'} yet</p>
            <p className="text-xs text-teal-300/70 mt-1">
              Members registered with sponsor {rootUser?.id || ''} will automatically appear here.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {directLegs.map((leg, idx) => {
            const isExpanded = expandedLeg === idx;
            return (
              <div
                key={leg.id}
                className="bg-[#032e29] border border-teal-500/30 rounded-2xl p-4 flex flex-col justify-between hover:border-teal-400 transition-all shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-teal-400 font-bold">Leg #{idx + 1}</span>
                    <span className={`w-2 h-2 rounded-full ${leg.active ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  </div>

                  <div className="mt-2">
                    <h5 className="font-bold text-white text-sm">{leg.name}</h5>
                    <p className="font-mono text-[10px] text-teal-300/80">{leg.id}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
                      {leg.rank}
                    </span>
                  </div>

                  <div className="mt-3 text-xs space-y-1 text-teal-200/90 pt-2 border-t border-teal-800/40">
                    <div className="flex justify-between">
                      <span>Team Vol:</span>
                      <strong className="text-white">{leg.teamCount} Pax</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>BV Points:</span>
                      <strong className="text-purple-300">{leg.bv} BV</strong>
                    </div>
                  </div>
                </div>

                {/* Subteam toggle */}
                <div className="mt-4 pt-3 border-t border-teal-800/40">
                  <button
                    onClick={() => setExpandedLeg(isExpanded ? null : idx)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-teal-300 hover:text-white"
                  >
                    <span>{isExpanded ? 'Hide Sub-Legs' : `View ${leg.subTeam.length} Directs`}</span>
                    {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 space-y-1.5 pt-2 border-t border-teal-800/40 animate-in fade-in-50">
                      {leg.subTeam.length === 0 ? (
                        <p className="text-[11px] text-teal-300/60 italic py-1">No sub-legs yet</p>
                      ) : leg.subTeam.map(sub => (
                        <div
                          key={sub.id}
                          className="p-2 bg-[#021f1c] rounded-lg border border-teal-500/20 text-[11px]"
                        >
                          <div className="flex justify-between font-medium">
                            <span className="text-white">{sub.name}</span>
                            <span className="text-teal-400">{sub.rank}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-teal-300/70 mt-0.5">
                            <span className="font-mono">{sub.id}</span>
                            <span className="text-purple-300">{sub.bv} BV</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* 5×5 Matrix Duplication Roadmap Table */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-6">
        <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#0d9488]" />
              Official 8-Rank 5×5 Matrix Duplication Schedule
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Standard generation compensation and fast-track reward pool payouts across each tier.
            </p>
          </div>
          <span className="bg-teal-50 text-teal-800 text-xs font-bold px-3 py-1 rounded-full border border-teal-300">
            IS 5405:2019 Certified Hygiene Matrix
          </span>
        </div>

        <div className="table-responsive-sliding mt-4 rounded-[10px] border border-charcoal-300/30">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
              <tr>
                <th className="py-2.5 px-3 w-[10%]">Level</th>
                <th className="py-2.5 px-3 w-[18%]">Leadership Rank</th>
                <th className="py-2.5 px-3 text-center w-[18%]">Required Team Size</th>
                <th className="py-2.5 px-3 text-right w-[18%]">Generation Income</th>
                <th className="py-2.5 px-3 text-right w-[18%]">Rank Milestone Pool</th>
                <th className="py-2.5 px-3 text-left w-[18%]">Tours & Physical Rewards</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {levelsMilestones.map(m => (
                <tr key={m.level} className="hover:bg-white/60 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-charcoal-700">L{m.level}</td>
                  <td className="py-2.5 px-3 font-bold text-charcoal-900">{m.rank}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="font-mono font-bold bg-charcoal-100 px-2 py-0.5 rounded text-charcoal-800 border border-charcoal-200/60 text-[11px]">
                      {m.team.toLocaleString('en-IN')} associates
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-black text-emerald-700">{m.generation}</td>
                  <td className="py-2.5 px-3 text-right font-black text-royal-700">{m.pool}</td>
                  <td className="py-2.5 px-3 text-xs font-semibold text-charcoal-700">{m.reward}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
