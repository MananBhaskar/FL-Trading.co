'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  KeyRound,
  Edit3,
  Save,
  X,
  Calendar,
  RefreshCw,
  Building2,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

interface AdminProfileViewProps {
  onBack?: () => void;
}

export const AdminProfileView: React.FC<AdminProfileViewProps> = ({ onBack }) => {
  const {
    adminUser,
    refreshAdminProfile,
    updateAdminProfile,
    updateCompanyConfig,
    changeAdminPassword,
    companyConfig,
    showToast,
    setCurrentTab
  } = useAdmin();

  useEffect(() => {
    void refreshAdminProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const profile = adminUser || {
    id: 'SSH-10001',
    name: 'Founder Desk',
    email: 'admin@sshealthcare.in',
    role: 'Super Admin • Founder Desk',
    phone: '+91 98111 22334',
    joinedDate: '01 Jan 2024',
    address: {
      street: 'SS Healthcare Towers, Plot 42, Cyber Park, Sector 62',
      city: 'Noida',
      state: 'Uttar Pradesh',
      pincode: '201309'
    },
    loginTime: '10:00 AM'
  };

  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: profile.name || '',
    phone: profile.phone || '',
    email: profile.email || '',
    role: profile.role || 'Super Admin • Founder Desk',
    organization: companyConfig?.name || 'SS Healthcare Pvt. Ltd.',
    street: profile.address?.street || '',
    city: profile.address?.city || '',
    state: profile.address?.state || '',
    pincode: profile.address?.pincode || ''
  });

  useEffect(() => {
    if (adminUser) {
      setEditForm({
        name: adminUser.name || '',
        phone: adminUser.phone || '',
        email: adminUser.email || '',
        role: adminUser.role || 'Super Admin • Founder Desk',
        organization: companyConfig?.name || 'SS Healthcare Pvt. Ltd.',
        street: adminUser.address?.street || '',
        city: adminUser.address?.city || '',
        state: adminUser.address?.state || '',
        pincode: adminUser.address?.pincode || ''
      });
    }
  }, [adminUser, companyConfig]);

  // Change Password Modal State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPasswordModal(false);
      }
    };
    if (showPasswordModal) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPasswordModal]);

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editForm.name.trim() || !editForm.email.trim()) {
      showToast('Full name and email address are required.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const ok = await updateAdminProfile({
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
        role: editForm.role.trim(),
        address: {
          street: editForm.street.trim(),
          city: editForm.city.trim(),
          state: editForm.state.trim(),
          pincode: editForm.pincode.trim()
        }
      });

      if (editForm.organization.trim() && editForm.organization.trim() !== companyConfig?.name) {
        await updateCompanyConfig({ name: editForm.organization.trim() });
      }

      if (ok) {
        setIsEditing(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({
      name: profile.name || '',
      phone: profile.phone || '',
      email: profile.email || '',
      role: profile.role || 'Super Admin • Founder Desk',
      organization: companyConfig?.name || 'SS Healthcare Pvt. Ltd.',
      street: profile.address?.street || '',
      city: profile.address?.city || '',
      state: profile.address?.state || '',
      pincode: profile.address?.pincode || ''
    });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      showToast('Please enter your current password.', 'error');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New password and confirm password do not match.', 'error');
      return;
    }

    setIsChangingPassword(true);
    try {
      const ok = await changeAdminPassword(passwordForm.currentPassword, passwordForm.newPassword);
      if (ok) {
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } finally {
      setIsChangingPassword(false);
    }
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#04433d] border border-slate-200/90 text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#0d9488]" />
          <span>Go Back</span>
        </button>

        {isEditing && (
          <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            Inline Editing Mode Active
          </span>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 1. TOP PROFILE HERO BANNER                                                */}
      {/* ========================================================================= */}
      <section className="bg-gradient-to-r from-[#022421] via-[#04433d] to-[#022e28] rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-[#14b8a6]/40 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 min-w-0 max-w-full">
        <div className="flex items-start sm:items-center gap-4 sm:gap-5">
          {/* Admin Initials Avatar */}
          <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-tr from-[#14b8a6] via-[#0d9488] to-[#044841] border-2 border-[#2dd4bf]/70 flex items-center justify-center text-white font-black text-2xl sm:text-3xl shadow-xl shrink-0">
            <span>{getInitials(profile.name)}</span>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {profile.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-teal-200/90 font-medium pt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-teal-300" />
                <span>Active Since: {profile.joinedDate || '01 Jan 2024'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions Header */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-rose-300" />
                <span>Cancel</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveProfile()}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-teal-950/40 transition-all cursor-pointer disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#2dd4bf]" />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPasswordModal(true)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                <span>Change Password</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. INLINE EDITABLE PROFILE INFORMATION & ADMIN CREDENTIALS                */}
      {/* ========================================================================= */}
      <form onSubmit={handleSaveProfile} className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-0 max-w-full">
          {/* Column A: Profile Information */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-7 space-y-4 min-w-0 max-w-full">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488]">
                  <User className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  Profile Information
                </h3>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Full Name */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-500 font-semibold block mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 text-sm font-bold text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                  />
                ) : (
                  <strong className="text-slate-900 font-bold text-sm block">
                    {profile.name}
                  </strong>
                )}
              </div>

              {/* Mobile Number */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-500 font-semibold flex items-center gap-1.5 mb-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Mobile Number <span className="text-rose-500">*</span></span>
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    required
                    value={editForm.phone}
                    onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                    placeholder="Enter mobile number"
                    className="w-full px-3 py-2 text-sm font-mono font-bold text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                  />
                ) : (
                  <span className="text-slate-900 font-mono font-bold block text-sm">
                    {profile.phone || '+91 98111 22334'}
                  </span>
                )}
              </div>

              {/* Email Address */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="text-slate-500 font-semibold flex items-center gap-1.5 mb-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>Email Address <span className="text-rose-500">*</span></span>
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                    placeholder="Enter official email"
                    className="w-full px-3 py-2 text-sm font-medium text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                  />
                ) : (
                  <span className="text-slate-900 font-medium block text-sm">
                    {profile.email}
                  </span>
                )}
              </div>

              {/* Corporate Office Address */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="text-slate-500 font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Corporate Office Address</span>
                </label>
                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block mb-0.5">Street / Building Address:</span>
                      <input
                        type="text"
                        value={editForm.street}
                        onChange={e => setEditForm({ ...editForm, street: e.target.value })}
                        placeholder="Plot / Street / Area"
                        className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block mb-0.5">City / District:</span>
                        <input
                          type="text"
                          value={editForm.city}
                          onChange={e => setEditForm({ ...editForm, city: e.target.value })}
                          placeholder="City"
                          className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block mb-0.5">State:</span>
                        <input
                          type="text"
                          value={editForm.state}
                          onChange={e => setEditForm({ ...editForm, state: e.target.value })}
                          placeholder="State"
                          className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block mb-0.5">Pincode:</span>
                        <input
                          type="text"
                          value={editForm.pincode}
                          onChange={e => setEditForm({ ...editForm, pincode: e.target.value })}
                          placeholder="Pincode"
                          className="w-full px-3 py-2 text-xs font-mono font-medium text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <strong className="text-slate-800 font-medium block pt-1">
                      {profile.address?.street || 'SS Healthcare Towers, Plot 42, Cyber Park, Sector 62'}
                    </strong>
                    <span className="text-slate-600 block">
                      {profile.address?.city || 'Noida'}, {profile.address?.state || 'Uttar Pradesh'} -{' '}
                      {profile.address?.pincode || '201309'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Column B: Administrative Credentials & Role */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-7 space-y-4 flex flex-col justify-between min-w-0 max-w-full">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                    Administrative Credentials
                  </h3>
                </div>
              </div>

              <div className="space-y-3.5 text-xs pt-2">
                {/* Organization */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="text-slate-500 font-semibold flex items-center gap-1.5 mb-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Organization</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.organization}
                      onChange={e => setEditForm({ ...editForm, organization: e.target.value })}
                      placeholder="Company Name"
                      className="w-full px-3 py-2 text-sm font-bold text-slate-900 bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                    />
                  ) : (
                    <strong className="text-slate-800 font-bold text-sm block">
                      {companyConfig?.name || 'SS Healthcare Pvt. Ltd.'}
                    </strong>
                  )}
                </div>

                {/* Access Level / Role */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="text-slate-500 font-semibold block mb-1">
                    Access Level / Role Designation
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.role}
                      onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                      placeholder="e.g. Super Admin • Founder Desk"
                      className="w-full px-3 py-2 text-sm font-bold text-[#04433d] bg-white border border-teal-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                    />
                  ) : (
                    <strong className="text-[#04433d] font-bold text-sm block">
                      {profile.role || 'Super Admin • Founder Desk'}
                    </strong>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions when Editing */}
            {isEditing && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5 text-[#2dd4bf]" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </section>
      </form>

      {/* ========================================================================= */}
      {/* 3. ACCOUNT SECURITY & CHANGE PASSWORD                                     */}
      {/* ========================================================================= */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-50 text-rose-700">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                Account Security
              </h3>
              <span className="text-[10px] text-slate-400">
                Manage admin login credentials and secure portal access
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
          <div className="space-y-0.5">
            <strong className="text-xs font-bold text-slate-900 block">Password Protection:</strong>
            <p className="text-[11px] text-slate-500">
              Keep your Super Admin login password confidential. Update your credentials periodically to protect portal operations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-300" />
            <span>Update Password</span>
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* CHANGE PASSWORD MODAL                                                     */}
      {/* ========================================================================= */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="password-modal-title"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 border border-slate-200 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 id="password-modal-title" className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  Change Master Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Current Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={e =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={e =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordForm.confirmPassword}
                  onChange={e =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="Re-type new password"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
                >
                  {isChangingPassword ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
