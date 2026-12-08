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
  Trophy,
  Search,
  AlertTriangle,
  X,
  Loader2,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourQualification, TourPackage, RankType } from '../types';
import { TablePagination } from './TablePagination';
import { TourClaimsSection } from './TourClaimsSection';
import { resolveTourImageUrl } from '../services/tourService';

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

export const getFallbackDestinationImage = (destination?: string): string => {
  const dest = (destination || '').toLowerCase();
  if (dest.includes('kasauli') || dest.includes('shimla')) {
    return 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.includes('manali')) {
    return 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.includes('goa')) {
    return 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.includes('singapore') || dest.includes('malaysia')) {
    return 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.includes('europe')) {
    return 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80';
  }
  return 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
};

const getTourDestinationImage = (pkg: TourPackage): string => {
  if (!pkg.image || typeof pkg.image !== 'string') {
    return getFallbackDestinationImage(pkg.destination);
  }
  const clean = pkg.image.trim();
  if (clean.includes('skyfee') || clean.includes('product.jpg')) {
    return getFallbackDestinationImage(pkg.destination);
  }
  const resolved = resolveTourImageUrl(clean);
  if (resolved && (resolved.startsWith('http') || resolved.startsWith('data:') || resolved.startsWith('/'))) {
    return resolved;
  }
  return getFallbackDestinationImage(pkg.destination);
};

const getTourCategoryDisplay = (pkg: TourPackage): string => {
  if (pkg.tourType && pkg.tourType.toLowerCase() !== 'product stock') {
    return pkg.tourType;
  }
  const dest = (pkg.destination || '').toLowerCase();
  if (dest.includes('kasauli') || dest.includes('shimla')) return 'National Hill Retreat';
  if (dest.includes('manali')) return 'Himalayan Adventure';
  if (dest.includes('goa')) return 'Tropical Beach Resort';
  if (dest.includes('singapore') || dest.includes('malaysia')) return 'International Luxury Tour';
  if (dest.includes('europe')) return '30-Day Pan-Europe Odyssey';
  return 'Leadership Tour';
};

const formatRankPerk = (rank: string): string => {
  const clean = (rank || 'Ruby').replace(/\s*\(Level\s*\d+\)/i, '').trim();
  return clean.toLowerCase().endsWith('perk') ? clean : `${clean} Perk`;
};

