'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Palmtree,
  Plane,
  Award,
  Sparkles,
  MapPin,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  Globe,
  Tag,
  Building,
  Clock,
  FileText
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { TourQualification, RankType } from '../types';

interface CreateTourViewProps {
  onBack: () => void;
}

export const CreateTourView: React.FC<CreateTourViewProps> = ({ onBack }) => {
  const { associates, addTour, showToast } = useAdmin();

  // Form State - Empty by default (no prefilled user info)
  const [associateId, setAssociateId] = useState('');
  const [associateName, setAssociateName] = useState('');
  const [rank, setRank] = useState<RankType>('Ruby');
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState('2 Nights / 3 Days');
  const [qualifiedDate, setQualifiedDate] = useState(
    new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  );
  const [status, setStatus] = useState<TourQualification['status']>('Qualified');
  const [travelVoucherNo, setTravelVoucherNo] = useState('');
  const [notes, setNotes] = useState('');

  const tourPresets = [
    {
      destination: 'Kasauli & Shimla (2N/3D)',
      rank: 'Ruby' as RankType,
      duration: '2 Nights / 3 Days',
      notes: 'Luxury Stay at The Oberoi Cecil Shimla. 100% Company Sponsored. Zero time expiry.'
    },
    {
      destination: 'Goa Beach Resort & Leadership Summit (3N/4D)',
      rank: 'Diamond' as RankType,
      duration: '3 Nights / 4 Days',
      notes: '5-Star Beachfront Resort Goa + Annual Leaders Gala Dinner & Awards Night.'
    },
    {
      destination: 'Bangkok & Pattaya International (4N/5D)',
      rank: 'Platinum' as RankType,
      duration: '4 Nights / 5 Days',
      notes: 'International Flights, Visa Assistance & 4-Star Stay Included.'
    },
    {
      destination: 'Dubai Mega Leadership Summit (4N/5D)',
      rank: 'Crown' as RankType,
      duration: '4 Nights / 5 Days',
      notes: 'Desert Safari, Burj Khalifa Private Dinner & 5-Star Luxury Downtown Stay.'
    },
    {
      destination: 'Grand Europe - Switzerland & Paris (6N/7D)',
      rank: 'King' as RankType,
      duration: '6 Nights / 7 Days',
      notes: 'Swiss Alps, Paris Seine River Dinner Cruise & 5-Star European Accommodations.'
    }
  ];

  const handleSelectAssociate = (id: string) => {
    if (!id || id === 'manual') {
      setAssociateId('');
      setAssociateName('');
      return;
    }
    const found = associates.find(a => a.id === id);
    if (found) {
      setAssociateId(found.id);
      setAssociateName(found.name);
      setRank((found.rank || 'Ruby') as RankType);
    }
  };

  const handlePresetSelect = (preset: typeof tourPresets[0]) => {
    setDestination(preset.destination);
    setRank(preset.rank);
    setDuration(preset.duration);
    setNotes(preset.notes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!associateName.trim()) {
      showToast('Leader full name is required.', 'error');
      return;
    }
    if (!destination.trim()) {
      showToast('Destination title is required.', 'error');
      return;
    }

    const finalVoucher =
      status === 'Confirmed'
        ? travelVoucherNo.trim() || `SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`
        : undefined;

    addTour({
      associateId: associateId.trim() || `SSH-${Math.floor(1000 + Math.random() * 9000)}`,
      associateName: associateName.trim(),
      rank,
      destination: destination.trim(),
      duration: duration.trim() || '2 Nights / 3 Days',
      qualifiedDate: qualifiedDate.trim() || new Date().toLocaleDateString('en-IN'),
      status,
      travelVoucherNo: finalVoucher,
      notes: notes.trim()
    });

    onBack();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar with Back Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Return to Tours & Rewards"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Palmtree className="w-5 h-5 text-[#0d9488]" />
              Create Lifetime Tour Qualification
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Issue an official luxury domestic or international leadership tour incentive.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-teal-700/20 transition-all cursor-pointer"
          >
            <Plane className="w-4 h-4" />
            <span>Confirm & Issue Tour</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form on Left, Live Ticket Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Column (7 Cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          {/* Section 1: Leader Selection */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <UserCheck className="w-4 h-4 text-teal-600" />
              <h3 className="text-sm font-bold text-slate-900">Qualifying Leader Information</h3>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Select Leader from Associates Roster:
              </label>
              <select
                value={associateId}
                onChange={e => handleSelectAssociate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none cursor-pointer"
              >
                <option value="">-- Select a Registered Leader --</option>
                <option value="manual">-- Enter Custom Leader (Not in List) --</option>
                {associates.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.id}) • {a.rank} ({a.city || 'India'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Leader Full Name: *
                </label>
                <input
                  type="text"
                  value={associateName}
                  onChange={e => setAssociateName(e.target.value)}
                  placeholder="e.g. Ananya Deshmukh"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Associate ID Code:
                </label>
                <input
                  type="text"
                  value={associateId}
                  onChange={e => setAssociateId(e.target.value)}
                  placeholder="e.g. SSH-1013"
                  className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Qualifying Leadership Tier / Perk Level:
              </label>
              <select
                value={rank}
                onChange={e => setRank(e.target.value as RankType)}
                className="w-full px-3.5 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none cursor-pointer"
              >
                <option value="Star">Star Leadership (Tier 1)</option>
                <option value="Silver">Silver Leader (Tier 2)</option>
                <option value="Gold">Gold Leader (Tier 3)</option>
                <option value="Ruby">Ruby Leader (Tier 4 - National Retreat)</option>
                <option value="Platinum">Platinum Leader (Tier 5 - Manali / Asia Tour)</option>
                <option value="Diamond">Diamond Leader (Tier 6 - Goa Conference)</option>
                <option value="Crown">Crown Ambassador (Tier 7 - Dubai Summit)</option>
                <option value="King">King Legend (Tier 8 - Grand Europe Tour)</option>
              </select>
            </div>
          </div>

          {/* Section 2: Destination & Travel Details */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Globe className="w-4 h-4 text-teal-600" />
              <h3 className="text-sm font-bold text-slate-900">Destination & Package Details</h3>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Quick Preset Packages:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tourPresets.map((preset, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => handlePresetSelect(preset)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                      destination === preset.destination
                        ? 'bg-[#0d9488] text-white border-[#0d9488] shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.destination.split('(')[0].trim()} ({preset.rank})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Destination Title: *
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  placeholder="e.g. Kasauli & Shimla (2N/3D)"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Duration of Stay:
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="e.g. 2 Nights / 3 Days"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Qualification Date:
                </label>
                <input
                  type="text"
                  value={qualifiedDate}
                  onChange={e => setQualifiedDate(e.target.value)}
                  placeholder="e.g. 23 Nov 2026"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Tour Status:
                </label>
                <select
                  value={status}
                  onChange={e => {
                    const nextStatus = e.target.value as TourQualification['status'];
                    setStatus(nextStatus);
                    if (nextStatus === 'Confirmed' && !travelVoucherNo) {
                      setTravelVoucherNo(`SSH-TRV-${Math.floor(1000 + Math.random() * 9000)}`);
                    }
                  }}
                  className="w-full px-3.5 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none cursor-pointer"
                >
                  <option value="Qualified">Qualified (Voucher Pending)</option>
                  <option value="Confirmed">Confirmed (Issue Voucher Now)</option>
                  <option value="Completed">Completed</option>
                  <option value="Deferred">Deferred</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Travel Voucher PNR / Reference Code (Optional):
              </label>
              <input
                type="text"
                value={travelVoucherNo}
                onChange={e => setTravelVoucherNo(e.target.value)}
                placeholder="e.g. SSH-TRV-SHM-0082"
                className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Leave empty to automatically generate a voucher code upon confirmation.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Stay Inclusions & Hotel Remarks:
              </label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="e.g. Assigned 5-Star Stay at The Oberoi Cecil Shimla. All meals, gala dinner, and transfers included."
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none resize-none"
              />
            </div>
          </div>

          {/* Form Actions Bar */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-teal-700/20 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Issue Tour Qualification</span>
            </button>
          </div>
        </form>

        {/* Right Preview Column (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="sticky top-6 space-y-5">
            {/* Live Boarding Pass / Luxury Voucher Preview */}
            <div className="bg-gradient-to-br from-[#022420] via-[#033a34] to-[#044c44] text-white rounded-3xl p-6 shadow-xl border border-teal-500/30 relative overflow-hidden">
              {/* Background watermark badge */}
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                <Palmtree className="w-48 h-48 text-teal-200" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-teal-500/30">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center">
                    <Plane className="w-5 h-5 text-teal-300" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold text-teal-300 uppercase tracking-widest block">
                      Skyfee™ Lifetime Incentive
                    </span>
                    <h4 className="text-sm font-black text-white">Official Leadership Travel Voucher</h4>
                  </div>
                </div>
                <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-2xs">
                  {rank} Tier
                </span>
              </div>

              {/* Destination */}
              <div className="my-5">
                <span className="text-[11px] text-teal-200/80 font-medium flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-400" /> Destination
                </span>
                <h3 className="text-xl font-black text-white mt-0.5">
                  {destination || 'Destination Name'}
                </h3>
                <p className="text-xs text-teal-200 mt-1 font-medium flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{duration || '2 Nights / 3 Days'}</span>
                  <span>•</span>
                  <span className="text-emerald-300 font-bold">Lifetime Validity Window</span>
                </p>
              </div>

              {/* Leader & Date Box */}
              <div className="bg-[#021f1c]/80 rounded-2xl p-4 border border-teal-500/30 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-teal-300/80">Qualified Leader:</span>
                  <strong className="text-white font-bold">{associateName || 'Leader Name'}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-teal-300/80">Associate ID:</span>
                  <span className="font-mono text-teal-200 font-bold">{associateId || 'SSH-0000'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-teal-300/80">Qualification Date:</span>
                  <span className="text-slate-200 font-medium">{qualifiedDate}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-teal-800/60">
                  <span className="text-teal-300/80">Voucher / PNR:</span>
                  <span className="font-mono text-amber-300 font-black">
                    {travelVoucherNo || (status === 'Confirmed' ? 'SSH-TRV-AUTO' : 'Voucher Pending')}
                  </span>
                </div>
              </div>

              {/* Notes */}
              {notes && (
                <div className="mt-4 p-3 bg-teal-950/40 rounded-xl border border-teal-500/20 text-[11px] text-teal-200/90 italic">
                  &ldquo;{notes}&rdquo;
                </div>
              )}

              {/* Footer */}
              <div className="mt-5 pt-3 border-t border-teal-500/30 flex items-center justify-between text-[11px] text-teal-300">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>100% Fully Company Sponsored</span>
                </div>
                <span className="font-mono text-[10px] text-teal-400">IS 5405:2019 Certified</span>
              </div>
            </div>

            {/* Quick Helper Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Lifetime Validity Policy
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Skyfee™ leadership tours are <strong>100% lifetime qualified</strong> with zero monthly expiration windows.
                Once an associate achieves their 5×5 power leg milestone, they can redeem their tour voucher anytime during official company retreat seasons.
              </p>
              <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-200/80 text-[11px] text-teal-900 font-medium">
                Tip: Selecting &ldquo;Confirmed&rdquo; automatically allocates travel booking credits in the associate portal ledger.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
