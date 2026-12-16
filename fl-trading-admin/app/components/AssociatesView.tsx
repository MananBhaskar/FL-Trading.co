'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Users,
  Search,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  X,
  RefreshCw,
  Loader2,
  UserPlus
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType, Associate } from '../types';
import { memberService } from '../services/memberService';
import { TablePagination } from './TablePagination';
import { CustomSelect } from './CustomSelect';
import { RegisterAssociateModal } from './Modals';

export const AssociatesView: React.FC = () => {
  const {
    associates,
    isMembersLoading,
    refreshMembers,
    setSelectedAssociate,
    setIsAssociateEditMode,
    setCurrentTab,
    deleteAssociate,
    t,
    tr
  } = useAdmin();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  // Users Directory Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [unifiedFilter, setUnifiedFilter] = useState<string>('all');
  const [serverAssociates, setServerAssociates] = useState<Associate[] | null>(null);
  const [isQueryingUsers, setIsQueryingUsers] = useState(false);

  // Delete User Modal
  const [associateToDelete, setAssociateToDelete] = useState<Associate | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollLeft = 0;
    }
  }, [currentPage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeletingUser) {
        setAssociateToDelete(null);
      }
    };
    if (associateToDelete) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [associateToDelete, isDeletingUser]);

  // Query GET /api/admin/members?search=
  const hasServerSearch = Boolean(searchTerm.trim());

  useEffect(() => {
    if (!hasServerSearch) {
      setServerAssociates(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsQueryingUsers(true);
      try {
        const res = await memberService.getMembers({
          search: searchTerm.trim()
        });
        if (!cancelled) {
          if (res.success && Array.isArray(res.data)) {
            setServerAssociates(res.data);
          } else {
            setServerAssociates(null);
          }
        }
      } catch {
        if (!cancelled) setServerAssociates(null);
      } finally {
        if (!cancelled) setIsQueryingUsers(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hasServerSearch, searchTerm, associates]);

  const handleManualRefresh = async () => {
    await refreshMembers();
    if (hasServerSearch) {
      const res = await memberService.getMembers({
        search: searchTerm.trim()
      });
      if (res.success && Array.isArray(res.data)) {
        setServerAssociates(res.data);
      }
    }
  };

  const ranksList: RankType[] = [
    'Registered Associate',
    'Star',
    'Silver',
    'Gold',
    'Ruby',
    'Platinum',
    'Diamond',
    'Crown',
    'King'
  ];

  const filteredAssociates = useMemo(() => {
    const source = hasServerSearch && serverAssociates !== null ? serverAssociates : associates;
    const q = (searchTerm || '').toLowerCase().trim();
    return (source || []).filter(a => {
      if (!a) return false;
      const matchesSearch =
        !q ||
        (a.name || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q) ||
        (a.referralCode || '').toLowerCase().includes(q) ||
        (a.phone || '').includes(searchTerm) ||
        (a.email || '').toLowerCase().includes(q) ||
        (a.sponsorName || '').toLowerCase().includes(q) ||
        (a.sponsorId || '').toLowerCase().includes(q) ||
        (a.city && a.city.toLowerCase().includes(q)) ||
        (a.state && a.state.toLowerCase().includes(q));

      let matchesFilter = true;
      if (unifiedFilter === 'all' || unifiedFilter === 'ALL') {
        matchesFilter = true;
      } else if (unifiedFilter === 'STATUS_ACTIVE') {
        matchesFilter = Boolean(a.isActivated || a.status === 'ACTIVE');
      } else if (unifiedFilter === 'STATUS_INACTIVE') {
        matchesFilter = !a.isActivated && a.status !== 'ACTIVE';
      } else if (unifiedFilter === 'KYC_VERIFIED') {
        matchesFilter = a.kycStatus === 'Verified';
      } else if (unifiedFilter === 'KYC_PENDING') {
        matchesFilter = a.kycStatus === 'Pending' || a.kycStatus === 'Rejected';
      } else if (unifiedFilter.startsWith('RANK_')) {
        matchesFilter = a.rank === unifiedFilter.replace('RANK_', '');
      }

      return matchesSearch && matchesFilter;
    });
  }, [associates, serverAssociates, hasServerSearch, searchTerm, unifiedFilter]);

  const paginatedAssociates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssociates.slice(start, start + itemsPerPage);
  }, [filteredAssociates, currentPage, itemsPerPage]);


  console.log(paginatedAssociates, "paginatedAssociates")


  const getRankLevel = (rank: RankType): number => {
    switch (rank) {
      case 'Star':
        return 1;
      case 'Silver':
        return 2;
      case 'Gold':
        return 3;
      case 'Ruby':
        return 4;
      case 'Platinum':
        return 5;
      case 'Diamond':
        return 6;
      case 'Crown':
        return 7;
      case 'King':
        return 8;
      default:
        return 0;
    }
  };

  const getRankBadgeClass = (rank: RankType) => {
    switch (rank) {
      case 'Star':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Silver':
        return 'bg-slate-200 text-slate-800 border-slate-400';
      case 'Gold':
        return 'bg-yellow-100 text-yellow-800 border-yellow-400';
      case 'Ruby':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'Platinum':
        return 'bg-teal-100 text-teal-800 border-teal-300';
      case 'Diamond':
        return 'bg-blue-100 text-blue-800 border-blue-400';
      case 'Crown':
        return 'bg-purple-100 text-purple-800 border-purple-400';
      case 'King':
        return 'bg-gradient-to-r from-amber-500 to-rose-500 text-white border-transparent';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-300';
    }
  };

  const isBusy = isMembersLoading || isQueryingUsers;


  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Associates Table Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        {/* Table Header & Controls */}
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <span>{t('users.title')}</span>
              {isBusy && <Loader2 className="w-4 h-4 animate-spin text-[#0d9488]" />}
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {t('users.subtitle')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {/* Universal Search (Left) */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={t('users.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 transition-all shadow-xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto justify-end">
              {/* Single Unified All-in-One Filter */}
              <CustomSelect
                value={unifiedFilter}
                onChange={(val) => {
                  setUnifiedFilter(val);
                  setCurrentPage(1);
                }}
                title="All-in-One Filter"
                className="w-full sm:w-auto sm:min-w-[190px]"
                options={[
                  { value: 'all', label: `${t('users.allAssociates')} (${associates.length})` },
                  { value: 'STATUS_ACTIVE', label: t('users.activeMembers'), group: t('users.accountKycStatus') },
                  { value: 'STATUS_INACTIVE', label: t('users.inactiveMembers'), group: t('users.accountKycStatus') },
                  { value: 'KYC_VERIFIED', label: t('users.kycVerified'), group: t('users.accountKycStatus') },
                  { value: 'KYC_PENDING', label: t('users.kycPending'), group: t('users.accountKycStatus') },
                  ...ranksList.map((r) => ({
                    value: `RANK_${r}`,
                    label: r,
                    group: t('users.leadershipRanks')
                  }))
                ]}
              />

              <button
                type="button"
                onClick={() => setCurrentTab('register-user')}
                className="px-3.5 py-2 text-xs font-bold bg-[#04433d] hover:bg-[#065f56] text-white rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer w-full sm:w-auto"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {t('users.registerUser')}
              </button>
            </div>
          </div>
        </div>

        {/* Associates Table Container */}
        <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
          <div ref={tableContainerRef} className="table-responsive-clean w-full min-w-0">
            <table className="admin-table w-full min-w-[960px]">
              <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="w-12 text-center whitespace-nowrap">{tr('SR. NO')}</th>
                  <th className="w-[12%] whitespace-nowrap">{t('users.colUserId')}</th>
                  <th className="w-[20%] whitespace-nowrap">{t('users.colAssociate')}</th>
                  <th className="w-[14%] whitespace-nowrap">{t('users.colPassword')}</th>
                  <th className="w-[13%] whitespace-nowrap">{t('users.colRank')}</th>
                  <th className="w-[16%] whitespace-nowrap">{tr('Ref ID')}</th>
                  <th className="text-center w-[11%] whitespace-nowrap">{tr('Directs / Indirects')}</th>
                  <th className="text-center w-[9%] whitespace-nowrap">{tr('Status')}</th>
                  <th className="text-center w-[10%] whitespace-nowrap">{t('users.colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                {paginatedAssociates.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-charcoal-400">
                      <Users className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                      <p className="font-semibold text-charcoal-600">{tr('No users found matching criteria')}</p>
                      <p className="text-[11px] text-charcoal-400 mt-0.5">{tr('Try clearing search or filter options')}</p>
                    </td>
                  </tr>
                ) : (
                  paginatedAssociates.map((assoc, idx) => {
                    const sponsorMatch = assoc.sponsorId
                      ? associates.find(
                        a =>
                          String(a.dbId) === String(assoc.sponsorId) ||
                          a.id === assoc.sponsorId ||
                          a.referralCode === assoc.sponsorId
                      )
                      : undefined;
                    const refIdDisplay =
                      sponsorMatch?.referralCode || sponsorMatch?.id || assoc.sponsorId || '—';

                    return (
                      <tr key={assoc.id} className="hover:bg-white/60 transition-colors">
                        {/* Sr No */}
                        <td className="py-2.5 px-2 text-center font-mono text-charcoal-500 text-[11px]">
                          {(currentPage - 1) * itemsPerPage + idx + 1}
                        </td>

                        {/* User ID */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <span className="font-mono text-[11px] font-bold bg-teal-50 text-[#04433d] px-2 py-1 rounded-lg border border-teal-200/80 inline-block">
                            {assoc.id}
                          </span>
                        </td>

                        {/* Associate Info */}
                        <td className="py-2.5 px-2.5 text-center">
                          <div className="min-w-0">
                            <span className="font-bold text-charcoal-900 truncate block">{assoc.name}</span>
                            {assoc.phone && (
                              <span className="text-[10px] text-slate-500 font-mono block">{assoc.phone}</span>
                            )}
                          </div>
                        </td>



                        {/* Password */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <span className="font-mono text-[11px] font-bold text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80 inline-block">
                            {assoc.password && assoc.password.trim() !== '' ? assoc.password : ''}
                          </span>
                        </td>

                        {/* Rank / Level */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          {(() => {
                            const hasTeam = (assoc.directCount || 0) > 0 || (assoc.teamSize || 0) > 0;
                            const effectiveRank: RankType = hasTeam ? assoc.rank : 'Registered Associate';
                            const rankLabel = effectiveRank === 'Registered Associate' ? tr('Unranked') : effectiveRank;
                            const rankLevel = getRankLevel(effectiveRank);
                            return (
                              <div className="inline-flex items-center justify-center gap-1.5">
                                <span
                                  className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-2xs ${getRankBadgeClass(
                                    effectiveRank
                                  )}`}
                                >
                                  {rankLabel}
                                </span>
                                <span className="text-charcoal-300 font-bold">/</span>
                                <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                  L{rankLevel}
                                </span>
                              </div>
                            );
                          })()}
                        </td>

                        {/* Ref ID */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <span className="font-mono text-[11px] font-bold text-charcoal-800 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80 inline-block">
                            {refIdDisplay}
                          </span>
                        </td>

                        {/* Directs / Team */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 bg-charcoal-50/70 px-2 py-0.5 rounded-lg border border-charcoal-200/50 text-[11px] font-bold text-charcoal-700">
                            <span className="text-royal-700">{assoc.directCount} {t('users.directs')}</span>
                            <span className="text-charcoal-300">/</span>
                            <span className="text-charcoal-600">{assoc.teamSize} {t('users.team')}</span>
                          </div>
                        </td>

                        {/* Status (Active / Inactive) */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          {Boolean(assoc.isActivated || assoc.status === 'ACTIVE') ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              {tr('Active')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              {tr('Inactive')}
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIsAssociateEditMode(true);
                                setSelectedAssociate(assoc);
                              }}
                              className="px-2.5 py-1 rounded-xl text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              title={`Edit ${assoc.name} & Password`}
                            >
                              <Edit2 className="w-3 h-3 text-amber-700" />
                              <span>{t('common.edit')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsAssociateEditMode(false);
                                setSelectedAssociate(assoc);
                              }}
                              className="px-2.5 py-1 rounded-xl text-xs font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              title={`Manage ${assoc.name}`}
                            >
                              <Eye className="w-3.5 h-3.5 text-[#0d9488]" />
                              <span>{t('users.manage')}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <TablePagination
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={filteredAssociates.length}
            itemLabel={t('users.itemLabel')}
          />
        </div>
      </div >

      {/* Register User Modal */}
      < RegisterAssociateModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

      {/* Delete User Confirmation Card Modal */}
      {
        associateToDelete && (
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isDeletingUser) setAssociateToDelete(null);
            }}
          >
            <div
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-rose-600">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                  <h3 className="font-bold text-slate-900 text-base">Delete User Confirmation</h3>
                </div>
                <button
                  type="button"
                  onClick={() => !isDeletingUser && setAssociateToDelete(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 text-center">
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
                  <Trash2 className="w-7 h-7" />
                </div>
                <h4 className="text-base font-black text-slate-900">Are you sure you want to delete this user?</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  User <strong className="text-slate-900">{associateToDelete.name}</strong> will be permanently removed from the system. This action cannot be undone.
                </p>

                <div className="flex items-center gap-3 pt-5">
                  <button
                    type="button"
                    onClick={() => setAssociateToDelete(null)}
                    disabled={isDeletingUser}
                    className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingUser}
                    onClick={async () => {
                      setIsDeletingUser(true);
                      try {
                        const ok = await deleteAssociate(associateToDelete.id);
                        if (ok) setAssociateToDelete(null);
                      } finally {
                        setIsDeletingUser(false);
                      }
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700 shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isDeletingUser ? 'Deleting...' : 'Confirm Delete'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};
