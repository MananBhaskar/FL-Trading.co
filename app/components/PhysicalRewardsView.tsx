'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
  AlertTriangle,
  X
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { FastTrackRewardClaim, PhysicalRewardMilestone } from '../types';
import { isTourRewardClaim } from '../services/rewardService';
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
    approveRewardClaim,
    deleteReward,
    deleteRewardMilestone,
    setSelectedReward,
    setSelectedMilestone,
    refreshRewards,
    isRewardsLoading,
    tr
  } = useAdmin();

  const [approvingClaimId, setApprovingClaimId] = useState<string | null>(null);

  useEffect(() => {
    refreshRewards();
  }, []);

  // Active Sub-tab: 'rewards' (Reward List) vs 'winners' (Winners List)
  const [activeTab, setActiveTab] = useState<'rewards' | 'winners'>('rewards');

  // Search & Filter
  const [rewardSearch, setRewardSearch] = useState('');
  const [winnerSearch, setWinnerSearch] = useState('');
  const [winnerStatusFilter, setWinnerStatusFilter] = useState('ALL');

  // Modal State for Dispatching Gifts
  const [editingReward, setEditingReward] = useState<FastTrackRewardClaim | null>(null);
  const [courierInput, setCourierInput] = useState('');

  // Modal State for Approving Reward Claims
  const [approvingReward, setApprovingReward] = useState<FastTrackRewardClaim | null>(null);
  const [approveCourierInput, setApproveCourierInput] = useState('');
  const [approveNotesInput, setApproveNotesInput] = useState('');

  // Delete Confirmation Cards
  const [milestoneToDelete, setMilestoneToDelete] = useState<PhysicalRewardMilestone | null>(null);
  const [winnerToDelete, setWinnerToDelete] = useState<FastTrackRewardClaim | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMilestoneToDelete(null);
        setWinnerToDelete(null);
        setApprovingReward(null);
      }
    };
    if (milestoneToDelete || winnerToDelete || approvingReward) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [milestoneToDelete, winnerToDelete, approvingReward]);

  // Pagination
  const [rewardPage, setRewardPage] = useState<number>(1);
  const [rewardPerPage, setRewardPerPage] = useState<number>(10);
  const [winnerPage, setWinnerPage] = useState<number>(1);
  const [winnerPerPage, setWinnerPerPage] = useState<number>(10);

  // Filtered Reward List
  const filteredMilestones = useMemo(() => {
    return (rewardMilestones || []).filter(m => {
      if (!m) return false;
      const q = (rewardSearch || '').toLowerCase().trim();
      const rew = (m.reward || '').toLowerCase();
      const cat = (m.category || '').toLowerCase();
      const mon = (m.month || '').toLowerCase();
      return !q || rew.includes(q) || cat.includes(q) || mon.includes(q);
    });
  }, [rewardMilestones, rewardSearch]);

  const paginatedMilestones = useMemo(() => {
    const start = (rewardPage - 1) * rewardPerPage;
    return filteredMilestones.slice(start, start + rewardPerPage);
  }, [filteredMilestones, rewardPage, rewardPerPage]);

  // Filtered Winners List (strictly exclude tour claims)
  const filteredWinners = useMemo(() => {
    return (rewards || []).filter(rew => {
      if (!rew || isTourRewardClaim(rew)) return false;
      const q = (winnerSearch || '').toLowerCase().trim();
      const aName = (rew.associateName || '').toLowerCase();
      const aId = (rew.associateId || '').toLowerCase();
      const rId = (rew.id || '').toLowerCase();
      const rReward = (rew.reward || '').toLowerCase();
      const matchesSearch = !q || aName.includes(q) || aId.includes(q) || rId.includes(q) || rReward.includes(q);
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

  const openApproveModal = (rew: FastTrackRewardClaim) => {
    setApprovingReward(rew);
    setApproveCourierInput(rew.courierDetails || '');
    setApproveNotesInput(rew.notes || '');
  };

  const handleApproveClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingReward || approvingClaimId) return;
    setApprovingClaimId(approvingReward.id);
    try {
      const ok = await approveRewardClaim(approvingReward.id, {
        status: 'APPROVED',
        ...(approveCourierInput.trim() ? { courierDetails: approveCourierInput.trim() } : {}),
        ...(approveNotesInput.trim() ? { notes: approveNotesInput.trim() } : {}),
      });
      if (ok) {
        setApprovingReward(null);
      }
    } finally {
      setApprovingClaimId(null);
    }
  };

  const pendingDispatches = rewards.filter(r => r.status === 'Claimed').length;
  const deliveredCount = rewards.filter(r => r.status === 'Delivered' || r.status === 'Approved').length;

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Quick Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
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

        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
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

        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              {tr('Delivered Successfully')}
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {deliveredCount}
            </p>
            <span className="text-[10px] text-emerald-600 font-bold">{tr('Fulfilled Gifts')}</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              {tr('Pending Dispatches')}
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">
              {pendingDispatches}
            </p>
            <span className="text-[10px] text-amber-600 font-bold">{tr('Action Required')}</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Container Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        {/* Card Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <Gift className="w-5 h-5 text-teal-600 shrink-0" />
              <span>{tr('Physical Milestone Rewards & Winners Ledger')}</span>
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {tr('Manage 8-month accelerated physical rewards and associate claim dispatch tracking.')}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
            {/* Separate Sub-tabs: Reward List vs Winners List */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/90 overflow-x-auto max-w-full no-scrollbar">
              <button
                type="button"
                onClick={() => { setActiveTab('rewards'); setRewardPage(1); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'rewards'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Gift className="w-3.5 h-3.5 shrink-0" />
                <span>{tr('Reward List')} ({rewardMilestones.length})</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('winners'); setWinnerPage(1); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'winners'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>{tr('Winners List')} ({rewards.length})</span>
              </button>
            </div>

            {/* Create Reward Button */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="neu-btn-primary px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap w-full sm:w-auto"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{tr('Create Reward')}</span>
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
                  placeholder={tr('Search reward by title, category, or month...')}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
                />
              </div>

            </div>

            {/* Table View */}
            <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
              <div className="table-responsive-clean w-full min-w-0">
                <table className="admin-table w-full min-w-[750px]">
                  <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-8 text-center whitespace-nowrap">#</th>
                      <th className="w-[14%] text-center whitespace-nowrap">{tr('Milestone')}</th>
                      <th className="w-[38%] text-center whitespace-nowrap">{tr('Reward Title & Category')}</th>
                      <th className="w-[34%] text-center whitespace-nowrap">{tr('Bonus / Perk')}</th>
                      <th className="text-center w-[14%] whitespace-nowrap">{tr('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                    {paginatedMilestones.map((m, idx) => (
                      <tr key={m.id} className="hover:bg-white/60 transition-colors">
                        <td className="py-2.5 px-2 text-center font-mono text-slate-400 text-[11px]">
                          {(rewardPage - 1) * rewardPerPage + idx + 1}
                        </td>
                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-[#0d9488] border border-teal-200">
                            {m.month}
                          </span>
                        </td>
                        <td className="py-2.5 px-2.5 text-center">
                          <p className="font-bold text-slate-900 text-xs">{m.reward}</p>
                          <p className="text-[10px] text-slate-500">{m.category}</p>
                        </td>
                        <td className="py-2.5 px-2 text-center text-slate-600 max-w-xs truncate text-[11px]">
                          {m.secondaryBonus || '—'}
                        </td>
                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleEditMilestone(m)}
                              className="px-2 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              title="Edit Reward"
                            >
                              <Edit2 className="w-3 h-3 text-teal-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setMilestoneToDelete(m)}
                              className="px-1.5 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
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
                  className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
                />
                {winnerSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setWinnerSearch('');
                      setWinnerPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Single Master Unified Filter */}
              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                <select
                  value={winnerStatusFilter}
                  onChange={e => { setWinnerStatusFilter(e.target.value); setWinnerPage(1); }}
                  className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] outline-none font-bold text-slate-700 cursor-pointer shadow-xs w-full sm:w-auto min-w-0 sm:min-w-[190px]"
                  title="All-in-One Filter"
                >
                  <option value="ALL">All Winners ({rewards.length})</option>
                  <optgroup label="── Dispatch Status ──">
                    <option value="Claimed">Claimed (Pending Approval)</option>
                    <option value="Approved">Approved</option>
                    <option value="Dispatched">Dispatched in Transit</option>
                    <option value="Delivered">Delivered / Given</option>
                  </optgroup>
                </select>

                {(winnerStatusFilter !== 'ALL' || winnerSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setWinnerStatusFilter('ALL');
                      setWinnerSearch('');
                      setWinnerPage(1);
                    }}
                    className="text-[11px] font-bold text-[#0d9488] hover:text-[#04433d] underline cursor-pointer whitespace-nowrap"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </div>

            {/* Winners Table */}
            <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
              <div className="table-responsive-clean w-full min-w-0">
                <table className="admin-table w-full min-w-[750px]">
                  <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-[12%] text-center whitespace-nowrap">Claim ID</th>
                      <th className="w-[22%] text-left whitespace-nowrap">Winner Associate</th>
                      <th className="w-[14%] text-center whitespace-nowrap">Milestone Won</th>
                      <th className="w-[22%] text-center whitespace-nowrap">Reward Item</th>
                      <th className="w-[12%] text-center whitespace-nowrap">Category</th>
                      <th className="text-center w-[10%] whitespace-nowrap">Dispatch Status</th>
                      <th className="text-center w-[8%] whitespace-nowrap">Actions</th>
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
                        <td className="py-2.5 px-2 text-center font-mono font-bold text-charcoal-700 text-xs">
                          {rew.claimId || rew.id}
                        </td>

                        <td className="py-2.5 px-2.5 text-left">
                          <div className="flex items-center justify-start gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-bold text-[11px] shadow-xs shrink-0">
                              {(rew.associateName || 'A').charAt(0).toUpperCase()}
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-charcoal-900 text-xs">{rew.associateName || 'Associate'}</p>
                              <p className="font-mono text-[9px] text-royal-700">{rew.associateId || 'SSH-LEAD'}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <span className="text-[10px] font-bold text-charcoal-700 bg-charcoal-100 px-2 py-0.5 rounded-full border border-charcoal-200/50">
                            {rew.milestone}
                          </span>
                        </td>

                        <td className="py-2.5 px-2 text-center font-bold text-charcoal-900 text-xs">
                          <p>{rew.reward}</p>
                          {rew.notes && (
                            <p className="text-[10px] font-normal text-charcoal-500 mt-0.5 max-w-[200px] mx-auto truncate" title={rew.notes}>
                              {rew.notes}
                            </p>
                          )}
                        </td>

                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <p className="text-[11px] font-semibold text-charcoal-700">{rew.category}</p>
                        </td>

                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                              rew.status === 'Delivered' || rew.status === 'Approved'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : rew.status === 'Dispatched'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : 'bg-amber-100 text-amber-800 border-amber-200'
                            }`}
                          >
                            {rew.status}
                          </span>
                          {rew.courierDetails && (
                            <p className="text-[9px] text-charcoal-500 mt-0.5">{rew.courierDetails}</p>
                          )}
                        </td>

                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            {rew.status === 'Claimed' && (
                              <>
                                <button
                                  type="button"
                                  disabled={approvingClaimId === rew.id}
                                  onClick={() => openApproveModal(rew)}
                                  className="px-2 py-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 border border-emerald-200/80 rounded-xl cursor-pointer shadow-2xs transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                  title="Approve and mark reward as given"
                                >
                                  {approvingClaimId === rew.id ? 'Approving...' : 'Approve / Mark Given'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingReward(rew);
                                    setCourierInput('Delhivery Safe Express (DEL9021920IN)');
                                  }}
                                  className="px-2 py-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 bg-amber-50 border border-amber-200/80 rounded-xl cursor-pointer shadow-2xs transition-all"
                                >
                                  Dispatch
                                </button>
                              </>
                            )}

                            {(rew.status === 'Dispatched' || rew.status === 'Approved') && (
                              <button
                                type="button"
                                onClick={() => updateRewardStatus(rew.id, 'Delivered')}
                                className="px-2 py-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 border border-emerald-200/80 rounded-xl cursor-pointer shadow-2xs transition-all"
                              >
                                Delivered
                              </button>
                            )}

                            {rew.status === 'Delivered' && (
                              <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> Given
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => setWinnerToDelete(rew)}
                              className="px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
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
            </div>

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

      {/* Approve Reward Claim Modal */}
      {approvingReward && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setApprovingReward(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span>Approve Reward Claim</span>
              </h3>
              <button
                type="button"
                onClick={() => setApprovingReward(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Associate: <strong>{approvingReward.associateName}</strong> ({approvingReward.associateId}) •{' '}
              <strong>{approvingReward.reward}</strong>
            </p>

            <form onSubmit={handleApproveClaim} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Courier / Reference Details (Optional)
                </label>
                <input
                  type="text"
                  value={approveCourierInput}
                  onChange={(e) => setApproveCourierInput(e.target.value)}
                  placeholder="e.g. Handed over at summit / DTDC892019IN"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition-all shadow-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Approval Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={approveNotesInput}
                  onChange={(e) => setApproveNotesInput(e.target.value)}
                  placeholder="e.g. Verified milestone achievement and approved for fulfillment..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition-all shadow-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setApprovingReward(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={approvingClaimId === approvingReward.id}
                  className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-60"
                >
                  {approvingClaimId === approvingReward.id ? 'Approving...' : 'Approve & Mark Given'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reward Dispatch Modal */}
      {editingReward && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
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
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingReward(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-md cursor-pointer transition-all"
                >
                  Mark Dispatched
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Reward Milestone Confirmation Card Modal */}
      {milestoneToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMilestoneToDelete(null);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Close */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base">Delete Reward Milestone</h3>
              </div>
              <button
                type="button"
                onClick={() => setMilestoneToDelete(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="mt-4 text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
                <Trash2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-black text-slate-900">Are you sure you want to delete this reward?</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Reward milestone <strong className="text-slate-900">&ldquo;{milestoneToDelete.reward}&rdquo;</strong> will be permanently removed. This action cannot be undone.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setMilestoneToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteRewardMilestone(milestoneToDelete.id);
                    setMilestoneToDelete(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700 shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirm Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Winner Record Confirmation Card Modal */}
      {winnerToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWinnerToDelete(null);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Close */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base">Delete Winner Record</h3>
              </div>
              <button
                type="button"
                onClick={() => setWinnerToDelete(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="mt-4 text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
                <Trash2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-black text-slate-900">Are you sure you want to remove this record?</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Winner claim for <strong className="text-slate-900">{winnerToDelete.associateName}</strong> will be removed. This action cannot be undone.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setWinnerToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteReward(winnerToDelete.id);
                    setWinnerToDelete(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700 shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirm Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
