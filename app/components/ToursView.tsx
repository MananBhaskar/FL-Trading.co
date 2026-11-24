'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Palmtree,
  CheckCircle,
  Plane,
  Plus,
  Trash2,
  Edit2,
  Ticket,
  Calendar,
  Sparkles,
  Trophy,
  Search,
  RefreshCw
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourQualification, TourPackage, RankType } from '../types';
import { TablePagination } from './TablePagination';

interface ToursViewProps {
  onOpenCreateTour?: () => void;
}

const getRankColorClass = (rank: RankType) => {
  switch (rank) {
    case 'Ruby':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'Platinum':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Diamond':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Crown':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'King':
      return 'bg-purple-50 text-purple-900 border-purple-200';
    case 'Gold':
      return 'bg-yellow-50 text-yellow-800 border-yellow-200';
    case 'Silver':
      return 'bg-slate-100 text-slate-800 border-slate-300';
    default:
      return 'bg-teal-50 text-teal-800 border-teal-200';
  }
};

export const ToursView: React.FC<ToursViewProps> = ({ onOpenCreateTour }) => {
  const {
    tours,
    tourPackages,
    setCurrentTab,
    deleteTour,
    updateTourStatus,
    setSelectedTour,
    deleteTourPackage,
    setSelectedTourPackage,
    refreshTours,
    isToursLoading
  } = useAdmin();

  useEffect(() => {
    refreshTours();
  }, []);

  // Active Sub-tab: 'tours' (Tour Packages catalog) vs 'winners' (Qualified Leaders list)
  // Default is 'tours' so when clicking on Leadership Tours ONLY tours are shown
  const [activeTab, setActiveTab] = useState<'tours' | 'winners'>('tours');

  // Search & Filter for Tour Packages
  const [tourSearch, setTourSearch] = useState('');
  const [tourRankFilter, setTourRankFilter] = useState('ALL');
  const [pkgPage, setPkgPage] = useState<number>(1);
  const [pkgPerPage, setPkgPerPage] = useState<number>(10);

  // Search & Filter for Winners List
  const [winnerSearch, setWinnerSearch] = useState('');
  const [winnerRankFilter, setWinnerRankFilter] = useState('ALL');
  const winnerStatusFilter = 'ALL';
  const [winnerPage, setWinnerPage] = useState<number>(1);
  const [winnerPerPage, setWinnerPerPage] = useState<number>(10);

  // Modal State for Voucher Issuance
  const [editingTour, setEditingTour] = useState<TourQualification | null>(null);
  const [voucherInput, setVoucherInput] = useState('');

  // Filtered Tour Packages (Catalog)
  const filteredPackages = useMemo(() => {
    return tourPackages.filter(pkg => {
      const q = tourSearch.toLowerCase();
      const matchesSearch =
        pkg.destination.toLowerCase().includes(q) ||
        pkg.tourType.toLowerCase().includes(q) ||
        pkg.rank.toLowerCase().includes(q) ||
        (pkg.teamNeeded && pkg.teamNeeded.toLowerCase().includes(q));
      const matchesRank = tourRankFilter === 'ALL' || pkg.rank === tourRankFilter;
      return matchesSearch && matchesRank;
    });
  }, [tourPackages, tourSearch, tourRankFilter]);

  const paginatedPackages = useMemo(() => {
    const start = (pkgPage - 1) * pkgPerPage;
    return filteredPackages.slice(start, start + pkgPerPage);
  }, [filteredPackages, pkgPage, pkgPerPage]);

  // Filtered Winners List (Qualified Leaders)
  const filteredWinners = useMemo(() => {
    return tours.filter(tour => {
      const q = winnerSearch.toLowerCase();
      const matchesSearch =
        tour.associateName.toLowerCase().includes(q) ||
        tour.associateId.toLowerCase().includes(q) ||
        tour.destination.toLowerCase().includes(q);
      const matchesRank = winnerRankFilter === 'ALL' || tour.rank === winnerRankFilter;
      const matchesStatus =
        winnerStatusFilter === 'ALL' || tour.status === winnerStatusFilter;
      return matchesSearch && matchesRank && matchesStatus;
    });
  }, [tours, winnerSearch, winnerRankFilter, winnerStatusFilter]);

  const paginatedWinners = useMemo(() => {
    const start = (winnerPage - 1) * winnerPerPage;
    return filteredWinners.slice(start, start + winnerPerPage);
  }, [filteredWinners, winnerPage, winnerPerPage]);

  // Handlers
  const handleOpenCreate = () => {
    setSelectedTour(null);
    setSelectedTourPackage(null);
    if (onOpenCreateTour) {
      onOpenCreateTour();
    } else {
      setCurrentTab('create-tour');
    }
  };

  const handleEditPackage = (pkg: TourPackage) => {
    setSelectedTourPackage(pkg);
    setSelectedTour(null);
    if (onOpenCreateTour) {
      onOpenCreateTour();
    } else {
      setCurrentTab('create-tour');
    }
  };

  const handleDeletePackage = (pkg: TourPackage) => {
    if (confirm(`Are you sure you want to delete tour package "${pkg.destination}"?`)) {
      deleteTourPackage(pkg.id);
    }
  };

  const handleEditWinner = (tour: TourQualification) => {
    setSelectedTour(tour);
    setSelectedTourPackage(null);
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
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Total Tour Packages
            </p>
            <p className="text-2xl font-black text-charcoal-900 mt-1">
              {tourPackages.length}
            </p>
            <span className="text-[10px] text-teal-700 font-bold">Lifetime Catalog</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Palmtree className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Total Qualified Winners
            </p>
            <p className="text-2xl font-black text-charcoal-900 mt-1">
              {tours.length}
            </p>
            <span className="text-[10px] text-royal-700 font-bold">Achieved Leaders</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-royal-50 text-royal-600 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              Travel Vouchers Issued
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {confirmedCount}
            </p>
            <span className="text-[10px] text-emerald-600 font-bold">Confirmed Trips</span>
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
            <p className="text-2xl font-black text-amber-700 mt-1">
              {pendingCount}
            </p>
            <span className="text-[10px] text-amber-600 font-bold">Awaiting Issue</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Container Card */}
      <div className="neu-card p-6 space-y-4">
        {/* Card Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <Palmtree className="w-5 h-5 text-teal-600" />
              Leadership Tours & Travel Packages
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Zero time pressure lifetime validity on all national & international luxury leadership tours.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Separate Sub-tabs: Tour Packages vs Winners List */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/90">
              <button
                onClick={() => { setActiveTab('tours'); setPkgPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'tours'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palmtree className="w-3.5 h-3.5" />
                <span>Tour Packages ({tourPackages.length})</span>
              </button>

              <button
                onClick={() => { setActiveTab('winners'); setWinnerPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'winners'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Winners List ({tours.length})</span>
              </button>
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => refreshTours()}
              disabled={isToursLoading}
              title="Refresh tours from live API"
              className="p-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 cursor-pointer flex items-center gap-1.5 transition-all disabled:opacity-50 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isToursLoading ? 'animate-spin text-teal-600' : ''}`} />
            </button>

            {/* Create Tour Button */}
            <button
              onClick={handleOpenCreate}
              className="neu-btn-primary px-4 py-2 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Tour</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: TOUR PACKAGES (Default: ONLY TOURS SHOWN)          */}
        {/* ======================================================== */}
        {activeTab === 'tours' && (
          <div className="space-y-4 pt-2">
            {/* Top Toolbar for Tour Packages */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tourSearch}
                  onChange={e => { setTourSearch(e.target.value); setPkgPage(1); }}
                  placeholder="Search tours by destination, category, or rank..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
                />
              </div>

              {/* Rank Filter Chips */}
              <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-auto">
                {['ALL', 'Ruby', 'Platinum', 'Diamond', 'Crown', 'King'].map(rk => (
                  <button
                    key={rk}
                    onClick={() => { setTourRankFilter(rk); setPkgPage(1); }}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      tourRankFilter === rk
                        ? 'bg-[#04433d] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {rk === 'ALL' ? 'All Ranks' : rk}
                  </button>
                ))}
              </div>
            </div>

            {/* Tour Packages Table (Dedicated Admin Table) */}
            <div className="overflow-x-auto rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
              <table className="admin-table">
                <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                  <tr>
                    <th className="p-3.5 w-12 text-center">#</th>
                    <th className="p-3.5 min-w-[240px]">Package & Destination</th>
                    <th className="p-3.5">Rank Perk</th>
                    <th className="p-3.5">Duration</th>
                    <th className="p-3.5 min-w-[180px]">Qualification Criteria</th>
                    <th className="p-3.5 min-w-[220px]">Highlights & Inclusions</th>
                    <th className="p-3.5 text-center">Status</th>
                    <th className="p-3.5 text-right w-28">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-300/20 font-medium">
                  {paginatedPackages.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-charcoal-400">
                        <Palmtree className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                        <p className="font-semibold text-charcoal-600">No tour packages found</p>
                        <p className="text-xs text-charcoal-400 mt-0.5">Try resetting the search or rank filter.</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedPackages.map((pkg, idx) => (
                      <tr key={pkg.id || idx} className="hover:bg-white/60 transition-colors">
                        <td className="p-3.5 text-center font-mono text-charcoal-500 text-xs">
                          {(pkgPage - 1) * pkgPerPage + idx + 1}
                        </td>

                        {/* Image & Destination */}
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-11 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs">
                              {pkg.image ? (
                                <img
                                  src={pkg.image}
                                  alt={pkg.destination}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                                  <Palmtree className="w-4 h-4 text-teal-600" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{pkg.destination}</p>
                              <p className="text-[10px] text-teal-700 font-bold uppercase tracking-wider truncate">
                                {pkg.tourType || 'Leadership Tour'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Rank Badge */}
                        <td className="p-3.5 whitespace-nowrap">
                          <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getRankColorClass(pkg.rank)}`}>
                            {pkg.rank} Perk
                          </span>
                        </td>

                        {/* Duration */}
                        <td className="p-3.5 whitespace-nowrap font-bold text-slate-800 text-xs">
                          {pkg.duration}
                        </td>

                        {/* Qualification Criteria */}
                        <td className="p-3.5 font-semibold text-slate-700 text-xs">
                          {pkg.teamNeeded || '5 Direct Leaders'}
                        </td>

                        {/* Highlights & Inclusions */}
                        <td className="p-3.5 text-xs text-slate-600">
                          {pkg.highlights && pkg.highlights.length > 0 ? (
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {pkg.highlights.slice(0, 2).map((h, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200 truncate max-w-[150px]"
                                  title={h}
                                >
                                  <Sparkles className="w-2.5 h-2.5 text-teal-600 shrink-0" />
                                  <span className="truncate">{h}</span>
                                </span>
                              ))}
                              {pkg.highlights.length > 2 && (
                                <span className="text-[10px] font-bold text-teal-700 px-1 py-0.5">
                                  +{pkg.highlights.length - 2} more
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Lifetime Tour Validity</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="p-3.5 text-center whitespace-nowrap">
                          <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Active
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEditPackage(pkg)}
                              className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              title="Edit this tour package"
                            >
                              <Edit2 className="w-3 h-3 text-teal-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeletePackage(pkg)}
                              className="px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
                              title="Delete tour package"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination for Tour Packages */}
            <TablePagination
              currentPage={pkgPage}
              setCurrentPage={setPkgPage}
              itemsPerPage={pkgPerPage}
              setItemsPerPage={setPkgPerPage}
              totalItems={filteredPackages.length}
              itemLabel="Tour Packages"
            />
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: WINNERS LIST (Qualified Leaders for Tours)        */}
        {/* ======================================================== */}
        {activeTab === 'winners' && (
          <div className="space-y-4 pt-2">
            {/* Filter & Search Bar for Winners */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={winnerSearch}
                  onChange={e => { setWinnerSearch(e.target.value); setWinnerPage(1); }}
                  placeholder="Search by qualified leader, ID, or destination..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-auto">
                {['ALL', 'Ruby', 'Platinum', 'Diamond', 'Crown', 'King'].map(rk => (
                  <button
                    key={rk}
                    onClick={() => { setWinnerRankFilter(rk); setWinnerPage(1); }}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      winnerRankFilter === rk
                        ? 'bg-[#04433d] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {rk === 'ALL' ? 'All Ranks' : rk}
                  </button>
                ))}
              </div>
            </div>

            {/* Winners List Table */}
            <div className="overflow-x-auto rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
              <table className="admin-table">
                <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                  <tr>
                    <th className="p-4 w-14 text-center">#</th>
                    <th className="p-4">Qualified Leader</th>
                    <th className="p-4">Perk / Rank</th>
                    <th className="p-4 min-w-[240px]">Destination & Stay</th>
                    <th className="p-4">Qualification Date</th>
                    <th className="p-4 text-center">Voucher / Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-300/20 font-medium">
                  {paginatedWinners.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-charcoal-400">
                        <Trophy className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                        <p className="font-semibold text-charcoal-600">No qualified leaders found</p>
                        <p className="text-[11px] text-charcoal-400 mt-0.5">
                          When associates reach required team leadership criteria, their qualifications appear here.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedWinners.map((tour, idx) => (
                      <tr key={tour.id} className="hover:bg-white/60 transition-colors">
                        <td className="p-4 text-center font-mono text-charcoal-500 text-xs">
                          {(winnerPage - 1) * winnerPerPage + idx + 1}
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
                          <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getRankColorClass(tour.rank)}`}>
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
                              onClick={() => handleEditWinner(tour)}
                              className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              title="Edit Tour Qualification"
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
                                className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-[#04433d] hover:text-teal-950 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              >
                                <Plane className="w-3.5 h-3.5 text-teal-700" />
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
                              className="px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
                              title="Delete Tour Qualification"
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
                itemLabel="Qualified Leaders"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tour Voucher Modal */}
      {editingTour && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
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
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingTour(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md cursor-pointer transition-all"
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
