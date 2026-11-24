'use client';

import React, { useState, useMemo } from 'react';
import {
  Palmtree,
  CheckCircle,
  Plane,
  Plus,
  Trash2,
  Edit2,
  Ticket,
  Calendar,
  Sparkles
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourQualification } from '../types';
import { TablePagination } from './TablePagination';

interface ToursViewProps {
  onOpenCreateTour?: () => void;
}

export const ToursView: React.FC<ToursViewProps> = ({ onOpenCreateTour }) => {
  const {
    tours,
    setCurrentTab,
    deleteTour,
    updateTourStatus,
    setSelectedTour
  } = useAdmin();

  const [editingTour, setEditingTour] = useState<TourQualification | null>(null);
  const [voucherInput, setVoucherInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [rankFilter, setRankFilter] = useState('ALL');

  const [tourPage, setTourPage] = useState<number>(1);
  const [tourPerPage, setTourPerPage] = useState<number>(6);

  // Filtered tours
  const filteredTours = useMemo(() => {
    return tours.filter(tour => {
      const matchesSearch =
        tour.associateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tour.associateId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tour.destination.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRank = rankFilter === 'ALL' || tour.rank === rankFilter;
      return matchesSearch && matchesRank;
    });
  }, [tours, searchQuery, rankFilter]);

  const paginatedTours = useMemo(() => {
    const start = (tourPage - 1) * tourPerPage;
    return filteredTours.slice(start, start + tourPerPage);
  }, [filteredTours, tourPage, tourPerPage]);

  const handleOpenCreate = () => {
    setSelectedTour(null);
    if (onOpenCreateTour) {
      onOpenCreateTour();
    } else {
      setCurrentTab('create-tour');
    }
  };

  const handleTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTour) return;
    updateTourStatus(
      editingTour.id,
      'Confirmed',
      voucherInput || `SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`
    );
    setEditingTour(null);
  };

  const confirmedCount = tours.filter(t => t.status === 'Confirmed').length;
  const pendingCount = tours.filter(t => t.status === 'Qualified').length;

  return (
    <div className="space-y-6">
      {/* Quick Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Total Qualified Tours
            </p>
            <p className="text-2xl font-black text-charcoal-900 mt-1">{tours.length}</p>
            <span className="text-[10px] text-teal-700 font-bold">Lifetime Validity</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Palmtree className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Travel Vouchers Issued
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">{confirmedCount}</p>
            <span className="text-[10px] text-emerald-600 font-bold">Confirmed Bookings</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Ticket className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Pending Vouchers
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">{pendingCount}</p>
            <span className="text-[10px] text-amber-600 font-bold">Awaiting Issue</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Tours Table Card */}
      <div className="neu-card p-6 space-y-4">
        {/* Card Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <Palmtree className="w-5 h-5 text-teal-600" />
              Leadership Tours & Travel Packages
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Zero time pressure lifetime validity on all national & international leadership tours.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleOpenCreate}
              className="neu-btn-primary px-4 py-2 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Tour</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <input
            type="text"
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setTourPage(1); }}
            placeholder="Search by qualified leader, ID, or destination..."
            className="w-full sm:w-72 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-teal-600 outline-none"
          />

          <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-auto">
            {['ALL', 'Ruby', 'Platinum', 'Diamond', 'Crown', 'King'].map(rk => (
              <button
                key={rk}
                onClick={() => { setRankFilter(rk); setTourPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  rankFilter === rk
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {rk === 'ALL' ? 'All Ranks' : rk}
              </button>
            ))}
          </div>
        </div>

        {/* Tours Tab Content */}
        <div className="overflow-x-auto rounded-2xl border border-charcoal-300/30">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
              <tr>
                <th className="p-4 w-14 text-center">#</th>
                <th className="p-4">Qualified Leader</th>
                <th className="p-4">Perk / Rank</th>
                <th className="p-4 min-w-[260px]">Destination & Stay</th>
                <th className="p-4">Qualification Date</th>
                <th className="p-4 text-center">Voucher / Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {paginatedTours.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-charcoal-400">
                    <Palmtree className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">No tour qualifications found</p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">
                      Click &ldquo;Create Tour&rdquo; to configure and assign a new tour package.
                    </p>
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
                          {tour.associateName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-charcoal-900">{tour.associateName}</p>
                          <span className="font-mono text-[10px] text-royal-700 font-semibold">{tour.associateId}</span>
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
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                          tour.status === 'Confirmed'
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

          {/* Table Pagination */}
          <TablePagination
            currentPage={tourPage}
            setCurrentPage={setTourPage}
            itemsPerPage={tourPerPage}
            setItemsPerPage={setTourPerPage}
            totalItems={filteredTours.length}
            itemLabel="Tour Qualifications"
          />
        </div>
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
    </div>
  );
};
