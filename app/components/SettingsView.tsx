'use client';

import React, { useState, useEffect } from 'react';
import {
  Building,
  ShieldCheck,
  Percent,
  Save,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { CompanyConfig } from '../types';

export const SettingsView: React.FC = () => {
  const {
    companyConfig,
    isSettingsLoading,
    refreshSettings,
    updateCompanyConfig
  } = useAdmin();

  const [formData, setFormData] = useState<CompanyConfig>({ ...companyConfig });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    void refreshSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setFormData({ ...companyConfig });
  }, [companyConfig]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      await updateCompanyConfig(formData);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building className="w-5 h-5 text-[#0d9488]" />
            Setting & System Configurations
            {isSettingsLoading && <Loader2 className="w-4 h-4 animate-spin text-[#0d9488]" />}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage legal credentials, GST tax profile, corporate address, and financial settlement thresholds.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refreshSettings()}
          disabled={isSettingsLoading}
          className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-[#04433d] bg-slate-50 hover:bg-teal-50 border border-slate-300 hover:border-teal-300 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSettingsLoading ? 'animate-spin text-[#0d9488]' : ''}`} />
          <span>Sync Settings</span>
        </button>
      </div>

      {/* Corporate & Legal Profile */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              Corporate Entity & Tax Credentials
            </h3>
            <span className="text-[11px] text-slate-400">Printed on official invoices and customer receipts</span>
          </div>

          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Company Legal Entity Name: *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Product Brand Name: *</label>
                <input
                  type="text"
                  value={formData.productBrand}
                  onChange={e => setFormData({ ...formData, productBrand: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">GSTIN Tax Registration: *</label>
                <input
                  type="text"
                  value={formData.gstNumber}
                  onChange={e => setFormData({ ...formData, gstNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs uppercase"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Corporate Identity (CIN): *</label>
                <input
                  type="text"
                  value={formData.cin}
                  onChange={e => setFormData({ ...formData, cin: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs uppercase"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Quality Standards (ISO / IS): *</label>
                <input
                  type="text"
                  value={formData.isoNumber}
                  onChange={e => setFormData({ ...formData, isoNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Official Support & Grievance Email: *</label>
                <input
                  type="email"
                  value={formData.supportEmail}
                  onChange={e => setFormData({ ...formData, supportEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Associate Support Phone Helpline: *</label>
                <input
                  type="text"
                  value={formData.supportPhone}
                  onChange={e => setFormData({ ...formData, supportPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Corporate Registered Headquarters Address: *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Brand Tagline:</label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Payout & Commission Rules */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Percent className="w-4 h-4 text-teal-600" />
              Financial Payout & Statutory Deductions
            </h3>
            <span className="text-[11px] text-slate-400">Saved directly to PostgreSQL platform settings</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
            <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                TDS Deduction (%)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={formData.tdsPercent}
                onChange={e => setFormData({ ...formData, tdsPercent: Number(e.target.value) })}
                className="w-full px-3 py-2 text-lg font-black text-slate-900 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
              />
              <p className="text-xs text-slate-500">Section 194H Compliant on PAN</p>
            </div>

            <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                Platform & Admin Charge (%)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={formData.adminChargePercent}
                onChange={e => setFormData({ ...formData, adminChargePercent: Number(e.target.value) })}
                className="w-full px-3 py-2 text-lg font-black text-slate-900 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
              />
              <p className="text-xs text-slate-500">Platform service & banking fee</p>
            </div>

            <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                Minimum Withdrawal Threshold (₹)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={formData.minWithdrawal}
                onChange={e => setFormData({ ...formData, minWithdrawal: Number(e.target.value) })}
                className="w-full px-3 py-2 text-lg font-black text-teal-700 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
              />
              <p className="text-xs text-slate-500">Threshold for associate payout claims</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Weekly Closing Schedule:</label>
              <input
                type="text"
                value={formData.closingSchedule}
                onChange={e => setFormData({ ...formData, closingSchedule: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Withdrawal Request Window:</label>
              <input
                type="text"
                value={formData.withdrawalWindow}
                onChange={e => setFormData({ ...formData, withdrawalWindow: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none shadow-xs"
              />
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaving ? 'Saving Settings...' : 'Save Settings to Server'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