export const ToursView: React.FC<ToursViewProps> = ({ onOpenCreateTour }) => {
  const {
    tours,
    tourPackages,
    tourClaims,
    setCurrentTab,
    deleteTour,
    updateTourStatus,
    setSelectedTour,
    deleteTourPackage,
    setSelectedTourPackage,
    refreshTours,
    getTourById,
    isToursLoading,
    tr
  } = useAdmin();

  // Active Sub-tab: 'tours' (Tour Packages catalog), 'claims' (Tour Claim Requests), or 'winners' (Qualified Leaders list)
  // Default is 'tours' so when clicking on Leadership Tours ONLY tours are shown
  const [activeTab, setActiveTab] = useState<'tours' | 'claims' | 'winners'>('tours');

  // Search & Filter for Tour Packages
  const [tourSearch, setTourSearch] = useState('');
  const [tourRankFilter, setTourRankFilter] = useState('ALL');
  const [pkgPage, setPkgPage] = useState<number>(1);
  const [pkgPerPage, setPkgPerPage] = useState<number>(10);

  // Search & Filter for Winners List
  const [winnerSearch, setWinnerSearch] = useState('');
  const [winnerUnifiedFilter, setWinnerUnifiedFilter] = useState('ALL');
  const [winnerPage, setWinnerPage] = useState<number>(1);
  const [winnerPerPage, setWinnerPerPage] = useState<number>(10);

  // Modal State for Voucher Issuance
  const [editingTour, setEditingTour] = useState<TourQualification | null>(null);
  const [voucherInput, setVoucherInput] = useState('');

  // Delete Confirmation Cards & GetById Detail Modal
  const [packageToDelete, setPackageToDelete] = useState<TourPackage | null>(null);
  const [tourToDelete, setTourToDelete] = useState<TourQualification | null>(null);
  const [viewingPackage, setViewingPackage] = useState<TourPackage | null>(null);
  const [isFetchingDetail, setIsFetchingDetail] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPackageToDelete(null);
        setTourToDelete(null);
        setViewingPackage(null);
      }
    };
    if (packageToDelete || tourToDelete || viewingPackage) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [packageToDelete, tourToDelete, viewingPackage]);

  // Filtered Tour Packages (Catalog)
  const filteredPackages = useMemo(() => {
    return (tourPackages || []).filter(pkg => {
      if (!pkg) return false;
      const q = (tourSearch || '').toLowerCase().trim();
      const dest = (pkg.destination || '').toLowerCase();
      const tType = (pkg.tourType || '').toLowerCase();
      const rk = (pkg.rank || '').toLowerCase();
      const needed = (pkg.teamNeeded || '').toLowerCase();
      const matchesSearch = !q || dest.includes(q) || tType.includes(q) || rk.includes(q) || needed.includes(q);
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
    return (tours || []).filter(tour => {
      if (!tour) return false;
      const q = (winnerSearch || '').toLowerCase().trim();
      const assocName = (tour.associateName || '').toLowerCase();
      const assocId = (tour.associateId || '').toLowerCase();
      const dest = (tour.destination || '').toLowerCase();
      const matchesSearch = !q || assocName.includes(q) || assocId.includes(q) || dest.includes(q);

      let matchesFilter = true;
      if (winnerUnifiedFilter === 'ALL') {
        matchesFilter = true;
      } else if (winnerUnifiedFilter.startsWith('RANK_')) {
        matchesFilter = tour.rank === winnerUnifiedFilter.replace('RANK_', '');
      }

      return matchesSearch && matchesFilter;
    });
  }, [tours, winnerSearch, winnerUnifiedFilter]);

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

  const handleViewPackage = async (pkg: TourPackage) => {
    setIsFetchingDetail(true);
    setViewingPackage(pkg);
    const fresh = await getTourById(pkg.id);
    if (fresh) {
      setViewingPackage(fresh as TourPackage);
    }
    setIsFetchingDetail(false);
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
    setPackageToDelete(pkg);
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

  const isApprovedOrIssued = (status?: string) =>
    ['Confirmed', 'Approved', 'Dispatched', 'Delivered'].includes(String(status || '').trim());
  const confirmedCount = (tours || []).filter(t => isApprovedOrIssued(t?.status)).length;
  const pendingCount = (tours || []).filter(t => !isApprovedOrIssued(t?.status)).length;

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Quick Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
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

        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              {tr('Total Qualified Winners')}
            </p>
            <p className="text-2xl font-black text-charcoal-900 mt-1">
              {tours.length}
            </p>
            <span className="text-[10px] text-royal-700 font-bold">{tr('Achieved Leaders')}</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-royal-50 text-royal-600 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              {tr('Travel Vouchers Issued')}
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {confirmedCount}
            </p>
            <span className="text-[10px] text-emerald-600 font-bold">{tr('Confirmed Trips')}</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Ticket className="w-6 h-6" />
          </div>
        </div>

        <div className="neu-card p-3.5 sm:p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-charcoal-500 uppercase tracking-wider">
              {tr('Pending Vouchers')}
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">
              {pendingCount}
            </p>
            <span className="text-[10px] text-amber-600 font-bold">{tr('Awaiting Issue')}</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Container Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        {/* Card Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <Palmtree className="w-5 h-5 text-teal-600 shrink-0" />
              <span>{tr('Leadership Tours & Travel Packages')}</span>
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {tr('Zero time pressure lifetime validity on all national & international luxury leadership tours.')}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
            {/* Separate Sub-tabs: Tour Packages vs Winners List */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/90 overflow-x-auto max-w-full no-scrollbar">
              <button
                type="button"
                onClick={() => { setActiveTab('tours'); setPkgPage(1); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'tours'
                  ? 'bg-[#04433d] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Palmtree className="w-3.5 h-3.5 shrink-0" />
                <span>{tr('Tour Packages')} ({tourPackages.length})</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('claims'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'claims'
                  ? 'bg-[#04433d] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Ticket className="w-3.5 h-3.5 shrink-0" />
                <span>{tr('Tour Claim Requests')} ({tourClaims.length})</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('winners'); setWinnerPage(1); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'winners'
                  ? 'bg-[#04433d] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>{tr('Winners List')} ({tours.length})</span>
              </button>
            </div>

            {/* Create Tour Button */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="neu-btn-primary px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap w-full sm:w-auto"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{tr('Create Tour')}</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: TOUR PACKAGES (Default: ONLY TOURS SHOWN)          */}
        {/* ======================================================== */}
        {activeTab === 'tours' && (
          <div className="space-y-4 pt-2 min-w-0 max-w-full">
            {/* Top Toolbar for Tour Packages */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tourSearch}
                  onChange={e => { setTourSearch(e.target.value); setPkgPage(1); }}
                  placeholder={tr('Search tours by destination, category, or rank...')}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
                />
              </div>

              {/* Rank Filter Dropdown */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={tourRankFilter}
                  onChange={(e) => { setTourRankFilter(e.target.value); setPkgPage(1); }}
                  className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs font-bold text-slate-700 cursor-pointer w-full sm:w-auto min-w-0 sm:min-w-[140px]"
                >
                  <option value="ALL">{tr('All Ranks')}</option>
                  <option value="Ruby">Ruby</option>
                  <option value="Platinum">Platinum</option>
                  <option value="Diamond">Diamond</option>
                  <option value="Crown">Crown</option>
                  <option value="King">King</option>
                </select>
              </div>
            </div>

            {/* Tour Packages Table (Dedicated Admin Table) */}
            <div className="rounded-[10px] border border-slate-200/90 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
              <div className="table-responsive-clean w-full min-w-0">
                <table className="admin-table w-full min-w-[700px]">
                  <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-8 text-center whitespace-nowrap">#</th>
                      <th className="w-[30%] whitespace-nowrap">{tr('Package & Destination')}</th>
                      <th className="w-[15%] whitespace-nowrap">{tr('Rank Perk')}</th>
                      <th className="w-[14%] whitespace-nowrap">{tr('Duration')}</th>
                      <th className="w-[21%] whitespace-nowrap">{tr('Qualification Criteria')}</th>
                      <th className="text-center w-[10%] whitespace-nowrap">{tr('Status')}</th>
                      <th className="text-right w-[10%] whitespace-nowrap">{tr('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                    {paginatedPackages.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-charcoal-400">
                          <Palmtree className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                          <p className="font-semibold text-charcoal-600">{tr('No tour packages found')}</p>
                          <p className="text-xs text-charcoal-400 mt-0.5">Try resetting the search or rank filter.</p>
                        </td>
                      </tr>
                    ) : (
                      paginatedPackages.map((pkg, idx) => (
                        <tr key={pkg.id || idx} className="hover:bg-white/60 transition-colors">
                          <td className="py-2.5 px-2 text-center font-mono text-charcoal-500 text-[11px]">
                            {(pkgPage - 1) * pkgPerPage + idx + 1}
                          </td>

                          {/* Image & Destination */}
                          <td className="py-2.5 px-2.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 h-9 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs">
                                {getTourDestinationImage(pkg) ? (
                                  <img
                                    src={getTourDestinationImage(pkg)}
                                    alt={pkg.destination}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      const fallback = getFallbackDestinationImage(pkg.destination);
                                      if (e.currentTarget.src !== fallback) {
                                        e.currentTarget.src = fallback;
                                      }
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                                    <Palmtree className="w-3.5 h-3.5 text-teal-600" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 text-xs truncate">{pkg.destination}</p>
                                <p className="text-[9px] text-teal-700 font-bold uppercase tracking-wider truncate">
                                  {getTourCategoryDisplay(pkg)}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Rank Badge */}
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <span className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${getRankColorClass(pkg.rank)}`}>
                              {formatRankPerk(pkg.rank)}
                            </span>
                          </td>

                          {/* Duration */}
                          <td className="py-2.5 px-2 whitespace-nowrap font-bold text-slate-800 text-[11px]">
                            {pkg.duration}
                          </td>

                          {/* Qualification Criteria */}
                          <td className="py-2.5 px-2 font-semibold text-slate-700 text-[11px]">
                            {pkg.teamNeeded || '5 Direct Leaders'}
                          </td>

                          {/* Status */}
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Active
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-2.5 px-2 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditPackage(pkg)}
                                className="px-2 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                                title="Edit this tour package"
                              >
                                <Edit2 className="w-3 h-3 text-teal-600" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePackage(pkg)}
                                className="px-1.5 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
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
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: TOUR CLAIM REQUESTS (Live Member Claims)          */}
        {/* ======================================================== */}
        {activeTab === 'claims' && <TourClaimsSection />}

        {/* ======================================================== */}
        {/* TAB 3: WINNERS LIST (Qualified Leaders for Tours)        */}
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

              {/* Single Unified All-in-One Filter */}
              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                <select
                  value={winnerUnifiedFilter}
                  onChange={(e) => { setWinnerUnifiedFilter(e.target.value); setWinnerPage(1); }}
                  className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs font-bold text-slate-700 cursor-pointer w-full sm:w-auto min-w-0 sm:min-w-[190px]"
                  title="Filter by Rank"
                >
                  <option value="ALL">All Qualified Leaders ({tours.length})</option>
                  <option value="RANK_Ruby">Ruby</option>
                  <option value="RANK_Platinum">Platinum</option>
                  <option value="RANK_Diamond">Diamond</option>
                  <option value="RANK_Crown">Crown</option>
                  <option value="RANK_King">King</option>
                </select>

                {(winnerUnifiedFilter !== 'ALL' || winnerSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setWinnerUnifiedFilter('ALL');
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

            {/* Winners List Table */}
            <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
              <div className="table-responsive-clean w-full min-w-0">
                <table className="admin-table w-full min-w-[700px]">
                  <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-8 text-center whitespace-nowrap">#</th>
                      <th className="w-[22%] whitespace-nowrap">{tr('Qualified Leader')}</th>
                      <th className="w-[12%] whitespace-nowrap">{tr('Perk / Rank')}</th>
                      <th className="w-[24%] whitespace-nowrap">{tr('Destination & Stay')}</th>
                      <th className="w-[14%] whitespace-nowrap">{tr('Qualification Date')}</th>
                      <th className="text-center w-[16%] whitespace-nowrap">{tr('Voucher / Status')}</th>
                      <th className="text-right w-[12%] whitespace-nowrap">{tr('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                    {paginatedWinners.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-charcoal-400">
                          <Trophy className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                          <p className="font-semibold text-charcoal-600">{tr('No qualified leaders found')}</p>
                          <p className="text-[11px] text-charcoal-400 mt-0.5">
                            When associates reach required team leadership criteria, their qualifications appear here.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      paginatedWinners.map((tour, idx) => (
                        <tr key={tour.id} className="hover:bg-white/60 transition-colors">
                          <td className="py-2.5 px-2 text-center font-mono text-charcoal-500 text-[11px]">
                            {(winnerPage - 1) * winnerPerPage + idx + 1}
                          </td>
                          <td className="py-2.5 px-2.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-bold text-[11px] shadow-xs shrink-0">
                                {(tour.associateName || 'A').charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-charcoal-900 text-xs truncate">{tour.associateName || 'Associate'}</p>
                                <span className="font-mono text-[9px] text-royal-700 font-semibold">{tour.associateId || 'SSH-LEAD'}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <span className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${getRankColorClass(tour.rank || 'Ruby')}`}>
                              {tour.rank || 'Ruby'} Perk
                            </span>
                          </td>
                          <td className="py-2.5 px-2.5">
                            <p className="font-bold text-charcoal-900 text-xs flex items-center gap-1">
                              <Palmtree className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                              <span className="truncate">{tour.destination || 'Leadership Tour'}</span>
                            </p>
                            <p className="text-[10px] text-charcoal-500 mt-0.5">{tour.duration || '2N/3D'} • Lifetime</p>
                          </td>
                          <td className="py-2.5 px-2 text-charcoal-700 font-medium whitespace-nowrap text-[11px]">
                            {tour.qualifiedDate || 'Lifetime Validity'}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${isApprovedOrIssued(tour.status)
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : ['Claimed', 'CLAIMED', 'Pending', 'PENDING', 'Requested'].includes(String(tour.status || '').trim())
                                  ? 'bg-amber-100 text-amber-800 border-amber-200'
                                  : tour.status === 'Qualified'
                                    ? 'bg-blue-100 text-blue-800 border-blue-200'
                                    : 'bg-charcoal-100 text-charcoal-700 border-charcoal-200'
                                }`}
                            >
                              {tour.status || 'Qualified'}
                            </span>
                            {tour.travelVoucherNo && (
                              <p className="font-mono text-[9px] text-royal-700 font-bold mt-0.5">{tour.travelVoucherNo}</p>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleEditWinner(tour)}
                                className="px-2 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                                title="Edit Tour Qualification"
                              >
                                <Edit2 className="w-3 h-3 text-teal-600" />
                                <span>Edit</span>
                              </button>

                              {!isApprovedOrIssued(tour.status) ? (
                                <button
                                  onClick={() => {
                                    setEditingTour(tour);
                                    setVoucherInput(`SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`);
                                  }}
                                  className="px-2 py-1 rounded-xl text-[11px] font-bold text-[#04433d] hover:text-teal-950 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                                >
                                  <Plane className="w-3 h-3 text-teal-700" />
                                  <span>Approve / Voucher</span>
                                </button>
                              ) : (
                                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Issued
                                </span>
                              )}
                              <button
                                onClick={() => setTourToDelete(tour)}
                                className="px-1.5 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
                                title="Delete Tour Qualification"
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

      {/* Delete Tour Package Confirmation Card Modal */}
      {packageToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPackageToDelete(null);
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
                <h3 className="font-bold text-slate-900 text-base">Delete Tour Package</h3>
              </div>
              <button
                type="button"
                onClick={() => setPackageToDelete(null)}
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
              <h4 className="text-base font-black text-slate-900">Are you sure you want to delete this tour package?</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Tour package <strong className="text-slate-900">&ldquo;{packageToDelete.destination}&rdquo;</strong> will be permanently removed from the catalog. This action cannot be undone.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setPackageToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteTourPackage(packageToDelete.id);
                    setPackageToDelete(null);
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

      {/* Delete Tour Qualification Confirmation Card Modal */}
      {tourToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTourToDelete(null);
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
                <h3 className="font-bold text-slate-900 text-base">Delete Tour Qualification</h3>
              </div>
              <button
                type="button"
                onClick={() => setTourToDelete(null)}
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
              <h4 className="text-base font-black text-slate-900">Are you sure you want to delete this qualification?</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Tour qualification for <strong className="text-slate-900">{tourToDelete.associateName}</strong> will be removed. This action cannot be undone.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setTourToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteTour(tourToDelete.id);
                    setTourToDelete(null);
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

      {/* Tour Package Detail Modal (GetById) */}
      {viewingPackage && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingPackage(null);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200/90 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Destination Banner Image */}
            <div className="relative h-48 bg-slate-100">
              <img
                src={getTourDestinationImage(viewingPackage)}
                alt={viewingPackage.destination}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const fallback = getFallbackDestinationImage(viewingPackage.destination);
                  if (e.currentTarget.src !== fallback) {
                    e.currentTarget.src = fallback;
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
              <button
                type="button"
                onClick={() => setViewingPackage(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    {getTourCategoryDisplay(viewingPackage)}
                  </span>
                  <h3 className="text-xl font-black text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-teal-300 shrink-0" />
                    <span>{viewingPackage.destination}</span>
                  </h3>
                </div>
                <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${getRankColorClass(viewingPackage.rank)}`}>
                  {formatRankPerk(viewingPackage.rank)}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 text-xs">
              {isFetchingDetail && (
                <div className="flex items-center gap-2 text-teal-700 font-bold text-[11px] bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Syncing latest details from server...</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Package ID</span>
                  <strong className="font-mono text-slate-900">{viewingPackage.id}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Duration</span>
                  <strong className="text-slate-900">{viewingPackage.duration}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Criteria</span>
                  <strong className="text-slate-900">{viewingPackage.teamNeeded || '5 Direct Leaders'}</strong>
                </div>
              </div>

              {viewingPackage.highlights && viewingPackage.highlights.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Package Highlights & Inclusions
                  </span>
                  <ul className="space-y-1.5">
                    {viewingPackage.highlights.map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-slate-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {viewingPackage.notes && (
                <p className="text-[11px] text-slate-500 italic bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/60">
                  {viewingPackage.notes}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setViewingPackage(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingPackage;
                    setViewingPackage(null);
                    handleEditPackage(target);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#04433d] hover:bg-[#033631] cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Package</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
