'use client';

import React, { useState } from 'react';
import {
  Award,
  Palmtree,
  Gift,
  CheckCircle,
  Plane,
  Truck,
  Plus,
  Trash2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourQualification, FastTrackRewardClaim } from '../types';

interface ToursAndRewardsViewProps {
  onOpenCreateTour?: () => void;
}

export const ToursAndRewardsView: React.FC<ToursAndRewardsViewProps> = ({ onOpenCreateTour }) => {
  const {
    tours,
    rewards,
    setCurrentTab,
    deleteTour,
    updateTourStatus,
    updateRewardStatus
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<'tours' | 'rewards'>('tours');
  const [editingTour, setEditingTour] = useState<TourQualification | null>(null);
  const [voucherInput, setVoucherInput] = useState('');
  const [editingReward, setEditingReward] = useState<FastTrackRewardClaim | null>(null);
  const [courierInput, setCourierInput] = useState('');

  const handleOpenCreate = () => {
    if (onOpenCreateTour) {
      onOpenCreateTour();
    } else {
      setCurrentTab('create-tour');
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

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Lifetime Luxury Tours & Fast-Track Milestone Rewards
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Zero time pressure lifetime validity on all national & international leadership tours and gifts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setActiveTab('tours')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${activeTab === 'tours'
              ? 'bg-[#0d9488] text-white border-teal-700 shadow-xs'
              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
          >
            <Plane className="w-3.5 h-3.5" />
            <span>National & Global Tours ({tours.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${activeTab === 'rewards'
              ? 'bg-[#0d9488] text-white border-teal-700 shadow-xs'
              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Physical Rewards ({rewards.length})</span>
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-teal-700/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Tour</span>
          </button>
        </div>
      </div>

      {/* Tours Tab Content (Rendered as Table in place of cards) */}
      {activeTab === 'tours' && (
        <div className="space-y-4">
          {/* Action & Stats Strip */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-700">
                Active Tours: <strong className="text-teal-700">{tours.length}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500">
                Confirmed: <strong className="text-emerald-700">{tours.filter(t => t.status === 'Confirmed').length}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500">
                Pending Voucher: <strong className="text-blue-700">{tours.filter(t => t.status === 'Qualified').length}</strong>
              </span>
            </div>
          </div>

          {/* Tours Table (Unified reference style) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#E4ECF4] border-b border-slate-200">
                  <tr className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                    <th className="py-3.5 px-4 w-14 text-center">#</th>
                    <th className="py-3.5 px-4">Qualified Leader</th>
                    <th className="py-3.5 px-4">Perk / Rank</th>
                    <th className="py-3.5 px-4 min-w-[260px]">Destination & Stay</th>
                    <th className="py-3.5 px-4">Qualification Date</th>
                    <th className="py-3.5 px-4 text-center">Voucher / Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 text-xs font-medium">
                  {tours.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <Palmtree className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <p className="font-semibold text-slate-600">No tour qualifications issued yet</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Click &ldquo;Create Tour&rdquo; to open the tour creation page</p>
                      </td>
                    </tr>
                  ) : (
                    tours.map(tour => (
                      <tr key={tour.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 text-center font-mono text-slate-500">
                          {tour.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0d9488] to-[#14b8a6] text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                              {tour.associateName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{tour.associateName}</p>
                              <span className="font-mono text-[10px] text-teal-700 font-semibold">{tour.associateId}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border bg-amber-100 text-amber-900 border-amber-200 shadow-2xs">
                            {tour.rank} Leadership Perk
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900 flex items-center gap-1.5">
                            <Palmtree className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                            <span>{tour.destination}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{tour.duration} • Lifetime Validity</p>
                          {tour.notes && (
                            <p className="text-[10px] text-slate-400 italic mt-0.5 truncate max-w-sm">&ldquo;{tour.notes}&rdquo;</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 font-medium whitespace-nowrap">
                          {tour.qualifiedDate}
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${tour.status === 'Confirmed'
                              ? 'bg-emerald-100/80 text-emerald-800 border-emerald-200'
                              : tour.status === 'Qualified'
                                ? 'bg-blue-100/80 text-blue-800 border-blue-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                          >
                            {tour.status}
                          </span>
                          {tour.travelVoucherNo && (
                            <p className="font-mono text-[10px] text-teal-700 font-bold mt-0.5">{tour.travelVoucherNo}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {tour.status === 'Qualified' ? (
                              <button
                                onClick={() => {
                                  setEditingTour(tour);
                                  setVoucherInput(`SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`);
                                }}
                                className="inline-flex items-center gap-1 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 shadow-2xs transition-colors cursor-pointer"
                              >
                                <Plane className="w-3.5 h-3.5 text-teal-600" />
                                <span>Issue Voucher</span>
                              </button>
                            ) : (
                              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> Issued
                              </span>
                            )}
                            <button
                              onClick={() => {
                                if (confirm(`Remove tour qualification for ${tour.associateName}?`)) {
                                  deleteTour(tour.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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

            {/* Table Footer matching reference */}
            <div className="px-5 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white text-xs text-slate-500 font-medium">
              <div>
                Showing <strong>1 - {tours.length}</strong> of <strong>{tours.length}</strong> Tour Qualifications
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span>Per page:</span>
                  <span className="font-bold text-slate-700 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg shadow-2xs">
                    {tours.length}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className="px-2.5 py-1 text-slate-400 cursor-not-allowed">Previous</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0d9488] text-white font-bold shadow-2xs">1</span>
                  <span className="px-2.5 py-1 text-slate-400 cursor-not-allowed">Next</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rewards Tab Content */}
      {activeTab === 'rewards' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#E4ECF4] border-b border-slate-200">
                <tr className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Claim ID</th>
                  <th className="py-3.5 px-4">Associate</th>
                  <th className="py-3.5 px-4">Milestone</th>
                  <th className="py-3.5 px-4">Reward Item</th>
                  <th className="py-3.5 px-4">Category / Value</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Dispatch Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-xs font-medium">
                {rewards.map(rew => (
                  <tr key={rew.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700 text-xs">
                      {rew.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{rew.associateName}</p>
                      <p className="font-mono text-[11px] text-teal-700">{rew.associateId}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                        {rew.milestone}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {rew.reward}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="text-xs text-slate-600">{rew.category}</p>
                      <p className="text-xs font-black text-emerald-700">{rew.value}</p>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${rew.status === 'Delivered'
                          ? 'bg-emerald-100/80 text-emerald-800 border-emerald-200'
                          : rew.status === 'Dispatched'
                            ? 'bg-blue-100/80 text-blue-800 border-blue-200'
                            : 'bg-amber-100/80 text-amber-800 border-amber-200'
                          }`}
                      >
                        {rew.status}
                      </span>
                      {rew.courierDetails && (
                        <p className="text-[10px] text-slate-500 mt-0.5">{rew.courierDetails}</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {rew.status === 'Claimed' && (
                        <button
                          onClick={() => {
                            setEditingReward(rew);
                            setCourierInput('Delhivery Safe Express (DEL9021920IN)');
                          }}
                          className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-2.5 py-1.5 rounded-xl shadow-2xs cursor-pointer"
                        >
                          Dispatch Gift
                        </button>
                      )}

                      {rew.status === 'Dispatched' && (
                        <button
                          onClick={() => updateRewardStatus(rew.id, 'Delivered')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-2.5 py-1.5 rounded-xl shadow-2xs cursor-pointer"
                        >
                          Mark Delivered
                        </button>
                      )}

                      {rew.status === 'Delivered' && (
                        <span className="text-xs font-bold text-emerald-700 flex items-center justify-end gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer matching reference */}
          <div className="px-5 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white text-xs text-slate-500 font-medium">
            <div>
              Showing <strong>1 - {rewards.length}</strong> of <strong>{rewards.length}</strong> Rewards
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Per page:</span>
                <span className="font-bold text-slate-700 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg shadow-2xs">
                  {rewards.length}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <span className="px-2.5 py-1 text-slate-400 cursor-not-allowed">Previous</span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0d9488] text-white font-bold shadow-2xs">1</span>
                <span className="px-2.5 py-1 text-slate-400 cursor-not-allowed">Next</span>
              </div>
            </div>
          </div>
        </div>
      )}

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
