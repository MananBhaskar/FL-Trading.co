'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  RefreshCw,
  CheckCircle,
  Clock,
  Phone,
  Mail,
  Trash2,
  Eye,
  X,
  AlertTriangle,
  Loader2,
  UserCheck
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ContactQuery } from '../types';
import { TablePagination } from './TablePagination';

export const QueriesView: React.FC = () => {
  const {
    queries,
    isQueriesLoading,
    queriesApiConnected,
    refreshQueries,
    updateQueryStatus,
    deleteQuery,
    tr
  } = useAdmin();

  useEffect(() => {
    void refreshQueries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [selectedQuery, setSelectedQuery] = useState<ContactQuery | null>(null);
  const [notesInput, setNotesInput] = useState('');
  const [nextStatus, setNextStatus] = useState<ContactQuery['status']>('RESOLVED');
  const [isUpdating, setIsUpdating] = useState(false);

  const [queryToDelete, setQueryToDelete] = useState<ContactQuery | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedQuery(null);
        setQueryToDelete(null);
      }
    };
    if (selectedQuery || queryToDelete) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedQuery, queryToDelete]);

  const filteredQueries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (queries || []).filter((item) => {
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.associateId || '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [queries, search, statusFilter]);

  const paginatedQueries = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredQueries.slice(start, start + perPage);
  }, [filteredQueries, page, perPage]);

  const pendingCount = queries.filter((q) => q.status === 'PENDING').length;
  const inProgressCount = queries.filter((q) => q.status === 'IN_PROGRESS').length;
  const resolvedCount = queries.filter((q) => q.status === 'RESOLVED').length;

  const openDetailModal = (q: ContactQuery) => {
    setSelectedQuery(q);
    setNotesInput(q.adminNotes || '');
    setNextStatus(q.status === 'PENDING' ? 'RESOLVED' : q.status);
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuery || isUpdating) return;
    setIsUpdating(true);
    try {
      const ok = await updateQueryStatus(selectedQuery.id, nextStatus, notesInput.trim() || undefined);
      if (ok) {
        setSelectedQuery(null);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Main Queries Ledger Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-teal-600 shrink-0" />
              <span>{tr('Website Contact & Support Queries')}</span>
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {tr('Inquiries submitted from the public Contact Us page (/contact).')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshQueries()}
            disabled={isQueriesLoading}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 cursor-pointer flex items-center gap-1.5 shadow-xs disabled:opacity-60 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isQueriesLoading ? 'animate-spin' : ''}`} />
            <span>{tr('Refresh')}</span>
          </button>
        </div>

        {!queriesApiConnected && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              Backend endpoint <code className="font-mono font-bold">/api/admin/contact</code> is not live yet — incoming inquiries will appear automatically once deployed.
            </span>
          </div>
        )}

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
              placeholder={tr('Search by name, phone, email, category, or message...')}
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setPage(1);
            }}
            className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] outline-none font-bold text-slate-700 cursor-pointer shadow-xs w-full sm:w-auto min-w-[180px]"
          >
            <option value="ALL">All Queries ({queries.length})</option>
            <option value="PENDING">Pending ({pendingCount})</option>
            <option value="IN_PROGRESS">In Progress ({inProgressCount})</option>
            <option value="RESOLVED">Resolved ({resolvedCount})</option>
          </select>
        </div>

        {/* Table */}
        <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
          <div className="table-responsive-clean w-full min-w-0">
            <table className="admin-table w-full min-w-[820px]">
              <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="w-[20%] text-left whitespace-nowrap">Sender</th>
                  <th className="w-[20%] text-left whitespace-nowrap">Contact Details</th>
                  <th className="w-[15%] text-left whitespace-nowrap">Category</th>
                  <th className="w-[25%] text-left whitespace-nowrap">Message</th>
                  <th className="w-[10%] text-center whitespace-nowrap">Status</th>
                  <th className="w-[10%] text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                {paginatedQueries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-charcoal-400">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                      <p className="font-semibold text-charcoal-600">
                        {isQueriesLoading ? 'Loading contact queries...' : 'No contact queries found'}
                      </p>
                      <p className="text-[11px] text-charcoal-400 mt-0.5">
                        Queries submitted via the Contact Us form on the website will appear here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedQueries.map((q) => (
                    <tr key={q.id} className="hover:bg-white/60 transition-colors">
                      <td className="py-2.5 px-3 text-left">
                        <p className="font-bold text-charcoal-900 text-xs">{q.name}</p>
                        {q.associateId && (
                          <p className="font-mono text-[10px] text-royal-700 font-semibold">
                            ID: {q.associateId}
                          </p>
                        )}
                        {q.createdAt && (
                          <p className="text-[10px] text-charcoal-400 mt-0.5">{q.createdAt}</p>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-left">
                        {q.phone && (
                          <p className="text-[11px] text-charcoal-800 flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-teal-600 shrink-0" />
                            <span>{q.phone}</span>
                          </p>
                        )}
                        {q.email && (
                          <p className="text-[11px] text-charcoal-600 flex items-center gap-1 mt-0.5 truncate max-w-[200px]" title={q.email}>
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{q.email}</span>
                          </p>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-left whitespace-nowrap">
                        <span className="inline-block text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                          {q.category}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-left">
                        <p className="text-xs text-charcoal-800 line-clamp-2 max-w-[280px]" title={q.message}>
                          {q.message || '—'}
                        </p>
                        {q.adminNotes && (
                          <p className="text-[10px] text-teal-700 mt-0.5 truncate max-w-[280px]" title={q.adminNotes}>
                            Note: {q.adminNotes}
                          </p>
                        )}
                      </td>

                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                            q.status === 'RESOLVED'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : q.status === 'IN_PROGRESS'
                              ? 'bg-blue-100 text-blue-800 border-blue-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {q.status === 'IN_PROGRESS'
                            ? 'In Progress'
                            : q.status === 'RESOLVED'
                            ? 'Resolved'
                            : 'Pending'}
                        </span>
                      </td>

                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => openDetailModal(q)}
                            className="px-2 py-1 rounded-xl text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200/80 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                            title="View & Update Query"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setQueryToDelete(q)}
                            className="px-2 py-1 rounded-xl text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
                            title="Delete Query"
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

          <TablePagination
            currentPage={page}
            setCurrentPage={setPage}
            itemsPerPage={perPage}
            setItemsPerPage={setPerPage}
            totalItems={filteredQueries.length}
            itemLabel="Queries"
          />
        </div>
      </div>

      {/* View & Update Query Modal */}
      {selectedQuery && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedQuery(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#0d9488]" />
                <span>Query Details</span>
              </h3>
              <button
                type="button"
                onClick={() => setSelectedQuery(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900 text-sm">{selectedQuery.name}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                  {selectedQuery.category}
                </span>
              </div>
              <div className="flex flex-wrap gap-4 text-slate-600">
                {selectedQuery.phone && <span>Phone: <strong className="font-mono">{selectedQuery.phone}</strong></span>}
                {selectedQuery.email && <span>Email: <strong>{selectedQuery.email}</strong></span>}
                {selectedQuery.associateId && <span>Associate ID: <strong className="font-mono">{selectedQuery.associateId}</strong></span>}
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-[11px] font-bold text-slate-500 uppercase mb-1">Message</p>
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{selectedQuery.message}</p>
              </div>
            </div>

            <form onSubmit={handleSaveStatus} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Status</label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as ContactQuery['status'])}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] outline-none font-bold text-slate-700"
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Admin Notes / Follow-up Remarks</label>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Add resolution notes or callback details..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedQuery(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                >
                  {isUpdating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {queryToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQueryToDelete(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-bold text-slate-900 text-base">Delete Query</h3>
              </div>
              <button
                type="button"
                onClick={() => setQueryToDelete(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 text-center">
              <p className="text-xs text-slate-600">
                Are you sure you want to remove the query from <strong className="text-slate-900">{queryToDelete.name}</strong>?
              </p>
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setQueryToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void deleteQuery(queryToDelete.id);
                    setQueryToDelete(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
