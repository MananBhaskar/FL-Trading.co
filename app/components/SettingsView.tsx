'use client';

import React, { useState } from 'react';
import {
  Building,
  ShieldCheck,
  Percent,
  RefreshCw,
  Save
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { CompanyConfig } from '../types';

export const SettingsView: React.FC = () => {
  const {
    companyConfig,
    updateCompanyConfig,
    resetToDefaults,
    showToast
  } = useAdmin();

  const [formData, setFormData] = useState<CompanyConfig>({ ...companyConfig });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyConfig(formData);
    showToast('Company settings successfully updated!', 'success');
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building className="w-5 h-5 text-[#0d9488]" />
            Setting & System Configurations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage legal credentials, GST tax profile, corporate address, and financial settlement thresholds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-3 py-1 rounded-full border border-emerald-200 shadow-2xs">
            ISO 9001:2015 & IS 5405 Compliant
          </span>
        </div>
      </div>

      {/* Corporate & Legal Profile */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Corporate Entity & Tax Credentials
          </h3>
          <span className="text-[11px] text-slate-400">Printed on official invoices and customer receipts</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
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

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Corporate Profile</span>
            </button>
          </div>
        </form>
      </div>

      {/* Payout & Commission Rules */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
        <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Percent className="w-4 h-4 text-teal-600" />
            Financial Payout & Statutory Deductions
          </h3>
          <span className="text-[11px] text-slate-400">Automated ledger processing rules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
          <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">TDS Deduction</span>
            <p className="text-2xl font-black text-slate-900 mt-2">{formData.tdsPercent}%</p>
            <p className="text-xs text-slate-500 mt-1">Section 194H Compliant on PAN</p>
          </div>

          <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Platform & Admin Charge</span>
            <p className="text-2xl font-black text-slate-900 mt-2">{formData.adminChargePercent}%</p>
            <p className="text-xs text-slate-500 mt-1">Platform service & banking fee</p>
          </div>

          <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Minimum Withdrawal Threshold</span>
            <p className="text-2xl font-black text-teal-700 mt-2">₹{formData.minWithdrawal}</p>
            <p className="text-xs text-slate-500 mt-1">Threshold for associate payout claims</p>
          </div>
        </div>
      </div>

      {/* Reset State Option */}
      <div className="bg-rose-50/80 border border-rose-200/90 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-rose-950">Reset Browser Demo Data</h3>
          <p className="text-xs text-rose-700 mt-0.5 max-w-xl">
            Clear all cached admin and e-commerce records from browser localStorage and restore default seed data.
          </p>
        </div>

        <button
          onClick={resetToDefaults}
          className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset All Demo Data</span>
        </button>
      </div>
    </div>
  );
};
