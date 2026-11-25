'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Users,
  Search,
  Clock,
  ShieldCheck,
  Eye,
  Trash2,
  AlertTriangle,
  X
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType, Associate } from '../types';
import { TablePagination } from './TablePagination';

export const AssociatesView: React.FC = () => {
  const {
    associates,
    setSelectedAssociate,
    adjustBV,
    deleteAssociate
  } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRank, setSelectedRank] = useState<string>('all');
  const [selectedKYC, setSelectedKYC] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [associateToDelete, setAssociateToDelete] = useState<Associate | null>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollLeft = 0;
    }
  }, [currentPage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAssociateToDelete(null);
    };
    if (associateToDelete) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [associateToDelete]);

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
    const q = (searchTerm || '').toLowerCase().trim();
    return (associates || []).filter(a => {
      if (!a) return false;
      const matchesSearch = !q ||
        (a.name || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q) ||
        (a.phone || '').includes(searchTerm) ||
        (a.sponsorName || '').toLowerCase().includes(q) ||
        (a.city && a.city.toLowerCase().includes(q));

      const matchesRank = selectedRank === 'all' || a.rank === selectedRank;
      const matchesKYC = selectedKYC === 'all' || a.kycStatus === selectedKYC;

      return matchesSearch && matchesRank && matchesKYC;
    });
  }, [associates, searchTerm, selectedRank, selectedKYC]);

  const paginatedAssociates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssociates.slice(start, start + itemsPerPage);
  }, [filteredAssociates, currentPage, itemsPerPage]);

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

  return (
    <div className="space-y-6">
      {/* Associates Table Card (Unified iCampus Neu Syntax) */}
      <div className="neu-card p-6 space-y-4">
        {/* Table Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight">
              Users & Associate Network
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Real-time user directory, KYC verification, rank status, and BV points tracking.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search users, ID, phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-48 sm:w-64 pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 transition-all shadow-xs"
              />
            </div>

            {/* Rank Filter */}
            <select
              value={selectedRank}
              onChange={(e) => {
                setSelectedRank(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488] transition-all shadow-xs cursor-pointer"
            >
              <option value="all">All Ranks ({associates.length})</option>
              {ranksList.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            {/* KYC Filter */}
            <select
              value={selectedKYC}
              onChange={(e) => {
                setSelectedKYC(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488] transition-all shadow-xs cursor-pointer"
            >
              <option value="all">All KYC</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Associates Table Container */}
        <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white">
          <div ref={tableContainerRef} className="table-responsive-clean">
            <table className="admin-table w-full">
              <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="w-[28%] whitespace-nowrap">Associate</th>
                  <th className="w-[14%] whitespace-nowrap">Rank / Level</th>
                  <th className="w-[24%] whitespace-nowrap">Sponsor Details</th>
                  <th className="text-center w-[16%] whitespace-nowrap">Directs / Team</th>
                  <th className="text-center w-[10%] whitespace-nowrap">KYC Status</th>
                  <th className="text-right w-[8%] whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {paginatedAssociates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-charcoal-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">No associates found matching criteria</p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">Try clearing your search or filter options</p>
                  </td>
                </tr>
              ) : (
                paginatedAssociates.map((assoc) => (
                  <tr key={assoc.id} className="hover:bg-white/60 transition-colors">
                    {/* Associate Info */}
                    <td className="py-2.5 px-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-black text-[11px] shadow-xs shrink-0">
                          {(assoc.name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-charcoal-900 truncate">{assoc.name}</span>
                            <span className="font-mono text-[9px] font-semibold bg-charcoal-100 text-charcoal-600 px-1 py-0.2 rounded border border-charcoal-200/60">
                              {assoc.id}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Rank */}
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-2xs ${getRankBadgeClass(
                          assoc.rank
                        )}`}
                      >
                        {assoc.rank}
                      </span>
                    </td>

                    {/* Sponsor */}
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <p className="font-bold text-charcoal-800 text-xs">{assoc.sponsorName}</p>
                      <p className="font-mono text-[9px] text-charcoal-400 mt-0.5">{assoc.sponsorId}</p>
                    </td>

                    {/* Directs / Team */}
                    <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 bg-charcoal-50/70 px-2 py-0.5 rounded-lg border border-charcoal-200/50 text-[11px] font-bold text-charcoal-700">
                        <span className="text-royal-700">{assoc.directCount} Directs</span>
                        <span className="text-charcoal-300">/</span>
                        <span className="text-charcoal-600">{assoc.teamSize} Team</span>
                      </div>
                    </td>

                    {/* KYC */}
                    <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${assoc.kycStatus === 'Verified'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : assoc.kycStatus === 'Pending'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-rose-100 text-rose-800 border-rose-200'
                          }`}
                      >
                        {assoc.kycStatus === 'Verified' ? (
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Clock className="w-3 h-3 text-amber-600" />
                        )}
                        {assoc.kycStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedAssociate(assoc)}
                          className="px-2.5 py-1 rounded-xl text-xs font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                          title={`Manage ${assoc.name}`}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#0d9488]" />
                          <span>Manage</span>
                        </button>
                        <button
                          onClick={() => setAssociateToDelete(assoc)}
                          className="p-1 rounded-xl text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
                          title={`Delete ${assoc.name}`}
                          aria-label={`Delete user ${assoc.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
          itemLabel="Users"
        />
      </div>
      </div>

      {/* Delete User Confirmation Card Modal */}
      {associateToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAssociateToDelete(null);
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
                <h3 className="font-bold text-slate-900 text-base">Delete User Confirmation</h3>
              </div>
              <button
                type="button"
                onClick={() => setAssociateToDelete(null)}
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
              <h4 className="text-base font-black text-slate-900">Are you sure you want to delete this user?</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                User <strong className="text-slate-900">{associateToDelete.name}</strong> will be permanently removed from the system. This action cannot be undone.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setAssociateToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteAssociate(associateToDelete.id);
                    setAssociateToDelete(null);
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
