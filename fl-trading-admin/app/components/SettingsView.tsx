'use client';

import React, { useState, useEffect } from 'react';
import {
  Building,
  ShieldCheck,
  Save,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { CompanyConfig } from '../types';
import { isValidEmail, isValidGstin } from '../utils/validation';

export const SettingsView: React.FC = () => {
  const {
    companyConfig,
    isSettingsLoading,
    refreshSettings,
    updateCompanyConfig,
    showToast,
    t,
    tr
  } = useAdmin();

  const [formData, setFormData] = useState<CompanyConfig>({ ...companyConfig });
  const [isSaving, setIsSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setFormData({ ...companyConfig });
  }, [companyConfig]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) {
      errors.name = 'Company Name is required.';
    }
    if (!formData.productBrand.trim()) {
      errors.productBrand = 'Product Brand is required.';
    }
    if (!formData.gstNumber.trim()) {
      errors.gstNumber = 'GST Number is required.';
    } else if (!isValidGstin(formData.gstNumber)) {
      errors.gstNumber = 'GST Number must be 15 characters (e.g. 03BLNPS9785B1ZM).';
    }
    if (!formData.cin.trim()) {
      errors.cin = 'CIN Number is required.';
    }
    if (!formData.isoNumber.trim()) {
      errors.isoNumber = 'Quality Standards (ISO / IS) is required.';
    }
    if (!formData.supportEmail.trim()) {
      errors.supportEmail = 'Support Email is required.';
    } else if (!isValidEmail(formData.supportEmail)) {
      errors.supportEmail = 'Please enter a valid Support Email address.';
    }
    if (!formData.supportPhone.trim()) {
      errors.supportPhone = 'Support Phone Helpline is required.';
    }
    if (!formData.address.trim()) {
      errors.address = 'Headquarters Address is required.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    if (formData.minWithdrawal < 0) {
      showToast('Minimum withdrawal cannot be negative.', 'error');
      return;
    }
    if (formData.tdsPercent < 0 || formData.tdsPercent > 100) {
      showToast('TDS percentage must be between 0 and 100.', 'error');
      return;
    }
    if (formData.adminChargePercent < 0 || formData.adminChargePercent > 100) {
      showToast('Admin charge percentage must be between 0 and 100.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      await updateCompanyConfig({
        ...formData,
        gstNumber: formData.gstNumber.trim().toUpperCase(),
      });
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
            <Building className="w-5 h-5 text-[#0c4a6e]" />
            {t('settings.title')}
            {isSettingsLoading && <Loader2 className="w-4 h-4 animate-spin text-[#0c4a6e]" />}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('settings.subtitle')}
          </p>
        </div>
      </div>

      {/* Corporate & Legal Profile */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              Corporate Entity & Tax Credentials
            </h3>
            <span className="text-[11px] text-slate-400">Printed on official invoices and customer receipts</span>
          </div>

          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Company Name *')}</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => { setFormData({ ...formData, name: e.target.value }); setFieldErrors(prev => ({ ...prev, name: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.name && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.name}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Product Brand')}: *</label>
                <input
                  type="text"
                  value={formData.productBrand}
                  onChange={e => { setFormData({ ...formData, productBrand: e.target.value }); setFieldErrors(prev => ({ ...prev, productBrand: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.productBrand ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.productBrand && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.productBrand}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('GST Number')}: *</label>
                <input
                  type="text"
                  maxLength={15}
                  value={formData.gstNumber}
                  onChange={e => { setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() }); setFieldErrors(prev => ({ ...prev, gstNumber: '' })); }}
                  placeholder="03BLNPS9785B1ZM"
                  className={`w-full px-3.5 py-2.5 text-xs font-mono border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs uppercase ${fieldErrors.gstNumber ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.gstNumber && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.gstNumber}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('CIN Number')}: *</label>
                <input
                  type="text"
                  value={formData.cin}
                  onChange={e => { setFormData({ ...formData, cin: e.target.value }); setFieldErrors(prev => ({ ...prev, cin: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs font-mono border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs uppercase ${fieldErrors.cin ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.cin && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.cin}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Quality Standards (ISO / IS): *</label>
                <input
                  type="text"
                  value={formData.isoNumber}
                  onChange={e => { setFormData({ ...formData, isoNumber: e.target.value }); setFieldErrors(prev => ({ ...prev, isoNumber: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.isoNumber ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.isoNumber && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.isoNumber}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Official Support & Grievance Email: *</label>
                <input
                  type="email"
                  value={formData.supportEmail}
                  onChange={e => { setFormData({ ...formData, supportEmail: e.target.value }); setFieldErrors(prev => ({ ...prev, supportEmail: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.supportEmail ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.supportEmail && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.supportEmail}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Primary Support Phone Helpline: *</label>
                <input
                  type="tel"
                  value={formData.supportPhone}
                  onChange={e => { setFormData({ ...formData, supportPhone: e.target.value }); setFieldErrors(prev => ({ ...prev, supportPhone: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.supportPhone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.supportPhone && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.supportPhone}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Secondary Support Phone:</label>
                <input
                  type="tel"
                  value={formData.supportPhone2 || ''}
                  onChange={e => setFormData({ ...formData, supportPhone2: e.target.value })}
                  placeholder="+91 98765 43211"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Corporate Registered Headquarters Address: *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => { setFormData({ ...formData, address: e.target.value }); setFieldErrors(prev => ({ ...prev, address: '' })); }}
                  className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.address ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                />
                {fieldErrors.address && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.address}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Brand Tagline:</label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSaving ? 'Saving Settings...' : 'Save Settings to Server'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
