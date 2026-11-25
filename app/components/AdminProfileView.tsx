'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Lock,
  KeyRound,
  LogOut,
  Edit3,
  Save,
  X,
  ShieldCheck,
  Calendar,
  RefreshCw,
  Camera,
  Building2,
  ArrowLeft
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

interface AdminProfileViewProps {
  onBack?: () => void;
}

export const AdminProfileView: React.FC<AdminProfileViewProps> = ({ onBack }) => {
  const { adminUser, updateAdminProfile, companyConfig, setIsLogoutConfirmOpen, showToast, setCurrentTab } = useAdmin();

  const profile = adminUser || {
    id: 'SSH-10001',
    name: 'Founder Desk',
    email: 'admin@sshealthcare.in',
    role: 'Super Admin • Enterprise Master',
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
    name: profile.name || 'Founder Desk',
    phone: profile.phone || '+91 98111 22334',
    email: profile.email || 'admin@sshealthcare.in',
    role: profile.role || 'Super Admin • Founder Desk',
    avatar: profile.avatar || '',
    street: profile.address?.street || 'SS Healthcare Towers, Plot 42, Cyber Park, Sector 62',
    city: profile.address?.city || 'Noida',
    state: profile.address?.state || 'Uttar Pradesh',
    pincode: profile.address?.pincode || '201309'
  });

  useEffect(() => {
    if (adminUser) {
      setEditForm({
        name: adminUser.name || 'Founder Desk',
        phone: adminUser.phone || '+91 98111 22334',
        email: adminUser.email || 'admin@sshealthcare.in',
        role: adminUser.role || 'Super Admin • Founder Desk',
        avatar: adminUser.avatar || '',
        street: adminUser.address?.street || 'SS Healthcare Towers, Plot 42, Cyber Park, Sector 62',
        city: adminUser.address?.city || 'Noida',
        state: adminUser.address?.state || 'Uttar Pradesh',
        pincode: adminUser.address?.pincode || '201309'
      });
    }
  }, [adminUser]);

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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.email.trim()) {
      showToast('Full name and email address are required.', 'error');
      return;
    }

    setIsSaving(true);
    setTimeout(() => {
      updateAdminProfile({
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
        role: editForm.role.trim(),
        avatar: editForm.avatar.trim(),
        address: {
          street: editForm.street.trim(),
          city: editForm.city.trim(),
          state: editForm.state.trim(),
          pincode: editForm.pincode.trim()
        }
      });
      setIsSaving(false);
      setIsEditing(false);
    }, 250);
  };

  const handleChangePassword = (e: React.FormEvent) => {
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
    setTimeout(() => {
      setIsChangingPassword(false);
      setShowPasswordModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Admin password updated successfully! Keep your credentials confidential.', 'success');
    }, 300);
  };

  const getInitials = (name: string) => {
    const parts = (name || 'FD').trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }
    return (name || 'FD').slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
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
      </div>

      {/* ========================================================================= */}
      {/* 1. TOP PROFILE HERO BANNER (Matching Website Member Profile UI)           */}
      {/* ========================================================================= */}
      <section className="bg-gradient-to-r from-[#022421] via-[#04433d] to-[#022e28] rounded-3xl p-6 sm:p-8 border border-[#14b8a6]/40 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4 sm:gap-5">
          {/* Profile Photo / Avatar with Initials Fallback */}
          <div className="relative group">
            <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-tr from-[#14b8a6] via-[#0d9488] to-[#044841] border-2 border-[#2dd4bf]/70 flex items-center justify-center text-white font-black text-2xl sm:text-3xl shadow-xl shrink-0 overflow-hidden">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getInitials(profile.name)}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-[#022421] border border-[#2dd4bf] text-[#2dd4bf] hover:text-white hover:bg-[#0d9488] shadow-md transition-all cursor-pointer"
              title="Update profile photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {profile.name}
              </h2>
              <span className="text-[11px] font-extrabold px-3 py-1 rounded-xl shadow-xs border bg-emerald-500/20 text-emerald-300 border-emerald-400/40 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Super Admin • Verified</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-teal-200/90 font-medium pt-1">
              <span className="font-mono bg-black/40 px-2.5 py-1 rounded-lg border border-teal-400/30">
                Admin ID: <strong className="text-white">{profile.id || 'SSH-10001'}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-teal-300" />
                <span>Active Since: {profile.joinedDate || '01 Jan 2024'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions Header */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#2dd4bf]" />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-300" />
            <span>Change Password</span>
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* EDIT PROFILE FORM (DRAWER SECTION)                                        */}
      {/* ========================================================================= */}
      {isEditing && (
        <section className="bg-white rounded-3xl border-2 border-[#0d9488] shadow-xl p-6 sm:p-8 space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488]">
                <Edit3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Edit Admin Profile Information
                </h3>
                <span className="text-[10px] text-slate-400">
                  Update your display name, contact mobile, email, photo URL, and office address
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={editForm.phone}
                  onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-700">Profile Photo Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={editForm.avatar}
                  onChange={e => setEditForm({ ...editForm, avatar: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Role / Designation</label>
                <input
                  type="text"
                  value={editForm.role}
                  onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="font-bold text-slate-700">Office Address</label>
                <input
                  type="text"
                  value={editForm.street}
                  onChange={e => setEditForm({ ...editForm, street: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">City / District</label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={e => setEditForm({ ...editForm, city: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">State</label>
                <input
                  type="text"
                  value={editForm.state}
                  onChange={e => setEditForm({ ...editForm, state: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Pincode</label>
                <input
                  type="text"
                  value={editForm.pincode}
                  onChange={e => setEditForm({ ...editForm, pincode: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-1 focus:ring-[#0d9488] outline-none font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white text-xs font-black uppercase tracking-wider shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 text-[#2dd4bf]" />
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 2. PROFILE INFORMATION & ADMIN CREDENTIALS (2-COLUMN GRID)                */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column A: Profile Information */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488]">
                <User className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                Profile Information
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-xs text-[#0d9488] hover:text-[#04433d] font-bold cursor-pointer flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium">Full Name:</span>
              <strong className="text-slate-900 font-bold text-sm">{profile.name}</strong>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Mobile Number:</span>
              </span>
              <span className="text-slate-900 font-mono font-bold">
                {profile.phone || '+91 98111 22334'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>Email Address:</span>
              </span>
              <span className="text-slate-900 font-medium">{profile.email}</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Corporate Office Address:</span>
              </span>
              <strong className="text-slate-800 font-medium block pt-1">
                {profile.address?.street || 'SS Healthcare Towers, Plot 42, Cyber Park, Sector 62'}
              </strong>
              <span className="text-slate-600 block">
                {profile.address?.city || 'Noida'}, {profile.address?.state || 'Uttar Pradesh'} -{' '}
                {profile.address?.pincode || '201309'}
              </span>
            </div>
          </div>
        </div>

        {/* Column B: Administrative Credentials & Role */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                Administrative Credentials
              </h3>
            </div>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              Enterprise Master
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium">Admin ID:</span>
              <strong className="font-mono text-slate-900 text-sm font-black">
                {profile.id || 'SSH-10001'}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Organization:</span>
              </span>
              <strong className="text-slate-800 font-bold">
                {companyConfig?.name || 'SS Healthcare'}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium">Account Status:</span>
              <span className="inline-flex items-center gap-1.5 font-bold text-xs text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Active</span>
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium">Access Level:</span>
              <strong className="text-[#04433d] font-bold">
                {profile.role || 'Super Admin • Founder Desk'}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Last Session Login:</span>
              </span>
              <span className="text-slate-800 font-mono font-medium">
                Today, {profile.loginTime || '10:00 AM'}
              </span>
            </div>
          </div>
        </div>
      </section>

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

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPasswordModal(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#0d9488]" />
              <span>Change Password</span>
            </button>

            <button
              type="button"
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* MODAL: CHANGE PASSWORD                                                    */}
      {/* ========================================================================= */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
          onClick={e => {
            if (e.target === e.currentTarget) setShowPasswordModal(false);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#0d9488]" />
                <h3 className="text-base font-black text-slate-900">Change Admin Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">
                  Current Password: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">
                  New Password: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Min 6 characters"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">
                  Confirm New Password: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="Confirm new password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-5 py-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white font-black uppercase tracking-wider shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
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
