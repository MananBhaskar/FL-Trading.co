'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Palmtree,
  Gift,
  CheckCircle,
  Plane,
  Truck,
  Plus,
  Trash2,
  Edit2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourQualification, FastTrackRewardClaim } from '../types';
import { TablePagination } from './TablePagination';
import { TourClaimsSection } from './TourClaimsSection';

interface ToursAndRewardsViewProps {
  onOpenCreateTour?: () => void;
  onOpenCreateReward?: () => void;
  initialTab?: 'tours' | 'rewards';
  onTabChange?: (tab: 'tours' | 'rewards') => void;
}

export const ToursAndRewardsView: React.FC<ToursAndRewardsViewProps> = ({
  onOpenCreateTour,
  onOpenCreateReward,
  initialTab,
  onTabChange
}) => {
  const {
    tours,
    tourClaims,
    rewards,
    setCurrentTab,
    deleteTour,
    updateTourStatus,
    updateRewardStatus,
    approveRewardClaim,
    refreshRewards,
    refreshTourClaims,
    deleteReward,
    setSelectedTour,
    setSelectedReward,
    toursSubTab,
    setToursSubTab
  } = useAdmin();

  const [approvingClaimId, setApprovingClaimId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'tours' | 'tour-claims' | 'rewards'>(initialTab || toursSubTab || 'tours');
  const [editingTour, setEditingTour] = useState<TourQualification | null>(null);
  const [voucherInput, setVoucherInput] = useState('');
  const [editingReward, setEditingReward] = useState<FastTrackRewardClaim | null>(null);
  const [courierInput, setCourierInput] = useState('');

  const [tourPage, setTourPage] = useState<number>(1);
  const [tourPerPage, setTourPerPage] = useState<number>(10);

  const [rewardPage, setRewardPage] = useState<number>(1);
  const [rewardPerPage, setRewardPerPage] = useState<number>(10);

  useEffect(() => {
    if (initialTab && initialTab !== activeTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (toursSubTab && toursSubTab !== activeTab) {
      setActiveTab(toursSubTab);
    }
  }, [toursSubTab]);

  const handleTabSwitch = (tab: 'tours' | 'rewards') => {
    setActiveTab(tab);
    setToursSubTab(tab);
    if (onTabChange) onTabChange(tab);
    if (tab === 'tours') setTourPage(1);
    else setRewardPage(1);
  };

  const paginatedTours = useMemo(() => {
    const start = (tourPage - 1) * tourPerPage;
    return tours.slice(start, start + tourPerPage);
  }, [tours, tourPage, tourPerPage]);

  const paginatedRewards = useMemo(() => {
    const start = (rewardPage - 1) * rewardPerPage;
    return rewards.slice(start, start + rewardPerPage);
  }, [rewards, rewardPage, rewardPerPage]);

  const handleOpenCreateTour = () => {
    setSelectedTour(null);
    if (onOpenCreateTour) {
      onOpenCreateTour();
    } else {
      setCurrentTab('create-tour');
    }
  };

  const handleOpenCreateReward = () => {
    setSelectedReward(null);
    if (onOpenCreateReward) {
      onOpenCreateReward();
    } else {
      setCurrentTab('create-reward');
    }
  };

  const handleTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTour) return;
    updateTourStatus(editingTour.id, 'Confirmed', voucherInput || `SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`);
    setEditingTour(null);
  };

  const handleRewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReward) return;
    updateRewardStatus(editingReward.id, 'Dispatched', courierInput || 'DTDC Surface Express');
    setEditingReward(null);
  };

  const handleApproveClaim = async (rew: FastTrackRewardClaim) => {
    if (approvingClaimId) return;
    setApprovingClaimId(rew.id);
    try {
      await approveRewardClaim(rew.id);
    } finally {
      setApprovingClaimId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tours & Rewards Table Card (Unified iCampus Neu Syntax) */}
      <div className="neu-card p-6 space-y-4">
        {/* Card Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight">
              Lifetime Luxury Tours & Fast-Track Milestone Rewards
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Zero time pressure lifetime validity on all national & international leadership tours and gifts.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleTabSwitch('tours')}
                className={`neu-btn px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'tours'
                  ? 'bg-royal-700 text-white shadow-xs'
                  : 'text-charcoal-700'
                  }`}
              >
                <Plane className="w-3.5 h-3.5" />
                <span>Leadership Tours ({tours.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('tour-claims')}
                className={`neu-btn px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'tour-claims'
                  ? 'bg-royal-700 text-white shadow-xs'
                  : 'text-charcoal-700'
                  }`}
              >
                <Plane className="w-3.5 h-3.5" />
                <span>Tour Claim Requests ({tourClaims.length})</span>
              </button>

              <button
                onClick={() => handleTabSwitch('rewards')}
                className={`neu-btn px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'rewards'
                  ? 'bg-royal-700 text-white shadow-xs'
                  : 'text-charcoal-700'
                  }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Physical Rewards ({rewards.length})</span>
              </button>
            </div>

            {activeTab === 'tours' ? (
              <button
                onClick={handleOpenCreateTour}
                className="neu-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Tour</span>
              </button>
            ) : (
              <button
                onClick={handleOpenCreateReward}
                className="neu-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Reward</span>
              </button>
            )}
          </div>
        </div>

        {/* Tours Tab Content */}
        {activeTab === 'tours' && (
          <div className="rounded-[10px] border border-charcoal-300/30 overflow-hidden bg-white shadow-xs">
            <div className="table-responsive-clean">
              <table className="w-full text-left border-collapse">
              <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
                <tr>
                  <th className="py-2.5 px-2 w-12 text-center whitespace-nowrap">SR. NO</th>
                  <th className="py-2.5 px-2.5 w-[22%]">Qualified Leader</th>
                  <th className="py-2.5 px-2 w-[12%]">Perk / Rank</th>
                  <th className="py-2.5 px-2.5 w-[24%]">Destination & Stay</th>
                  <th className="py-2.5 px-2 w-[14%]">Qualification Date</th>
                  <th className="py-2.5 px-2 text-center w-[16%]">Voucher / Status</th>
                  <th className="py-2.5 px-2 text-right w-[12%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                {paginatedTours.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-charcoal-400">
                      <Palmtree className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                      <p className="font-semibold text-charcoal-600">No tour qualifications issued yet</p>
                      <p className="text-[11px] text-charcoal-400 mt-0.5">Click &ldquo;Create Tour&rdquo; to open the tour creation page</p>
                    </td>
                  </tr>
                ) : (
                  paginatedTours.map((tour, idx) => (
                    <tr key={tour.id} className="hover:bg-white/60 transition-colors">
                      <td className="p-4 text-center font-mono text-charcoal-500 text-xs">
                        {(tourPage - 1) * tourPerPage + idx + 1}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                            {(tour.associateName || 'A').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-charcoal-900">{tour.associateName || 'Associate'}</p>
                            <span className="font-mono text-[10px] text-royal-700 font-semibold">{tour.associateId || 'SSH-LEAD'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border bg-amber-100 text-amber-900 border-amber-200">
                          {tour.rank} Leadership Perk
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-charcoal-900 flex items-center gap-1.5">
                          <Palmtree className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span>{tour.destination}</span>
                        </p>
                        <p className="text-[11px] text-charcoal-500 mt-0.5">{tour.duration} • Lifetime Validity</p>
                        {tour.notes && (
                          <p className="text-[10px] text-charcoal-400 italic mt-0.5 truncate max-w-sm">&ldquo;{tour.notes}&rdquo;</p>
                        )}
                      </td>
                      <td className="p-4 text-charcoal-700 font-medium whitespace-nowrap">
                        {tour.qualifiedDate}
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${tour.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : tour.status === 'Qualified'
                              ? 'bg-blue-100 text-blue-800 border-blue-200'
                              : 'bg-charcoal-100 text-charcoal-700 border-charcoal-200'
                            }`}
                        >
                          {tour.status}
                        </span>
                        {tour.travelVoucherNo && (
                          <p className="font-mono text-[10px] text-royal-700 font-bold mt-0.5">{tour.travelVoucherNo}</p>
                        )}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedTour(tour);
                              if (onOpenCreateTour) onOpenCreateTour();
                              else setCurrentTab('create-tour');
                            }}
                            className="neu-btn px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer flex items-center gap-1"
                            title="Edit Tour Package in Builder"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-teal-600" />
                            <span>Edit</span>
                          </button>

                          {tour.status === 'Qualified' ? (
                            <button
                              onClick={() => {
                                setEditingTour(tour);
                                setVoucherInput(`SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`);
                              }}
                              className="neu-btn px-2.5 py-1 rounded-xl text-[11px] font-bold text-royal-700 hover:text-royal-900 cursor-pointer flex items-center gap-1"
                            >
                              <Plane className="w-3.5 h-3.5 text-royal-600" />
                              <span>Issue Voucher</span>
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> Issued
                            </span>
                          )}
                          <button
                            onClick={() => {
                              if (confirm(`Remove tour qualification for ${tour.associateName}?`)) {
                                deleteTour(tour.id);
                              }
                            }}
                            className="neu-btn px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 cursor-pointer flex items-center"
                            title="Delete Tour"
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

          {/* Table Pagination */}
          <TablePagination
            currentPage={tourPage}
            setCurrentPage={setTourPage}
            itemsPerPage={tourPerPage}
            setItemsPerPage={setTourPerPage}
            totalItems={tours.length}
            itemLabel="Tour Qualifications"
          />
        </div>
        )}

        {/* Tour Claim Requests Tab Content */}
        {activeTab === 'tour-claims' && <TourClaimsSection />}

        {/* Rewards Tab Content */}
        {activeTab === 'rewards' && (
          <div className="rounded-[10px] border border-charcoal-300/30 overflow-hidden bg-white shadow-xs">
            <div className="table-responsive-clean">
              <table className="w-full text-left border-collapse">
              <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
                <tr>
                  <th className="py-2.5 px-2 w-12 text-center whitespace-nowrap">SR. NO</th>
                  <th className="py-2.5 px-2 w-[12%]">Claim ID</th>
                  <th className="py-2.5 px-2.5 w-[22%]">Associate</th>
                  <th className="py-2.5 px-2 w-[14%]">Milestone</th>
                  <th className="py-2.5 px-2.5 w-[22%]">Reward Item</th>
                  <th className="py-2.5 px-2 w-[12%]">Category</th>
                  <th className="py-2.5 px-2 text-center w-[10%]">Status</th>
                  <th className="py-2.5 px-2 text-right w-[8%]">Dispatch Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                {paginatedRewards.map((rew, idx) => (
                  <tr key={rew.id} className="hover:bg-white/60 transition-colors">
                    <td className="p-4 text-center font-mono text-charcoal-500 text-xs">
                      {(rewardPage - 1) * rewardPerPage + idx + 1}
                    </td>
                    <td className="p-4 font-mono font-bold text-charcoal-700 text-xs">
                      {rew.claimId || rew.id}
                    </td>

                    <td className="p-4">
                      <p className="font-bold text-charcoal-900">{rew.associateName}</p>
                      <p className="font-mono text-[11px] text-royal-700">{rew.associateId}</p>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="text-[10px] font-bold text-charcoal-700 bg-charcoal-100 px-2.5 py-0.5 rounded-full border border-charcoal-200/50">
                        {rew.milestone}
                      </span>
                    </td>

                    <td className="p-4 font-bold text-charcoal-900">
                      <p>{rew.reward}</p>
                      {rew.notes && (
                        <p className="text-[10px] font-normal text-charcoal-500 mt-0.5">{rew.notes}</p>
                      )}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <p className="text-xs font-semibold text-charcoal-700">{rew.category}</p>
                    </td>

                    <td className="p-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${rew.status === 'Delivered' || rew.status === 'Approved'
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
                          onClick={() => {
                            setSelectedReward(rew);
                            if (onOpenCreateReward) onOpenCreateReward();
                            else setCurrentTab('create-reward');
                          }}
                          className="neu-btn px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer flex items-center gap-1"
                          title="Edit Physical Reward in Builder"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-teal-600" />
                          <span>Edit</span>
                        </button>

                        {rew.status === 'Claimed' && (
                          <>
                            <button
                              type="button"
                              disabled={approvingClaimId === rew.id}
                              onClick={() => handleApproveClaim(rew)}
                              className="neu-btn px-2.5 py-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {approvingClaimId === rew.id ? 'Approving...' : 'Approve / Mark Given'}
                            </button>
                            <button
                              onClick={() => {
                                setEditingReward(rew);
                                setCourierInput('Delhivery Safe Express (DEL9021920IN)');
                              }}
                              className="neu-btn px-2.5 py-1 text-xs font-bold text-amber-700 hover:text-amber-900 rounded-xl cursor-pointer"
                            >
                              Dispatch
                            </button>
                          </>
                        )}

                        {(rew.status === 'Dispatched' || rew.status === 'Approved') && (
                          <button
                            onClick={() => updateRewardStatus(rew.id, 'Delivered')}
                            className="neu-btn px-2.5 py-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 rounded-xl cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                        )}

                        {rew.status === 'Delivered' && (
                          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Delivered
                          </span>
                        )}

                        <button
                          onClick={() => {
                            if (confirm(`Remove physical reward "${rew.reward}"?`)) {
                              deleteReward(rew.id);
                            }
                          }}
                          className="neu-btn px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 cursor-pointer flex items-center"
                          title="Delete Reward"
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

          {/* Table Pagination */}
          <TablePagination
            currentPage={rewardPage}
            setCurrentPage={setRewardPage}
            itemsPerPage={rewardPerPage}
            setItemsPerPage={setRewardPerPage}
            totalItems={rewards.length}
            itemLabel="Rewards"
          />
        </div>
        )}
      </div>

      {/* Tour Voucher Modal */}
      {editingTour && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plane className="w-5 h-5 text-[#0d9488]" />
              Issue Luxury Tour Voucher
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Destination: <strong>{editingTour.destination}</strong> for <strong>{editingTour.associateName}</strong>
            </p>

            <form onSubmit={handleTourSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Voucher Number / Booking PNR:
                </label>
                <input
                  type="text"
                  value={voucherInput}
                  onChange={e => setVoucherInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingTour(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md cursor-pointer"
                >
                  Confirm & Send Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reward Dispatch Modal */}
      {editingReward && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-amber-500" />
              Dispatch Reward #{editingReward.id}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Reward: <strong>{editingReward.reward}</strong> for <strong>{editingReward.associateName}</strong>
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
