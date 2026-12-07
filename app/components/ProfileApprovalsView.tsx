'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  UserCheck,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  User,
  X,
  Loader2,
  AlertCircle,
  Building2,
  CreditCard
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ProfileChangeRequest } from '../types';
import { TablePagination } from './TablePagination';

export const ProfileApprovalsView: React.FC = () => {
  const {
    associates,
    refreshMembers,
    profileRequests,
    isProfileRequestsLoading,
    profileRequestsApiConnected,
    refreshProfileRequests,
    approveProfileRequest,
    rejectProfileRequest,
    tr
  } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ProfileChangeRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    void refreshProfileRequests();
    if (associates.length === 0) {
      void refreshMembers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processingId) {
        setRejectTarget(null);
      }
    };
    if (rejectTarget) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rejectTarget, processingId]);

  const counts = useMemo(() => {
    const pending = profileRequests.filter(r => r.status === 'PENDING_APPROVAL').length;
    const approved = profileRequests.filter(r => r.status === 'APPROVED').length;
    const rejected = profileRequests.filter(r => r.status === 'REJECTED').length;
    return { pending, approved, rejected, total: profileRequests.length };
  }, [profileRequests]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return profileRequests.filter(req => {
      const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
      const matchesSearch =
        !q ||
        req.id.toLowerCase().includes(q) ||
        req.memberId.toLowerCase().includes(q) ||
        req.memberName.toLowerCase().includes(q) ||
        req.reason.toLowerCase().includes(q) ||
        req.requestedChanges.name.toLowerCase().includes(q) ||
        req.requestedChanges.phone.includes(searchTerm.trim()) ||
        (req.requestedChanges.address?.city || '').toLowerCase().includes(q) ||
        (req.requestedChanges.bankDetails?.bankName || '').toLowerCase().includes(q) ||
        (req.requestedChanges.bankDetails?.account || '').toLowerCase().includes(q) ||
        (req.requestedChanges.bankDetails?.ifsc || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [profileRequests, searchTerm, statusFilter]);

  const paginatedRequests = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRequests.slice(start, start + itemsPerPage);
  }, [filteredRequests, currentPage, itemsPerPage]);

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAddress = (addr?: ProfileChangeRequest['currentData']['address']) => {
    if (!addr) return 'N/A';
    const parts = [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'N/A';
  };

  const handleApprove = async (req: ProfileChangeRequest) => {
    if (processingId) return;
    setProcessingId(req.id);
    try {
      await approveProfileRequest(req.id);
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || processingId) return;
    setProcessingId(rejectTarget.id);
    try {
      const ok = await rejectProfileRequest(rejectTarget.id, rejectReason.trim() || undefined);
      if (ok) {
        setRejectTarget(null);
        setRejectReason('');
      }
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Top Status KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            setStatusFilter(prev => prev === 'PENDING_APPROVAL' ? 'ALL' : 'PENDING_APPROVAL');
            setCurrentPage(1);
          }}
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border shadow-sm text-left transition-all cursor-pointer ${
            statusFilter === 'PENDING_APPROVAL'
              ? 'bg-amber-50/70 border-amber-400 ring-2 ring-amber-400/30'
              : 'bg-white border-slate-200/90 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{tr('Pending Requests')}</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-700 mt-2">{counts.pending}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {statusFilter === 'PENDING_APPROVAL' ? tr('Pending') : tr('Awaiting admin review & approval')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter(prev => prev === 'APPROVED' ? 'ALL' : 'APPROVED');
            setCurrentPage(1);
          }}
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border shadow-sm text-left transition-all cursor-pointer ${
            statusFilter === 'APPROVED'
              ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-400/30'
              : 'bg-white border-slate-200/90 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{tr('Approved Edits')}</span>
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">{counts.approved}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {statusFilter === 'APPROVED' ? tr('Approved') : tr('Synced to user profiles')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter(prev => prev === 'REJECTED' ? 'ALL' : 'REJECTED');
            setCurrentPage(1);
          }}
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border shadow-sm text-left transition-all cursor-pointer ${
            statusFilter === 'REJECTED'
              ? 'bg-rose-50/70 border-rose-400 ring-2 ring-rose-400/30'
              : 'bg-white border-slate-200/90 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{tr('Rejected Edits')}</span>
            <XCircle className="w-5 h-5 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-700 mt-2">{counts.rejected}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {statusFilter === 'REJECTED' ? tr('Rejected') : tr('Returned with admin remarks')}
          </p>
        </button>
      </div>

      {/* Main Profile Change Requests Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-200/80">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#0d9488] shrink-0" />
                <span>{tr('Profile Edit Approval Queue')}</span>
                {isProfileRequestsLoading && <Loader2 className="w-4 h-4 animate-spin text-[#0d9488]" />}
              </h3>
            </div>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {tr('Review profile correction requests submitted by users from the member website before updating live records.')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={tr('Search user, ID, reason...')}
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

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED');
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488] transition-all shadow-xs cursor-pointer whitespace-nowrap"
            >
              <option value="ALL">{tr('All Requests')} ({counts.total})</option>
              <option value="PENDING_APPROVAL">{tr('Pending')} ({counts.pending})</option>
              <option value="APPROVED">{tr('Approved')} ({counts.approved})</option>
              <option value="REJECTED">{tr('Rejected')} ({counts.rejected})</option>
            </select>
          </div>
        </div>

        {!profileRequestsApiConnected && !isProfileRequestsLoading && (
          <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Backend endpoint <code className="font-mono font-semibold">/api/admin/profile-requests</code> is not live yet — showing local preview queue until deployed.
            </span>
          </div>
        )}

        {/* Requests List */}
        {paginatedRequests.length === 0 ? (
          <div className="min-h-[260px] flex flex-col items-center justify-center p-6 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <UserCheck className="w-10 h-10 mx-auto mb-2 text-slate-400" />
            <p className="font-bold text-slate-700 text-sm">
              {searchTerm
                ? `No requests matching "${searchTerm}"`
                : statusFilter !== 'ALL'
                  ? `No ${statusFilter === 'PENDING_APPROVAL' ? 'pending' : statusFilter.toLowerCase()} profile edit requests`
                  : tr('No profile edit requests found')}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Try resetting the search or status filters to see all approval requests.'
                : "Requests submitted from the user website's My Profile page appear here."}
            </p>
            {(searchTerm || statusFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('ALL');
                  setCurrentPage(1);
                }}
                className="mt-3 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#04433d] bg-white border border-teal-200 hover:bg-teal-50 cursor-pointer shadow-xs transition-colors"
              >
                {tr('Clear Filters & View All')}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedRequests.map(req => {
              const matchedAssociate = associates.find(
                a =>
                  (req.userId !== undefined && a.dbId === req.userId) ||
                  (req.memberCode && (a.referralCode === req.memberCode || a.id === req.memberCode)) ||
                  (req.memberId && (a.id === req.memberId || a.referralCode === req.memberId || String(a.dbId) === req.memberId))
              );

              const effectiveCurrentData = {
                name: req.currentData?.name || matchedAssociate?.name || req.memberName || '',
                phone: req.currentData?.phone || matchedAssociate?.phone || '',
                email: req.currentData?.email || matchedAssociate?.email || '',
                address: {
                  street: req.currentData?.address?.street || '',
                  city: req.currentData?.address?.city || matchedAssociate?.city || '',
                  state: req.currentData?.address?.state || matchedAssociate?.state || '',
                  pincode: req.currentData?.address?.pincode || ''
                },
                bankDetails: {
                  bankName: req.currentData?.bankDetails?.bankName || matchedAssociate?.bankDetails?.bankName || '',
                  account: req.currentData?.bankDetails?.account || matchedAssociate?.bankDetails?.account || '',
                  ifsc: req.currentData?.bankDetails?.ifsc || matchedAssociate?.bankDetails?.ifsc || '',
                  holderName:
                    req.currentData?.bankDetails?.holderName ||
                    matchedAssociate?.bankDetails?.holderName ||
                    matchedAssociate?.name ||
                    req.memberName ||
                    '',
                  upi: req.currentData?.bankDetails?.upi || matchedAssociate?.bankDetails?.upi || ''
                }
              };

              const nameChanged = effectiveCurrentData.name !== req.requestedChanges.name;
              const phoneChanged = effectiveCurrentData.phone !== req.requestedChanges.phone;
              const emailChanged = effectiveCurrentData.email !== req.requestedChanges.email;
              const oldAddr = formatAddress(effectiveCurrentData.address);
              const newAddr = formatAddress(req.requestedChanges.address);
              const addrChanged = oldAddr !== newAddr;

              const oldBank = effectiveCurrentData.bankDetails;
              const newBank = req.requestedChanges?.bankDetails;
              const isBankReq = req.type === 'BANK' || req.id.startsWith('REQ-BANK-') || Boolean(newBank);

              const bankNameChanged = Boolean(newBank && newBank.bankName !== oldBank?.bankName);
              const accountChanged = Boolean(newBank && newBank.account !== oldBank?.account);
              const ifscChanged = Boolean(newBank && newBank.ifsc !== oldBank?.ifsc);
              const holderChanged = Boolean(newBank && newBank.holderName !== oldBank?.holderName);
              const upiChanged = Boolean(newBank && newBank.upi !== oldBank?.upi);

              return (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-5 shadow-xs space-y-3 sm:space-y-4 hover:border-teal-300 transition-colors min-w-0 max-w-full"
                >
                  {/* Top Meta Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                        {req.id}
                      </span>
                      <span className="text-sm font-black text-slate-900">{req.memberName}</span>
                      <span className="font-mono text-[11px] font-bold text-[#04433d] bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                        {req.memberCode || req.memberId}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${
                          isBankReq
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isBankReq ? 'Bank Change' : 'Profile Change'}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                          req.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : req.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                        }`}
                      >
                        {req.status === 'PENDING_APPROVAL'
                          ? 'Pending Approval'
                          : req.status === 'APPROVED'
                            ? 'Approved'
                            : 'Rejected'}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 font-medium">
                      Submitted: <strong className="text-slate-700">{formatTimestamp(req.submittedAt)}</strong>
                    </div>
                  </div>

                  {/* Diff Comparison Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Current Snapshot */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        {isBankReq ? 'Current Bank & Account Data' : 'Current Profile Data'}
                      </p>

                      {isBankReq ? (
                        <>
                          <div className="flex items-center gap-2 text-slate-700">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>Bank: <strong>{oldBank?.bankName || 'Not Configured'}</strong></span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>Holder: <strong>{oldBank?.holderName || effectiveCurrentData.name || '—'}</strong></span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700">
                            <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-mono">
                              A/C: {oldBank?.account ? (oldBank.account.length > 4 ? '•••• ' + oldBank.account.slice(-4) + ' (' + oldBank.account + ')' : oldBank.account) : 'Not Registered'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-mono">IFSC: {oldBank?.ifsc || '—'}</span>
                          </div>
                          {oldBank?.upi && (
                            <div className="flex items-center gap-2 text-slate-700">
                              <span className="w-3.5 h-3.5 text-slate-400 font-bold text-center shrink-0">₹</span>
                              <span className="font-mono">UPI: {oldBank.upi}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 text-slate-700">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{effectiveCurrentData.name || '—'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700">
                            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{effectiveCurrentData.phone || '—'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700">
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{effectiveCurrentData.email || '—'}</span>
                          </div>
                          <div className="flex items-start gap-2 text-slate-700">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{oldAddr}</span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Requested Changes */}
                    <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-200 space-y-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#04433d] flex items-center gap-1">
                        {isBankReq ? 'Requested Bank Details' : 'Requested Profile Changes'} <ArrowRight className="w-3 h-3" />
                      </p>

                      {isBankReq && newBank ? (
                        <>
                          <div className={`flex items-center gap-2 ${bankNameChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <Building2 className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span>Bank: <strong>{newBank.bankName || '—'}</strong></span>
                            {bankNameChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          <div className={`flex items-center gap-2 ${holderChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <User className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span>Holder: <strong>{newBank.holderName || req.requestedChanges.name || '—'}</strong></span>
                            {holderChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          <div className={`flex items-center gap-2 ${accountChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <CreditCard className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span className="font-mono">A/C: {newBank.account ? (newBank.account.length > 4 ? '•••• ' + newBank.account.slice(-4) + ' (' + newBank.account + ')' : newBank.account) : '—'}</span>
                            {accountChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          <div className={`flex items-center gap-2 ${ifscChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <Building2 className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span className="font-mono">IFSC: {newBank.ifsc || '—'}</span>
                            {ifscChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          {newBank.upi && (
                            <div className={`flex items-center gap-2 ${upiChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                              <span className="w-3.5 h-3.5 text-[#0d9488] font-bold text-center shrink-0">₹</span>
                              <span className="font-mono">UPI: {newBank.upi}</span>
                              {upiChanged && (
                                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                  Edited
                                </span>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className={`flex items-center gap-2 ${nameChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <User className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span>{req.requestedChanges.name || '—'}</span>
                            {nameChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          <div className={`flex items-center gap-2 ${phoneChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <Phone className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span>{req.requestedChanges.phone || '—'}</span>
                            {phoneChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          <div className={`flex items-center gap-2 ${emailChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <Mail className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span className="truncate">{req.requestedChanges.email || '—'}</span>
                            {emailChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d]">
                                Edited
                              </span>
                            )}
                          </div>
                          <div className={`flex items-start gap-2 ${addrChanged ? 'font-bold text-teal-900' : 'text-slate-600'}`}>
                            <MapPin className="w-3.5 h-3.5 text-[#0d9488] shrink-0 mt-0.5" />
                            <span>{newAddr}</span>
                            {addrChanged && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-teal-200/70 text-[#04433d] shrink-0">
                                Edited
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Reason & Actions Footer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="text-xs text-slate-600">
                      <span className="font-bold text-slate-800">User Reason:</span> {req.reason || 'Profile correction requested'}
                      {req.status === 'REJECTED' && req.rejectionReason && (
                        <p className="text-rose-700 font-semibold mt-1">
                          Rejection Remark: {req.rejectionReason}
                        </p>
                      )}
                    </div>

                    {req.status === 'PENDING_APPROVAL' ? (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
                        <button
                          type="button"
                          disabled={processingId === req.id}
                          onClick={() => {
                            setRejectTarget(req);
                            setRejectReason('');
                          }}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 w-full sm:w-auto"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={processingId === req.id}
                          onClick={() => handleApprove(req)}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#04433d] hover:bg-[#065f56] shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all disabled:opacity-60 w-full sm:w-auto"
                        >
                          <CheckCircle className="w-4 h-4" />
                          {processingId === req.id ? 'Processing...' : (isBankReq ? 'Approve & Update Bank' : 'Approve & Update Profile')}
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500">
                        {req.reviewedBy ? `Reviewed by ${req.reviewedBy}` : 'Processed'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <TablePagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          itemsPerPage={itemsPerPage}
          setItemsPerPage={setItemsPerPage}
          totalItems={filteredRequests.length}
          itemLabel="Requests"
        />
      </div>

      {/* Reject Profile Change Request Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => !processingId && setRejectTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                Reject Profile Edit — {rejectTarget.memberName}
              </h3>
              <button
                type="button"
                onClick={() => !processingId && setRejectTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">
                Request <strong className="font-mono">{rejectTarget.id}</strong> ({rejectTarget.memberCode || rejectTarget.memberId})
              </p>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Rejection Reason (shown to user on website):
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Mobile number must match registered ID details"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  disabled={Boolean(processingId)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={Boolean(processingId)}
                  onClick={handleConfirmReject}
                  className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {processingId ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
