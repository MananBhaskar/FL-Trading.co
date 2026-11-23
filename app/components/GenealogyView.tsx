'use client';

import React, { useState } from 'react';
import {
  Network,
  Users,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Star,
  Award,
  Sparkles,
  Layers,
  ArrowRight,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate } from '../types';

export const GenealogyView: React.FC = () => {
  const { associates, setSelectedAssociate } = useAdmin();

  // Root associate selection
  const [selectedRootId, setSelectedRootId] = useState<string>(
    associates[0]?.id || 'SSH-849204'
  );

  const [expandedLeg, setExpandedLeg] = useState<number | null>(0);

  const rootUser = associates.find(a => a.id === selectedRootId) || associates[0];

  // Simulated 5 Direct Legs with downstream nodes
  const directLegs = [
    {
      id: "SSH-1011",
      name: "Priya Sharma",
      rank: "Silver Leader",
      joined: "14 Oct 2024",
      teamCount: 28,
      bv: 1200,
      active: true,
      subTeam: [
        { id: "SSH-201", name: "Kavita Rao", rank: "Associate", bv: 100, active: true },
        { id: "SSH-202", name: "Sunita Joshi", rank: "Star Leader", bv: 400, active: true },
        { id: "SSH-203", name: "Meena Patel", rank: "Associate", bv: 100, active: true },
        { id: "SSH-204", name: "Pooja D.", rank: "Associate", bv: 100, active: true },
        { id: "SSH-205", name: "Aarushi Jain", rank: "Associate", bv: 100, active: true }
      ]
    },
    {
      id: "SSH-1012",
      name: "Rohit Bansal",
      rank: "Gold Leader",
      joined: "15 Oct 2024",
      teamCount: 132,
      bv: 3400,
      active: true,
      subTeam: [
        { id: "SSH-211", name: "Amit Kumar", rank: "Star", bv: 200, active: true },
        { id: "SSH-212", name: "Deepak S.", rank: "Associate", bv: 100, active: true },
        { id: "SSH-213", name: "Vikas Sethi", rank: "Star", bv: 300, active: true },
        { id: "SSH-214", name: "Nitin Goel", rank: "Associate", bv: 100, active: true },
        { id: "SSH-215", name: "Sachin T.", rank: "Associate", bv: 100, active: true }
      ]
    },
    {
      id: "SSH-1013",
      name: "Ananya Deshmukh",
      rank: "Ruby Leader",
      joined: "16 Oct 2024",
      teamCount: 640,
      bv: 15400,
      active: true,
      subTeam: [
        { id: "SSH-221", name: "Sneha Roy", rank: "Gold", bv: 1500, active: true },
        { id: "SSH-222", name: "Divya N.", rank: "Silver", bv: 800, active: true },
        { id: "SSH-223", name: "Tanvi Malik", rank: "Silver", bv: 900, active: true },
        { id: "SSH-224", name: "Ritu Mittal", rank: "Gold", bv: 1800, active: true },
        { id: "SSH-225", name: "Kajal Verma", rank: "Star", bv: 500, active: true }
      ]
    },
    {
      id: "SSH-1014",
      name: "Vikram Malhotra",
      rank: "Star Leader",
      joined: "18 Oct 2024",
      teamCount: 22,
      bv: 800,
      active: true,
      subTeam: [
        { id: "SSH-231", name: "Harish Gupta", rank: "Associate", bv: 100, active: true },
        { id: "SSH-232", name: "Gaurav Singh", rank: "Associate", bv: 100, active: true },
        { id: "SSH-233", name: "Manoj Chawla", rank: "Associate", bv: 100, active: true },
        { id: "SSH-234", name: "Kamal Arora", rank: "Associate", bv: 100, active: true },
        { id: "SSH-235", name: "Tarun Bajaj", rank: "Associate", bv: 100, active: true }
      ]
    },
    {
      id: "SSH-1015",
      name: "Neha Aggarwal",
      rank: "Star Leader",
      joined: "19 Oct 2024",
      teamCount: 25,
      bv: 600,
      active: true,
      subTeam: [
        { id: "SSH-241", name: "Bhavna P.", rank: "Associate", bv: 100, active: true },
        { id: "SSH-242", name: "Komal Ahuja", rank: "Associate", bv: 100, active: true },
        { id: "SSH-243", name: "Pallavi S.", rank: "Associate", bv: 100, active: true },
        { id: "SSH-244", name: "Simran Kaur", rank: "Associate", bv: 100, active: true },
        { id: "SSH-245", name: "Garima Tyagi", rank: "Associate", bv: 100, active: true }
      ]
    }
  ];

  const levelsMilestones = [
    { level: 1, rank: 'Star', team: 5, generation: '₹1,000', pool: '₹1,000', reward: '1 Bonus Pack' },
    { level: 2, rank: 'Silver', team: 25, generation: '₹2,000', pool: '₹2,000', reward: '2 Bonus Packs' },
    { level: 3, rank: 'Gold', team: 125, generation: '₹4,000', pool: '₹4,000', reward: 'Dinner Set + Trophy' },
    { level: 4, rank: 'Ruby', team: 625, generation: '₹20,000', pool: '₹25,000', reward: 'Microwave + Shimla Tour' },
    { level: 5, rank: 'Platinum', team: 3125, generation: '₹1.00 Lakh', pool: '₹1.25 Lakh', reward: 'Smartphone + Manali' },
    { level: 6, rank: 'Diamond', team: 15625, generation: '₹5.00 Lakh', pool: '₹6.25 Lakh', reward: 'Honda Activa + Goa' },
    { level: 7, rank: 'Crown', team: 78125, generation: '₹25.00 Lakh', pool: '₹31.25 Lakh', reward: 'Swift Car + Singapore' },
    { level: 8, rank: 'King', team: 390625, generation: '₹3.00 Crore', pool: '₹3.00 Crore', reward: 'BMW Car + Grand Europe' }
  ];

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
            Inspect any leader's 5 direct power legs, downline team count, and rank progression.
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
            <span>5/5 Directs Active (Star Qualified)</span>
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
                  {rootUser?.bvPoints || 500} BV
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full mt-4 pt-3 border-t border-teal-800/60 text-xs">
                <div>
                  <span className="text-teal-300/80 text-[10px] uppercase font-semibold">Direct Leg Count</span>
                  <p className="font-black text-white text-sm">{rootUser?.directCount || 5} Directs</p>
                </div>
                <div>
                  <span className="text-teal-300/80 text-[10px] uppercase font-semibold">Total Downline</span>
                  <p className="font-black text-white text-sm">{rootUser?.teamSize || 30} Associates</p>
                </div>
              </div>
            </div>
          </div>

          {/* Connection Line */}
          <div className="w-0.5 h-8 bg-gradient-to-b from-teal-400 to-teal-600 my-1" />
          <div className="text-[11px] font-bold bg-[#032e29] text-teal-300 px-3 py-1 rounded-full border border-teal-500/30">
            Generation 1 (5 Direct Power Legs)
          </div>
          <div className="w-0.5 h-6 bg-teal-600 my-1" />
        </div>

        {/* 5 First-Generation Legs */}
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
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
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
                      {leg.subTeam.map(sub => (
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

        <div className="overflow-x-auto mt-4 rounded-xl border border-slate-300 shadow-xs">
          <table className="w-full text-left border-collapse text-sm border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b-2 border-slate-300">
                <th className="py-3 px-4 border-r border-slate-300">Level</th>
                <th className="py-3 px-4 border-r border-slate-300">Leadership Rank</th>
                <th className="py-3 px-4 border-r border-slate-300 text-center">Required Team Size</th>
                <th className="py-3 px-4 border-r border-slate-300 text-right">Generation Income</th>
                <th className="py-3 px-4 border-r border-slate-300 text-right">Rank Milestone Pool</th>
                <th className="py-3 px-4 text-left border-r border-slate-300">Tours & Physical Rewards</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {levelsMilestones.map(m => (
                <tr key={m.level} className="hover:bg-slate-50 border-b border-slate-300 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-700 border-r border-slate-300">L{m.level}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 border-r border-slate-300">{m.rank}</td>
                  <td className="py-3 px-4 text-center border-r border-slate-300">
                    <span className="font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-800 border border-slate-300">
                      {m.team.toLocaleString('en-IN')} associates
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-black text-emerald-700 border-r border-slate-300">{m.generation}</td>
                  <td className="py-3 px-4 text-right font-black text-teal-700 border-r border-slate-300">{m.pool}</td>
                  <td className="py-3 px-4 text-xs font-semibold text-slate-700 border-r border-slate-300">{m.reward}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
