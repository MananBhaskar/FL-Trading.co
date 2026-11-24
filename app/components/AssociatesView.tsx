'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ArrowUpDown,
  MoreVertical,
  UserPlus,
  Eye,
  PlusCircle,
  MinusCircle,
  ToggleLeft,
  ToggleRight,
  ChevronRight
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate, RankType } from '../types';
import { TablePagination } from './TablePagination';

export const AssociatesView: React.FC = () => {
  const {
    associates,
    setSelectedAssociate,
    verifyKYC,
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
              Registered Associates & Downline Network
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Real-time associate directory, KYC verification, rank status, and BV points tracking.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-charcoal-400" />
              <input
                type="text"
                placeholder="Search associates, ID, phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="neu-inset pl-8 pr-3 py-1.5 text-xs font-semibold rounded-xl w-48 sm:w-60 placeholder:text-charcoal-400 text-charcoal-800"
              />
            </div>

            {/* Rank Filter */}
            <select
              value={selectedRank}
              onChange={(e) => {
                setSelectedRank(e.target.value);
                setCurrentPage(1);
              }}
              className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-charcoal-700 cursor-pointer"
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
              className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-charcoal-700 cursor-pointer"
            >
              <option value="all">All KYC</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Associates Table Container */}
        <div className="overflow-x-auto rounded-2xl border border-charcoal-300/30">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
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
                          className="neu-btn text-[10px] text-purple-700 font-bold px-1.5 py-0.5 rounded-md cursor-pointer"
                          title="Add +100 BV"
                        >
                          +100
                        </button>
                        <button
                          onClick={() => adjustBV(assoc.id, -100)}
                          className="neu-btn text-[10px] text-charcoal-600 font-bold px-1.5 py-0.5 rounded-md cursor-pointer"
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
                      <button
                        onClick={() => setSelectedAssociate(assoc)}
                        className="neu-btn px-3 py-1 rounded-xl text-[11px] font-bold text-royal-700 hover:text-royal-900 cursor-pointer flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5 text-royal-600" />
                        <span>Manage</span>
                      </button>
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
            itemLabel="Associates"
          />
        </div>
      </div>
    </div>
  );
};
