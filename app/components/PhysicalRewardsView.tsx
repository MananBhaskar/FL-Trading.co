'use client';

import React, { useState, useMemo } from 'react';
import {
  Gift,
  Trophy,
  CheckCircle,
  Truck,
  Plus,
  Trash2,
  Edit2,
  Search,
  PackageCheck,
  Clock,
  Sparkles,
  LayoutGrid,
  List
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { FastTrackRewardClaim, PhysicalRewardMilestone } from '../types';
import { TablePagination } from './TablePagination';

interface PhysicalRewardsViewProps {
  onOpenCreateReward?: () => void;
}

export const PhysicalRewardsView: React.FC<PhysicalRewardsViewProps> = ({ onOpenCreateReward }) => {
  const {
    rewards,
    rewardMilestones,
    setCurrentTab,
    updateRewardStatus,
    deleteReward,
    deleteRewardMilestone,
    setSelectedReward,
    setSelectedMilestone
  } = useAdmin();

  // Active Sub-tab: 'rewards' (Reward List) vs 'winners' (Winners List)
  const [activeTab, setActiveTab] = useState<'rewards' | 'winners'>('rewards');
  const [rewardViewMode, setRewardViewMode] = useState<'grid' | 'table'>('grid');

  // Search & Filter
  const [rewardSearch, setRewardSearch] = useState('');
  const [winnerSearch, setWinnerSearch] = useState('');
  const [winnerStatusFilter, setWinnerStatusFilter] = useState('ALL');

  // Modal State for Dispatching Gifts
  const [editingReward, setEditingReward] = useState<FastTrackRewardClaim | null>(null);
  const [courierInput, setCourierInput] = useState('');

  // Pagination
  const [rewardPage, setRewardPage] = useState<number>(1);
  const [rewardPerPage, setRewardPerPage] = useState<number>(8);
  const [winnerPage, setWinnerPage] = useState<number>(1);
  const [winnerPerPage, setWinnerPerPage] = useState<number>(6);

  // Filtered Reward List
  const filteredMilestones = useMemo(() => {
    return rewardMilestones.filter(m => {
      const q = rewardSearch.toLowerCase();
      return (
        m.reward.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.month.toLowerCase().includes(q)
      );
    });
  }, [rewardMilestones, rewardSearch]);

  const paginatedMilestones = useMemo(() => {
    const start = (rewardPage - 1) * rewardPerPage;
    return filteredMilestones.slice(start, start + rewardPerPage);
  }, [filteredMilestones, rewardPage, rewardPerPage]);

  // Filtered Winners List
  const filteredWinners = useMemo(() => {
    return rewards.filter(rew => {
      const matchesSearch =
        rew.associateName.toLowerCase().includes(winnerSearch.toLowerCase()) ||
        rew.associateId.toLowerCase().includes(winnerSearch.toLowerCase()) ||
        rew.id.toLowerCase().includes(winnerSearch.toLowerCase()) ||
        rew.reward.toLowerCase().includes(winnerSearch.toLowerCase());
      const matchesStatus =
        winnerStatusFilter === 'ALL' || rew.status === winnerStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rewards, winnerSearch, winnerStatusFilter]);

  const paginatedWinners = useMemo(() => {
    const start = (winnerPage - 1) * winnerPerPage;
    return filteredWinners.slice(start, start + winnerPerPage);
  }, [filteredWinners, winnerPage, winnerPerPage]);

  // Handlers
  const handleOpenCreate = () => {
    setSelectedReward(null);
    setSelectedMilestone(null);
    if (onOpenCreateReward) {
      onOpenCreateReward();
    } else {
      setCurrentTab('create-reward');
    }
  };

  const handleEditMilestone = (m: PhysicalRewardMilestone) => {
    setSelectedMilestone(m);
    setSelectedReward({
      id: m.id,
      associateId: 'SSH-849204',
      associateName: 'Pooja Sharma',
      milestone: m.month,
      reward: m.reward,
      category: m.category,
      value: m.value,
      status: 'Claimed',
      image: m.image,
      secondaryBonus: m.secondaryBonus,
      teamTarget: m.teamTarget
    });
    if (onOpenCreateReward) {
      onOpenCreateReward();
    } else {
      setCurrentTab('create-reward');
    }
  };

  const handleEditWinner = (rew: FastTrackRewardClaim) => {
    setSelectedReward(rew);
    if (onOpenCreateReward) {
      onOpenCreateReward();
    } else {
      setCurrentTab('create-reward');
    }
  };

  const handleRewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReward) return;
    updateRewardStatus(
      editingReward.id,
      'Dispatched',
      courierInput || 'DTDC Surface Express'
    );
    setEditingReward(null);
  };

  const pendingDispatches = rewards.filter(r => r.status === 'Claimed').length;
  const dispatchedCount = rewards.filter(r => r.status === 'Dispatched').length;
  const deliveredCount = rewards.filter(r => r.status === 'Delivered').length;

  return (
    <div className="space-y-6">
      {/* Quick Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Configured Milestones
            </p>
            <p className="text-2xl font-black text-charcoal-900 mt-1">
              {rewardMilestones.length}
            </p>
            <span className="text-[10px] text-teal-700 font-bold">Month 1 to 8 Catalog</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Gift className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Total Qualified Winners
            </p>
            <p className="text-2xl font-black text-charcoal-900 mt-1">
              {rewards.length}
            </p>
            <span className="text-[10px] text-royal-700 font-bold">Achieved Claims</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-royal-50 text-royal-600 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Delivered Successfully
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {deliveredCount}
            </p>
            <span className="text-[10px] text-emerald-600 font-bold">Fulfilled Gifts</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Pending Dispatches
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">
              {pendingDispatches}
            </p>
            <span className="text-[10px] text-amber-600 font-bold">Action Required</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Container Card */}
      <div className="neu-card p-6 space-y-4">
        {/* Card Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <Gift className="w-5 h-5 text-teal-600" />
              Physical Milestone Rewards & Winners Ledger
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Manage 8-month accelerated physical rewards and associate claim dispatch tracking.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Separate Sub-tabs: Reward List vs Winners List */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
              <button
                onClick={() => { setActiveTab('rewards'); setRewardPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'rewards'
                    ? 'bg-royal-700 text-white shadow-xs'
                    : 'text-charcoal-700 hover:text-charcoal-900'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Reward List ({rewardMilestones.length})</span>
              </button>

              <button
                onClick={() => { setActiveTab('winners'); setWinnerPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'winners'
                    ? 'bg-royal-700 text-white shadow-xs'
                    : 'text-charcoal-700 hover:text-charcoal-900'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Winners List ({rewards.length})</span>
              </button>
            </div>

            {/* Create Reward Button */}
            <button
              onClick={handleOpenCreate}
              className="neu-btn-primary px-4 py-2 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Reward</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: REWARD LIST (Catalogue of Month 1 to Month 8)     */}
        {/* ======================================================== */}
        {activeTab === 'rewards' && (
          <div className="space-y-4 pt-2">
            {/* Top Toolbar for Reward List */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={rewardSearch}
                  onChange={e => { setRewardSearch(e.target.value); setRewardPage(1); }}
                  placeholder="Search reward by title, category, or month..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-teal-600 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <span className="text-[11px] text-slate-500 font-bold">View:</span>
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setRewardViewMode('grid')}
                    className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                      rewardViewMode === 'grid'
                        ? 'bg-white text-teal-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Grid Cards View (Website Style)"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setRewardViewMode('table')}
                    className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                      rewardViewMode === 'table'
                        ? 'bg-white text-teal-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Table Ledger View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Grid View */}
            {rewardViewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {paginatedMilestones.map(m => (
                  <div
                    key={m.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="relative h-40 bg-slate-100 overflow-hidden">
                      <img
                        src={m.image}
                        alt={m.reward}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white font-extrabold text-[10px] tracking-wider uppercase border border-white/20">
                          {m.month}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-black text-[11px] shadow">
                          {m.value}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-2.5 right-2.5">
                        <span className="text-[9px] font-bold text-teal-300 block uppercase tracking-wider">
                          {m.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-white leading-tight line-clamp-1">
                          {m.reward}
                        </h4>
                      </div>
                    </div>

                    <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        {m.secondaryBonus && (
                          <p className="text-[11px] text-[#0d9488] font-bold bg-teal-50/70 p-2 rounded-xl border border-teal-100 line-clamp-2">
                            {m.secondaryBonus}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-slate-500 font-bold text-[11px]">Team Target:</span>
                          <span className="font-extrabold text-slate-800 text-[11px]">
                            {m.teamTarget}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditMilestone(m)}
                          className="neu-btn px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer flex items-center gap-1"
                          title="Edit Reward in Builder"
                        >
                          <Edit2 className="w-3 h-3 text-teal-600" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove reward milestone "${m.reward}"?`)) {
                              deleteRewardMilestone(m.id);
                            }
                          }}
                          className="neu-btn px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 cursor-pointer flex items-center"
                          title="Delete Milestone"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table View */}
            {rewardViewMode === 'table' && (
              <div className="overflow-x-auto rounded-2xl border border-charcoal-300/30">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
                    <tr>
                      <th className="p-3.5 w-12 text-center">#</th>
                      <th className="p-3.5">Milestone Month</th>
                      <th className="p-3.5">Reward Title & Category</th>
                      <th className="p-3.5">Value (₹)</th>
                      <th className="p-3.5">Milestone Bonus / Perk</th>
                      <th className="p-3.5">Team Target</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-300/20 font-medium">
                    {paginatedMilestones.map((m, idx) => (
                      <tr key={m.id} className="hover:bg-white/60 transition-colors">
                        <td className="p-3.5 text-center font-mono text-slate-400">
                          {(rewardPage - 1) * rewardPerPage + idx + 1}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-[#0d9488] border border-teal-200">
                            {m.month}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <p className="font-bold text-slate-900">{m.reward}</p>
                          <p className="text-[10px] text-slate-500">{m.category}</p>
                        </td>
                        <td className="p-3.5 whitespace-nowrap font-black text-emerald-700">
                          {m.value}
                        </td>
                        <td className="p-3.5 text-slate-600 max-w-xs truncate">
                          {m.secondaryBonus || '—'}
                        </td>
                        <td className="p-3.5 whitespace-nowrap text-slate-700 font-bold">
                          {m.teamTarget}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEditMilestone(m)}
                              className="neu-btn px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer flex items-center gap-1"
                              title="Edit Reward"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-teal-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Remove reward milestone "${m.reward}"?`)) {
                                  deleteRewardMilestone(m.id);
                                }
                              }}
                              className="neu-btn px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 cursor-pointer flex items-center"
                              title="Delete Milestone"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination for Reward List */}
            <TablePagination
              currentPage={rewardPage}
              setCurrentPage={setRewardPage}
              itemsPerPage={rewardPerPage}
              setItemsPerPage={setRewardPerPage}
              totalItems={filteredMilestones.length}
              itemLabel="Reward Milestones"
            />
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: WINNERS LIST (Separate Claimants & Dispatch Table) */}
        {/* ======================================================== */}
        {activeTab === 'winners' && (
          <div className="space-y-4 pt-2">
            {/* Top Toolbar for Winners List */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={winnerSearch}
                  onChange={e => { setWinnerSearch(e.target.value); setWinnerPage(1); }}
                  placeholder="Search winner by associate name, ID, or claim ID..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-teal-600 outline-none"
                />
              </div>

              {/* Status Filters */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto flex-wrap">
                {['ALL', 'Claimed', 'Dispatched', 'Delivered'].map(st => (
                  <button
                    key={st}
                    onClick={() => { setWinnerStatusFilter(st); setWinnerPage(1); }}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      winnerStatusFilter === st
                        ? 'bg-royal-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st === 'ALL' ? 'All Winners' : st}
                  </button>
                ))}
              </div>
            </div>

            {/* Winners Table */}
            <div className="overflow-x-auto rounded-2xl border border-charcoal-300/30">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
                  <tr>
                    <th className="p-4">Claim ID</th>
                    <th className="p-4">Winner Associate</th>
                    <th className="p-4">Milestone Won</th>
                    <th className="p-4">Reward Item</th>
                    <th className="p-4">Category / Value</th>
                    <th className="p-4 text-center">Dispatch Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                  {paginatedWinners.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-charcoal-400">
                        <Trophy className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                        <p className="font-semibold text-charcoal-600">No winners found</p>
                        <p className="text-[11px] text-charcoal-400 mt-0.5">
                          Associates achieving milestone requirements will appear in this ledger.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedWinners.map(rew => (
                      <tr key={rew.id} className="hover:bg-white/60 transition-colors">
                        <td className="p-4 font-mono font-bold text-charcoal-700 text-xs">
                          {rew.id}
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-bold text-[11px] shadow-xs shrink-0">
                              {rew.associateName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-charcoal-900">{rew.associateName}</p>
                              <p className="font-mono text-[10px] text-royal-700">{rew.associateId}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 whitespace-nowrap">
                          <span className="text-[10px] font-bold text-charcoal-700 bg-charcoal-100 px-2.5 py-0.5 rounded-full border border-charcoal-200/50">
                            {rew.milestone}
                          </span>
                        </td>

                        <td className="p-4 font-bold text-charcoal-900">
                          {rew.reward}
                        </td>

                        <td className="p-4 whitespace-nowrap">
                          <p className="text-xs text-charcoal-600">{rew.category}</p>
                          <p className="text-xs font-black text-emerald-700">{rew.value}</p>
                        </td>

                        <td className="p-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                              rew.status === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : rew.status === 'Dispatched'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : 'bg-amber-100 text-amber-800 border-amber-200'
                            }`}
                          >
                            {rew.status}
                          </span>
                          {rew.courierDetails && (
                            <p className="text-[10px] text-charcoal-500 mt-0.5">{rew.courierDetails}</p>
                          )}
                        </td>

                        <td className="p-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEditWinner(rew)}
                              className="neu-btn px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer flex items-center gap-1"
                              title="Edit Winner Claim"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-teal-600" />
                              <span>Edit</span>
                            </button>

                            {rew.status === 'Claimed' && (
                              <button
                                onClick={() => {
                                  setEditingReward(rew);
                                  setCourierInput('Delhivery Safe Express (DEL9021920IN)');
                                }}
                                className="neu-btn px-2.5 py-1 text-xs font-bold text-amber-700 hover:text-amber-900 rounded-xl cursor-pointer"
                              >
                                Dispatch Gift
                              </button>
                            )}

                            {rew.status === 'Dispatched' && (
                              <button
                                onClick={() => updateRewardStatus(rew.id, 'Delivered')}
                                className="neu-btn px-2.5 py-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 rounded-xl cursor-pointer"
                              >
                                Mark Delivered
                              </button>
                            )}

                            {rew.status === 'Delivered' && (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> Completed
                              </span>
                            )}

                            <button
                              onClick={() => {
                                if (confirm(`Remove winner record for ${rew.associateName}?`)) {
                                  deleteReward(rew.id);
                                }
                              }}
                              className="neu-btn px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 cursor-pointer flex items-center"
                              title="Delete Winner Claim"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Pagination for Winners List */}
              <TablePagination
                currentPage={winnerPage}
                setCurrentPage={setWinnerPage}
                itemsPerPage={winnerPerPage}
                setItemsPerPage={setWinnerPerPage}
                totalItems={filteredWinners.length}
                itemLabel="Winners"
              />
            </div>
          </div>
        )}
      </div>

      {/* Reward Dispatch Modal */}
      {editingReward && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-amber-500" />
              Dispatch Reward #{editingReward.id}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Reward: <strong>{editingReward.reward}</strong> for{' '}
              <strong>{editingReward.associateName}</strong>
            </p>

            <form onSubmit={handleRewardSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Courier Name & Tracking AWB:
                </label>
                <input
                  type="text"
                  value={courierInput}
                  onChange={e => setCourierInput(e.target.value)}
                  placeholder="e.g. DTDC Express (DTDC892019IN)"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingReward(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-md cursor-pointer"
                >
                  Mark Dispatched
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
