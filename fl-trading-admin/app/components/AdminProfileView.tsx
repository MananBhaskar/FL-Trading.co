'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  Save,
  Calendar,
  RefreshCw,
  Building2,
  ArrowLeft,
  Globe,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { isValidEmail, isValidPhone, isValidGstin } from '../utils/validation';

interface AdminProfileViewProps {
  onBack?: () => void;
}

export const AdminProfileView: React.FC<AdminProfileViewProps> = ({ onBack }) => {
  const {
    adminUser,
    refreshAdminProfile,
    refreshMembers,
    updateAdminProfile,
    refreshSettings,
    updateCompanyConfig,
    companyConfig,
    setCurrentTab,
    setHasUnsavedChanges,
    registerUnsavedSaveHandler,
    t,
    tr
  } = useAdmin();

  const profile = adminUser || {
    id: 'SSH-10001',
    name: 'Founder Desk',
    email: 'admin@sshealthcare.in',
    role: 'Super Admin • Founder Desk',
    phone: '+91 98111 22334',
    joinedDate: '01 Jan 2024',
    loginTime: '10:00 AM'
  };

  const [isSavingLeft, setIsSavingLeft] = useState(false);
  const [isSavingRight, setIsSavingRight] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [leftErrors, setLeftErrors] = useState<Record<string, string>>({});
  const [rightErrors, setRightErrors] = useState<Record<string, string>>({});

  // Left Card: Profile Information + single Password field
  const [leftForm, setLeftForm] = useState({
    name: profile.name || '',
    phone: profile.phone || '',
    email: profile.email || '',
    password: profile.password || ''
  });

  // Right Card: Website & Company Details
  const [rightForm, setRightForm] = useState({
    organization: companyConfig?.name || '',
    role: profile.role || 'Super Admin • Founder Desk',
    gstNumber: companyConfig?.gstNumber || '',
    supportPhone: companyConfig?.supportPhone || '',
    supportPhone2: companyConfig?.supportPhone2 || '',
    supportEmail: companyConfig?.supportEmail || '',
    address: companyConfig?.address || '',
    tagline: companyConfig?.tagline || ''
  });

  useEffect(() => {
    if (adminUser) {
      setLeftForm({
        name: adminUser.name || '',
        phone: adminUser.phone || '',
        email: adminUser.email || '',
        password: adminUser.password || ''
      });
    }
  }, [adminUser]);

  useEffect(() => {
    setRightForm({
      organization: companyConfig?.name || '',
      role: adminUser?.role || 'Super Admin • Founder Desk',
      gstNumber: companyConfig?.gstNumber || '',
      supportPhone: companyConfig?.supportPhone || '',
      supportPhone2: companyConfig?.supportPhone2 || '',
      supportEmail: companyConfig?.supportEmail || '',
      address: companyConfig?.address || '',
      tagline: companyConfig?.tagline || ''
    });
  }, [companyConfig, adminUser]);

  const isLeftDirty = useMemo(() => {
    const basePwd = adminUser?.password || '';
    return (
      leftForm.name !== (adminUser?.name || '') ||
      leftForm.phone !== (adminUser?.phone || '') ||
      leftForm.email !== (adminUser?.email || '') ||
      leftForm.password !== basePwd
    );
  }, [leftForm, adminUser]);

  const isRightDirty = useMemo(() => {
    return (
      rightForm.organization !== (companyConfig?.name || '') ||
      rightForm.role !== (adminUser?.role || 'Super Admin • Founder Desk') ||
      rightForm.gstNumber !== (companyConfig?.gstNumber || '') ||
      rightForm.supportPhone !== (companyConfig?.supportPhone || '') ||
      rightForm.supportPhone2 !== (companyConfig?.supportPhone2 || '') ||
      rightForm.supportEmail !== (companyConfig?.supportEmail || '') ||
      rightForm.address !== (companyConfig?.address || '') ||
      rightForm.tagline !== (companyConfig?.tagline || '')
    );
  }, [rightForm, companyConfig, adminUser]);

  useEffect(() => {
    setHasUnsavedChanges(isLeftDirty || isRightDirty);
    return () => setHasUnsavedChanges(false);
  }, [isLeftDirty, isRightDirty, setHasUnsavedChanges]);

  const saveLeftCard = useCallback(async (): Promise<boolean> => {
    const errors: Record<string, string> = {};
    if (!leftForm.name.trim() || leftForm.name.trim().length < 2) {
      errors.name = t('val.fullNameMin');
    }
    if (!leftForm.phone.trim() || !isValidPhone(leftForm.phone)) {
      errors.phone = t('val.phone10');
    }
    if (!leftForm.email.trim()) {
      errors.email = t('val.emailReq');
    } else if (!isValidEmail(leftForm.email)) {
      errors.email = t('val.emailValid');
    }
    const basePwd = adminUser?.password || '';
    if (leftForm.password !== basePwd) {
      if (leftForm.password.trim().length < 6) {
        errors.password = t('val.passwordMin');
      }
    }

    if (Object.keys(errors).length > 0) {
      setLeftErrors(errors);
      return false;
    }

    setLeftErrors({});
    setIsSavingLeft(true);
    try {
      const ok = await updateAdminProfile({
        name: leftForm.name.trim(),
        phone: leftForm.phone.trim(),
        email: leftForm.email.trim(),
        ...(leftForm.password.trim() && leftForm.password !== basePwd
          ? { password: leftForm.password.trim() }
          : {})
      });
      return ok;
    } finally {
      setIsSavingLeft(false);
    }
  }, [leftForm, adminUser?.password, t, updateAdminProfile]);

  const saveRightCard = useCallback(async (): Promise<boolean> => {
    const errors: Record<string, string> = {};
    if (!rightForm.organization.trim()) {
      errors.organization = t('val.companyNameReq');
    }
    if (rightForm.gstNumber.trim() && !isValidGstin(rightForm.gstNumber)) {
      errors.gstNumber = 'GST Number must be 15 characters (e.g. 03BLNPS9785B1ZM).';
    }
    if (rightForm.supportPhone.trim() && !isValidPhone(rightForm.supportPhone)) {
      errors.supportPhone = t('val.phone10');
    }
    if (rightForm.supportPhone2.trim() && !isValidPhone(rightForm.supportPhone2)) {
      errors.supportPhone2 = t('val.phone10');
    }
    if (rightForm.supportEmail.trim() && !isValidEmail(rightForm.supportEmail)) {
      errors.supportEmail = t('val.emailValid');
    }

    if (Object.keys(errors).length > 0) {
      setRightErrors(errors);
      return false;
    }

    setRightErrors({});
    setIsSavingRight(true);
    try {
      const cfgOk = await updateCompanyConfig({
        name: rightForm.organization.trim(),
        gstNumber: rightForm.gstNumber.trim().toUpperCase(),
        supportPhone: rightForm.supportPhone.trim(),
        supportPhone2: rightForm.supportPhone2.trim(),
        supportEmail: rightForm.supportEmail.trim(),
        address: rightForm.address.trim(),
        tagline: rightForm.tagline.trim()
      });
      if (rightForm.role.trim() !== (adminUser?.role || '')) {
        await updateAdminProfile({ role: rightForm.role.trim() });
      }
      return cfgOk;
    } finally {
      setIsSavingRight(false);
    }
  }, [rightForm, adminUser?.role, t, updateCompanyConfig, updateAdminProfile]);

  useEffect(() => {
    registerUnsavedSaveHandler(async () => {
      let ok = true;
      if (isLeftDirty) ok = (await saveLeftCard()) && ok;
      if (isRightDirty) ok = (await saveRightCard()) && ok;
      return ok;
    });
    return () => registerUnsavedSaveHandler(null);
  }, [isLeftDirty, isRightDirty, saveLeftCard, saveRightCard, registerUnsavedSaveHandler]);

  const handleLeftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingLeft) return;
    await saveLeftCard();
  };

  const handleRightSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingRight) return;
    await saveRightCard();
  };

  const getInitials = (name: string) => {
    const parts = (name || 'FD').trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }
    return (name || 'FD').slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Go Back Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (onBack ? onBack() : setCurrentTab('dashboard'))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#0c4a6e] border border-slate-200/90 text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#0c4a6e]" />
          <span>{tr('Go Back')}</span>
        </button>
      </div>

      {/* Top Profile Hero Banner */}
      <section className="bg-gradient-to-r from-[#0c4a6e] via-[#0c4a6e] to-[#082f49] rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-[#0c4a6e]/40 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 min-w-0 max-w-full">
        <div className="flex items-start sm:items-center gap-4 sm:gap-5">
          <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-tr from-[#0c4a6e] via-[#0c4a6e] to-[#0c4a6e] border-2 border-[#38bdf8]/70 flex items-center justify-center text-white font-black text-2xl sm:text-3xl shadow-xl shrink-0">
            <span>{getInitials(leftForm.name || profile.name)}</span>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {leftForm.name || profile.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-sky-200/90 font-medium pt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-sky-300" />
                <span>{tr('Active Since:')} {profile.joinedDate || '01 Jan 2024'}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Editable Cards: Left = Profile Information + Save | Right = Website & Company Details + Save */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-0 max-w-full">
        {/* LEFT CARD: Profile Information */}
        <form
          onSubmit={handleLeftSubmit}
          noValidate
          className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-7 flex flex-col justify-between space-y-4 min-w-0 max-w-full"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-50 text-[#0c4a6e]">
                  <User className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  {tr('Profile Information')}
                </h3>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Full Name */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold block mb-1">
                  {tr('Full Name')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={leftForm.name}
                  onChange={(e) => {
                    setLeftErrors((p) => ({ ...p, name: '' }));
                    setLeftForm({ ...leftForm, name: e.target.value });
                  }}
                  placeholder={tr('Enter full name')}
                  className={`w-full px-3 py-2 text-sm font-bold text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                    leftErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {leftErrors.name && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{leftErrors.name}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {tr('Mobile Number')} <span className="text-rose-500">*</span>
                  </span>
                </label>
                <input
                  type="tel"
                  value={leftForm.phone}
                  onChange={(e) => {
                    setLeftErrors((p) => ({ ...p, phone: '' }));
                    setLeftForm({ ...leftForm, phone: e.target.value });
                  }}
                  placeholder={tr('Enter 10-digit mobile number')}
                  className={`w-full px-3 py-2 text-sm font-mono font-bold text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                    leftErrors.phone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {leftErrors.phone && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{leftErrors.phone}</p>
                )}
              </div>

              {/* Email Address */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {tr('Email Address')} <span className="text-rose-500">*</span>
                  </span>
                </label>
                <input
                  type="email"
                  value={leftForm.email}
                  onChange={(e) => {
                    setLeftErrors((p) => ({ ...p, email: '' }));
                    setLeftForm({ ...leftForm, email: e.target.value });
                  }}
                  placeholder={tr('Enter official email')}
                  className={`w-full px-3 py-2 text-sm font-medium text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                    leftErrors.email ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {leftErrors.email && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{leftErrors.email}</p>
                )}
              </div>

              {/* Single Password Field with Eye Toggle */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{tr('Password')}</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={leftForm.password}
                    onChange={(e) => {
                      setLeftErrors((p) => ({ ...p, password: '' }));
                      setLeftForm({ ...leftForm, password: e.target.value });
                    }}
                    placeholder={tr('Enter password (min 6 characters to update)')}
                    className={`w-full pl-3 pr-10 py-2 text-sm font-mono font-medium text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                      leftErrors.password ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {leftErrors.password && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{leftErrors.password}</p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSavingLeft}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSavingLeft ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{tr('Saving...')}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>{t('common.saveChanges')}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* RIGHT CARD: Website & Company Details */}
        <form
          onSubmit={handleRightSubmit}
          noValidate
          className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-7 flex flex-col justify-between space-y-4 min-w-0 max-w-full"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-50 text-[#0c4a6e]">
                  <Globe className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  {tr('Website & Company Details')}
                </h3>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Organization */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {tr('Organization')} <span className="text-rose-500">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    value={rightForm.organization}
                    onChange={(e) => {
                      setRightErrors((p) => ({ ...p, organization: '' }));
                      setRightForm({ ...rightForm, organization: e.target.value });
                    }}
                    placeholder={tr('Company Name')}
                    className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                      rightErrors.organization ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                    }`}
                  />
                  {rightErrors.organization && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">
                      {rightErrors.organization}
                    </p>
                  )}
                </div>

                {/* Access Level / Role */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="text-slate-600 font-semibold block mb-1">
                    {tr('Access Level / Role')}
                  </label>
                  <input
                    type="text"
                    value={rightForm.role}
                    onChange={(e) => setRightForm({ ...rightForm, role: e.target.value })}
                    placeholder={tr('e.g. Super Admin • Founder Desk')}
                    className="w-full px-3 py-2 text-xs font-bold text-[#0c4a6e] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all"
                  />
                </div>
              </div>

              {/* GST Number */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  <span>{tr('GST Number')}</span>
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={rightForm.gstNumber}
                  onChange={(e) => {
                    setRightErrors((p) => ({ ...p, gstNumber: '' }));
                    setRightForm({ ...rightForm, gstNumber: e.target.value.toUpperCase() });
                  }}
                  placeholder="03BLNPS9785B1ZM"
                  className={`w-full px-3 py-2 text-sm font-mono font-bold uppercase text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                    rightErrors.gstNumber ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {rightErrors.gstNumber && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">
                    {rightErrors.gstNumber}
                  </p>
                )}
              </div>

              {/* Primary & Secondary Support Phones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Primary Website Support Phone */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{tr('Primary Website Support Phone')}</span>
                  </label>
                  <input
                    type="tel"
                    value={rightForm.supportPhone}
                    onChange={(e) => {
                      setRightErrors((p) => ({ ...p, supportPhone: '' }));
                      setRightForm({ ...rightForm, supportPhone: e.target.value });
                    }}
                    placeholder="+91 98765 43210"
                    className={`w-full px-3 py-2 text-sm font-mono font-bold text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                      rightErrors.supportPhone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                    }`}
                  />
                  {rightErrors.supportPhone && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">
                      {rightErrors.supportPhone}
                    </p>
                  )}
                </div>

                {/* Secondary Support Phone */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{tr('Secondary Support Phone')}</span>
                  </label>
                  <input
                    type="tel"
                    value={rightForm.supportPhone2}
                    onChange={(e) => {
                      setRightErrors((p) => ({ ...p, supportPhone2: '' }));
                      setRightForm({ ...rightForm, supportPhone2: e.target.value });
                    }}
                    placeholder="+91 98765 43211"
                    className={`w-full px-3 py-2 text-sm font-mono font-bold text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                      rightErrors.supportPhone2 ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                    }`}
                  />
                  {rightErrors.supportPhone2 && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">
                      {rightErrors.supportPhone2}
                    </p>
                  )}
                </div>
              </div>

              {/* Website Support Email */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{tr('Website Support Email')}</span>
                </label>
                <input
                  type="email"
                  value={rightForm.supportEmail}
                  onChange={(e) => {
                    setRightErrors((p) => ({ ...p, supportEmail: '' }));
                    setRightForm({ ...rightForm, supportEmail: e.target.value });
                  }}
                  placeholder="support@sshealthcare.in"
                  className={`w-full px-3 py-2 text-sm font-medium text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all ${
                    rightErrors.supportEmail ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {rightErrors.supportEmail && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">
                    {rightErrors.supportEmail}
                  </p>
                )}
              </div>

              {/* Website Corporate Address */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{tr('Corporate Office Address (Website)')}</span>
                </label>
                <input
                  type="text"
                  value={rightForm.address}
                  onChange={(e) => setRightForm({ ...rightForm, address: e.target.value })}
                  placeholder={tr('Enter corporate office address')}
                  className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all"
                />
              </div>

              {/* Website Tagline */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-600 font-semibold block mb-1">{tr('Brand Tagline')}</label>
                <input
                  type="text"
                  value={rightForm.tagline}
                  onChange={(e) => setRightForm({ ...rightForm, tagline: e.target.value })}
                  placeholder={tr('Enter brand tagline')}
                  className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSavingRight}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSavingRight ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{tr('Saving...')}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>{t('common.saveChanges')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
