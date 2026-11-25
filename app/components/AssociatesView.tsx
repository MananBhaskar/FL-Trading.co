'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Clock,
  ShieldCheck,
  Eye,
  Trash2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType } from '../types';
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
    return associates.filter(a => {
      const matchesSearch =
        a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.phone.includes(searchTerm) ||
        a.sponsorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (a.city && a.city.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesRank = selectedRank === 'all' || a.rank === selectedRank;
      const matchesKYC = selectedKYC === 'all' || a.kycStatus === selectedKYC;

      return matchesSearch && matchesRank && matchesKYC;
    });
  }, [associates, searchTerm, selectedRank, selectedKYC]);

  const paginatedAssociates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssociates.slice(start, start + itemsPerPage);
  }, [filteredAssociates, currentPage, itemsPerPage]);

  const handleDeleteAssociate = (assoc: { id: string; name: string }) => {
    if (window.confirm(`Are you sure you want to delete user "${assoc.name}" (${assoc.id})? This action cannot be undone.`)) {
      deleteAssociate(assoc.id);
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
        <div className="overflow-x-auto rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <table className="admin-table">
            <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="p-4">Associate</th>
                <th className="p-4">Rank / Level</th>
                <th className="p-4">Sponsor Details</th>
                <th className="p-4 text-center">Directs / Team</th>
                <th className="p-4 text-center">Accumulated BV</th>
                <th className="p-4 text-center">KYC Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {paginatedAssociates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-charcoal-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">No associates found matching criteria</p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">Try clearing your search or filter options</p>
                  </td>
                </tr>
              ) : (
                paginatedAssociates.map((assoc) => (
                  <tr key={assoc.id} className="hover:bg-white/60 transition-colors">
                    {/* Associate Info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-black text-xs shadow-xs shrink-0">
                          {assoc.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-charcoal-900">{assoc.name}</span>
                            <span className="font-mono text-[10px] font-semibold bg-charcoal-100 text-charcoal-600 px-1.5 py-0.5 rounded border border-charcoal-200/60">
                              {assoc.id}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Rank */}
                    <td className="p-4 whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-2xs ${getRankBadgeClass(
                          assoc.rank
                        )}`}
                      >
                        {assoc.rank}
                      </span>
                    </td>

                    {/* Sponsor */}
                    <td className="p-4 whitespace-nowrap">
                      <p className="font-bold text-charcoal-800">{assoc.sponsorName}</p>
                      <p className="font-mono text-[10px] text-charcoal-400 mt-0.5">{assoc.sponsorId}</p>
                    </td>

                    {/* Directs / Team */}
                    <td className="p-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 bg-charcoal-50/70 px-2.5 py-1 rounded-lg border border-charcoal-200/50 text-xs font-bold text-charcoal-700">
                        <span className="text-royal-700">{assoc.directCount} Directs</span>
                        <span className="text-charcoal-300">/</span>
                        <span className="text-charcoal-600">{assoc.teamSize} Team</span>
                      </div>
                    </td>

                    {/* BV */}
                    <td className="p-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <span className="font-black text-purple-700">{assoc.bvPoints}</span>
                        <span className="text-[10px] font-bold text-charcoal-400">BV</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <button
                          onClick={() => adjustBV(assoc.id, 100)}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-all cursor-pointer shadow-2xs"
                          title="Add +100 BV"
                        >
                          +100
                        </button>
                        <button
                          onClick={() => adjustBV(assoc.id, -100)}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all cursor-pointer shadow-2xs"
                          title="Deduct -100 BV"
                        >
                          -100
                        </button>
                      </div>
                    </td>


                    {/* KYC */}
                    <td className="p-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${assoc.kycStatus === 'Verified'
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
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedAssociate(assoc)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1.5 shadow-2xs transition-all"
                          title={`Manage ${assoc.name}`}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#0d9488]" />
                          <span>Manage</span>
                        </button>
                        <button
                          onClick={() => handleDeleteAssociate(assoc)}
                          className="p-1.5 rounded-xl text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 cursor-pointer flex items-center shadow-2xs transition-all"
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
    </div>
  );
};
