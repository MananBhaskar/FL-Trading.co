'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Palmtree,
  CheckCircle,
  XCircle,
  Plane,
  Search,
  RefreshCw,
  Ticket,
  Edit2,
  X,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourClaim } from '../types';
import { TablePagination } from './TablePagination';

const generateDefaultVoucher = () => `SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`;

export const TourClaimsSection: React.FC = () => {
  const {
    tourClaims,
    isTourClaimsLoading,
    refreshTourClaims,
    approveTourClaim,
    rejectTourClaim,
    tr
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CLAIMED' | 'APPROVED' | 'REJECTED'>('ALL');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Approve / Edit Voucher Modal State
  const [approvingClaim, setApprovingClaim] = useState<TourClaim | null>(null);
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [approvalNotesInput, setApprovalNotesInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reject Modal State
  const [rejectingClaim, setRejectingClaim] = useState<TourClaim | null>(null);
  const [rejectNotesInput, setRejectNotesInput] = useState('');
  const [rejectError, setRejectError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setApprovingClaim(null);
        setRejectingClaim(null);
      }
    };
    if (approvingClaim || rejectingClaim) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [approvingClaim, rejectingClaim]);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tourClaims || []).filter((c) => {
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'APPROVED'
          ? c.status === 'APPROVED' || c.status === 'DISPATCHED'
          : c.status === statusFilter);
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        c.memberName.toLowerCase().includes(q) ||
        c.memberCode.toLowerCase().includes(q) ||
        (c.mobile || '').toLowerCase().includes(q) ||
        c.destination.toLowerCase().includes(q) ||
        (c.voucherCode || '').toLowerCase().includes(q)
      );
    });
  }, [tourClaims, search, statusFilter]);

  const paginatedClaims = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredClaims.slice(start, start + perPage);
  }, [filteredClaims, page, perPage]);

  const openApproveModal = (claim: TourClaim) => {
    setApprovingClaim(claim);
    setVoucherCodeInput(claim.voucherCode || generateDefaultVoucher());
    setApprovalNotesInput(claim.adminNotes || '');
  };

  const handleApproveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingClaim || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const ok = await approveTourClaim(approvingClaim.id, {
        voucherCode: voucherCodeInput.trim() || undefined,
        notes: approvalNotesInput.trim() || undefined
      });
      if (ok) {
        setApprovingClaim(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const openRejectModal = (claim: TourClaim) => {
    setRejectingClaim(claim);
    setRejectNotesInput('');
    setRejectError('');
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingClaim || isSubmitting) return;
    const notes = rejectNotesInput.trim();
    if (!notes) {
      setRejectError('Please enter a reason for rejecting this tour claim.');
      return;
    }
    setRejectError('');
    setIsSubmitting(true);
    try {
      const ok = await rejectTourClaim(rejectingClaim.id, notes);
      if (ok) {
        setRejectingClaim(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pt-2 min-w-0 max-w-full">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={tr('Search by member, code, destination, or voucher...')}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setPage(1);
            }}
            className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] outline-none font-bold text-slate-700 cursor-pointer shadow-xs"
          >
            <option value="ALL">{tr('All Claims')} ({tourClaims.length})</option>
            <option value="CLAIMED">{tr('Pending Approval')}</option>
            <option value="APPROVED">{tr('Approved / Dispatched')}</option>
            <option value="REJECTED">{tr('Rejected')}</option>
          </select>

          <button
            type="button"
            onClick={() => void refreshTourClaims()}
            disabled={isTourClaimsLoading}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 cursor-pointer flex items-center gap-1.5 shadow-xs disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTourClaimsLoading ? 'animate-spin' : ''}`} />
            <span>{tr('Refresh')}</span>
          </button>
        </div>
      </div>

      {/* Claims Table */}
      <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
        <div className="table-responsive-clean w-full min-w-0">
          <table className="admin-table w-full min-w-[780px]">
            <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="w-[22%] text-left whitespace-nowrap">{tr('Member')}</th>
                <th className="w-[22%] text-left whitespace-nowrap">{tr('Tour & Required Rank')}</th>
                <th className="w-[22%] text-left whitespace-nowrap">{tr('Travel Notes & Claimed')}</th>
                <th className="w-[16%] text-center whitespace-nowrap">{tr('Status & Voucher')}</th>
                <th className="w-[18%] text-right whitespace-nowrap">{tr('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {paginatedClaims.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-charcoal-400">
                    <Plane className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">
                      {isTourClaimsLoading ? tr('Loading...') : tr('No tour claim requests found')}
                    </p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">
                      Incoming &ldquo;Claim Now&rdquo; requests from Ruby+ rank members appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedClaims.map((claim) => {
                  const isApproved = claim.status === 'APPROVED' || claim.status === 'DISPATCHED';
                  const isRejected = claim.status === 'REJECTED';
                  return (
                    <tr key={claim.id} className="hover:bg-white/60 transition-colors">
                      <td className="py-2.5 px-3 text-left">
                        <p className="font-bold text-charcoal-900 text-xs">{claim.memberName}</p>
                        <p className="font-mono text-[10px] text-royal-700 font-semibold">
                          {claim.memberCode}
                          {claim.mobile ? ` • ${claim.mobile}` : ''}
                        </p>
                      </td>

                      <td className="py-2.5 px-3 text-left">
                        <p className="font-bold text-charcoal-900 text-xs flex items-center gap-1">
                          <Palmtree className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span>{claim.destination}</span>
                        </p>
                        <p className="text-[10px] text-charcoal-500 mt-0.5">
                          {claim.duration} • <span className="font-bold text-teal-700">{claim.requiredRank}</span>
                        </p>
                      </td>

                      <td className="py-2.5 px-3 text-left">
                        <p className="text-[11px] text-charcoal-700 line-clamp-2" title={claim.dispatchNotes || ''}>
                          {claim.dispatchNotes || '—'}
                        </p>
                        {claim.claimedAt && (
                          <p className="text-[10px] text-charcoal-400 mt-0.5">Claimed: {claim.claimedAt}</p>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                            isApproved
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : isRejected
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {claim.status === 'CLAIMED'
                            ? tr('Pending Approval')
                            : isApproved
                            ? tr('Approved')
                            : tr('Rejected')}
                        </span>
                        {claim.voucherCode && (
                          <p className="font-mono text-[10px] text-royal-700 font-bold mt-0.5">
                            {claim.voucherCode}
                          </p>
                        )}
                        {isApproved && claim.approvedAt && (
                          <p className="text-[9px] text-charcoal-500 mt-0.5">{claim.approvedAt}</p>
                        )}
                        {claim.adminNotes && (
                          <p className="text-[9px] text-charcoal-500 mt-0.5 max-w-[160px] mx-auto truncate" title={claim.adminNotes}>
                            {claim.adminNotes}
                          </p>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {claim.status === 'CLAIMED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => openApproveModal(claim)}
                                className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 border border-emerald-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>{tr('Approve & Grant Access')}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openRejectModal(claim)}
                                className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>{tr('Reject')}</span>
                              </button>
                            </>
                          )}

                          {isApproved && (
                            <button
                              type="button"
                              onClick={() => openApproveModal(claim)}
                              className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>{tr('Edit Voucher')}</span>
                            </button>
                          )}

                          {isRejected && (
                            <span className="text-[11px] font-semibold text-rose-600">{tr('Rejected')}</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={page}
          setCurrentPage={setPage}
          itemsPerPage={perPage}
          setItemsPerPage={setPerPage}
          totalItems={filteredClaims.length}
          itemLabel="Tour Claims"
        />
      </div>

      {/* Approve / Edit Voucher Modal */}
      {approvingClaim && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setApprovingClaim(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#0d9488]" />
                <span>
                  {approvingClaim.status === 'CLAIMED'
                    ? 'Approve Tour Claim & Grant Access'
                    : 'Update Voucher & Travel Notes'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setApprovingClaim(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Member: <strong>{approvingClaim.memberName}</strong> ({approvingClaim.memberCode}) •{' '}
              <strong>{approvingClaim.destination}</strong>
            </p>

            <form onSubmit={handleApproveSubmit} className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Voucher Code (Optional)</label>
                  <button
                    type="button"
                    onClick={() => setVoucherCodeInput(generateDefaultVoucher())}
                    className="text-[11px] font-bold text-[#0d9488] hover:underline cursor-pointer"
                  >
                    Auto-generate
                  </button>
                </div>
                <input
                  type="text"
                  value={voucherCodeInput}
                  onChange={(e) => setVoucherCodeInput(e.target.value)}
                  placeholder="e.g. SSH-TRV-4821"
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Travel Desk / Approval Notes
                </label>
                <textarea
                  rows={3}
                  value={approvalNotesInput}
                  onChange={(e) => setApprovalNotesInput(e.target.value)}
                  placeholder="e.g. Travel desk contact, itinerary link, or batch dates..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setApprovingClaim(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-60 flex items-center gap-1.5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {approvingClaim.status === 'CLAIMED' ? 'Approve & Grant Access' : 'Save Changes'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Tour Claim Modal */}
      {rejectingClaim && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRejectingClaim(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-rose-700 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                <span>Reject Tour Claim</span>
              </h3>
              <button
                type="button"
                onClick={() => setRejectingClaim(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Rejecting claim for <strong>{rejectingClaim.memberName}</strong> ({rejectingClaim.destination}).
            </p>

            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Rejection Reason / Notes <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={rejectNotesInput}
                  onChange={(e) => {
                    setRejectError('');
                    setRejectNotesInput(e.target.value);
                  }}
                  placeholder="Enter reason for rejection..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none transition-all shadow-xs"
                  required
                />
                {rejectError && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{rejectError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setRejectingClaim(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-60 flex items-center gap-1.5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Reject</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
