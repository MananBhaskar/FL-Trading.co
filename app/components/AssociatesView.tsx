'use client';

import React, { useState } from 'react';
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

export const AssociatesView: React.FC = () => {
  const {
    associates,
    setSelectedAssociate,
    toggleAssociateActivation,
    verifyKYC,
    adjustBV,
    deleteAssociate
  } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRank, setSelectedRank] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedKYC, setSelectedKYC] = useState<string>('all');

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

  const filteredAssociates = associates.filter(a => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.phone.includes(searchTerm) ||
      a.sponsorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.city && a.city.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRank = selectedRank === 'all' || a.rank === selectedRank;
    const matchesStatus =
      selectedStatus === 'all' ||
      (selectedStatus === 'active' && a.isActivated) ||
      (selectedStatus === 'unactivated' && !a.isActivated);

    const matchesKYC = selectedKYC === 'all' || a.kycStatus === selectedKYC;

    return matchesSearch && matchesRank && matchesStatus && matchesKYC;
  });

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
      {/* Header & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by Associate ID, Name, Phone, Sponsor, City..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Rank Filter */}
            <select
              value={selectedRank}
              onChange={e => setSelectedRank(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-hidden focus:border-[#0d9488]"
            >
              <option value="all">All Ranks ({associates.length})</option>
              {ranksList.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-hidden focus:border-[#0d9488]"
            >
              <option value="all">All Activation Statuses</option>
              <option value="active">Activated IDs Only</option>
              <option value="unactivated">Free Registered (Unactivated)</option>
            </select>

            {/* KYC Filter */}
            <select
              value={selectedKYC}
              onChange={e => setSelectedKYC(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-hidden focus:border-[#0d9488]"
            >
              <option value="all">All KYC</option>
              <option value="Verified">KYC Verified</option>
              <option value="Pending">KYC Pending</option>
              <option value="Rejected">KYC Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Associates Table */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b-2 border-slate-300">
                <th className="py-3 px-4 border-r border-slate-300">Associate</th>
                <th className="py-3 px-4 border-r border-slate-300">Rank / Level</th>
                <th className="py-3 px-4 border-r border-slate-300">Sponsor Details</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Directs / Team</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Accumulated BV</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">ID Activation</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">KYC Status</th>
                <th className="py-3 px-4 text-right border-r border-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredAssociates.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No associates found matching the current search & filter criteria.
                  </td>
                </tr>
              ) : (
                filteredAssociates.map(assoc => (
                  <tr key={assoc.id} className="border-b border-slate-300 hover:bg-teal-50/40 even:bg-slate-50/50 transition-colors">
                    {/* Associate Info */}
                    <td className="py-3 px-4 border-r border-slate-300">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0d9488] to-[#14b8a6] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                          {assoc.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{assoc.name}</span>
                            <span className="font-mono text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-300">
                              {assoc.id}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">{assoc.phone} • {assoc.city || 'India'}</p>
                        </div>
                      </div>
                    </td>

                    {/* Rank */}
                    <td className="py-3 px-4 border-r border-slate-300">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-xs ${getRankBadgeClass(
                          assoc.rank
                        )}`}
                      >
                        {assoc.rank}
                      </span>
                    </td>

                    {/* Sponsor */}
                    <td className="py-3 px-4 border-r border-slate-300">
                      <p className="text-xs font-semibold text-slate-800">{assoc.sponsorName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{assoc.sponsorId}</p>
                    </td>

                    {/* Directs / Team */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-700">
                        <span className="text-teal-700">{assoc.directCount} Directs</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-600">{assoc.teamSize} Team</span>
                      </div>
                    </td>

                    {/* BV */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <div className="inline-flex items-center gap-1">
                        <span className="font-black text-purple-700">{assoc.bvPoints}</span>
                        <span className="text-[10px] font-bold text-slate-400">BV</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 mt-0.5">
                        <button
                          onClick={() => adjustBV(assoc.id, 100)}
                          className="text-[10px] bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded border border-purple-200"
                          title="Add +100 BV"
                        >
                          +100
                        </button>
                        <button
                          onClick={() => adjustBV(assoc.id, -100)}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded border border-slate-200"
                          title="Deduct -100 BV"
                        >
                          -100
                        </button>
                      </div>
                    </td>

                    {/* Activation */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <button
                        onClick={() => toggleAssociateActivation(assoc.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all border ${
                          assoc.isActivated
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                        }`}
                        title="Click to toggle ID activation"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            assoc.isActivated ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {assoc.isActivated ? 'Activated' : 'Free Reg'}
                      </button>
                    </td>

                    {/* KYC */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          assoc.kycStatus === 'Verified'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : assoc.kycStatus === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-rose-50 text-rose-700 border-rose-300'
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
                    <td className="py-3 px-4 text-right border-r border-slate-300">
                      <button
                        onClick={() => setSelectedAssociate(assoc)}
                        className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs px-3 py-1.5 rounded-xl border border-slate-300 shadow-2xs transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-teal-600" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
