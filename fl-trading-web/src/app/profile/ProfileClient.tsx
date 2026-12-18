'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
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
  X, 
  Copy, 
  Share2, 
  Award, 
  Calendar, 
  Check, 
  AlertCircle, 
  RefreshCw,
  Sparkles,
  Clock,
  ShieldAlert,
  Send,
  Building2,
  CreditCard,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useApp } from '@/context/AppContext';
import { authService } from '@/services/auth';
import { memberService } from '@/services/member';
import { walletService } from '@/services/wallet';
import { ProfileChangeRequest } from '@/lib/db';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

function isRealBankAccount(account?: string | null): boolean {
  const clean = String(account || '').trim();
  if (!clean) return false;
  const upper = clean.toUpperCase();
  return upper !== 'NOT REGISTERED' && upper !== 'MASKED' && upper !== 'XXXXXXSKED';
}

function getEditableAccountDigits(account?: string | null): string {
  const clean = String(account || '').trim();
  return /^\d{9,18}$/.test(clean) ? clean : '';
}

function getCleanBankName(bankName?: string | null, hasAccount?: boolean): string {
  if (!hasAccount) return '';
  const clean = String(bankName || '').trim();
  if (
    !clean ||
    clean === 'Pending Verification' ||
    clean === 'Pending Bank Addition' ||
    clean === 'Not Configured'
  ) {
    return '';
  }
  return clean;
}

export default function MemberProfilePage() {
  const router = useRouter();
  const { user, setUser, accountStatus, logout, showToast, companyInfo } = useApp();
  const brandName = companyInfo.name || 'FL Trading.co';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<any>(user);

  // Profile Correction Approval Request Form State
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [approvalRequest, setApprovalRequest] = useState<ProfileChangeRequest | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    avatar: '',
    reason: '',
  });

  // Bank Account & Payout Details Form State
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [isSavingBank, setIsSavingBank] = useState(false);
  const [showBankConfirmModal, setShowBankConfirmModal] = useState(false);
  const [showMaskedAccount, setShowMaskedAccount] = useState(true);
  const [bankErrors, setBankErrors] = useState<Record<string, string>>({});
  const [bankApprovalRequest, setBankApprovalRequest] = useState<ProfileChangeRequest | null>(null);
  const [bankForm, setBankForm] = useState({
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    upiId: '',
    reason: '',
  });

  // Change Password Form State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Copy referral link feedback
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Load profile and approval request status from API or context
  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, approvalRes, walletRes] = await Promise.all([
        memberService.getProfile(),
        memberService.getProfileApprovalRequests(),
        walletService.getWalletData().catch(() => null),
      ]);

      const rawMember = res.success && res.data ? res.data : (user?.id ? user : null);
      const walletBank = walletRes?.success ? walletRes.data?.bankDetails : undefined;
      const rawBank = rawMember?.bankDetails;
      const hasLiveAccount = isRealBankAccount(rawBank?.account) || isRealBankAccount(walletBank?.account);
      const sanitizedBank = hasLiveAccount
        ? {
            account: isRealBankAccount(rawBank?.account) ? rawBank!.account : walletBank!.account,
            ifsc: rawBank?.ifsc || walletBank?.ifsc || '',
            bankName: getCleanBankName(rawBank?.bankName || walletBank?.bankName, true),
            holderName: rawBank?.holderName || walletBank?.holderName || rawMember?.name || '',
            upi: rawBank?.upi || walletBank?.upi || '',
            status: rawBank?.status || walletBank?.status,
          }
        : {
            account: 'Not Registered',
            ifsc: '',
            bankName: '',
            holderName: rawMember?.name || '',
            upi: '',
            status: 'PENDING',
          };

      const activeMember = rawMember ? { ...rawMember, bankDetails: sanitizedBank } : null;
      setProfileData(activeMember);
      setEditForm({
        name: activeMember?.name || '',
        phone: activeMember?.phone || '',
        email: activeMember?.email || '',
        street: activeMember?.address?.street || '',
        city: activeMember?.address?.city || '',
        state: activeMember?.address?.state || '',
        pincode: activeMember?.address?.pincode || '',
        avatar: (activeMember as any)?.avatar || '',
        reason: '',
      });

      const currentBank = activeMember?.bankDetails;
      const editableAcc = getEditableAccountDigits(currentBank?.account);
      setBankForm({
        bankName: getCleanBankName(currentBank?.bankName, isRealBankAccount(currentBank?.account)),
        accountHolderName: currentBank?.holderName || activeMember?.name || '',
        accountNumber: editableAcc,
        confirmAccountNumber: editableAcc,
        ifscCode: hasLiveAccount ? (currentBank?.ifsc || '') : '',
        upiId: hasLiveAccount ? (currentBank?.upi || '') : '',
        reason: '',
      });

      const storageKey = `ssh_profile_approval_req_${activeMember?.id || 'guest'}`;
      if (approvalRes.success && approvalRes.latestRequest) {
        setApprovalRequest(approvalRes.latestRequest);
        if (typeof window !== 'undefined') {
          localStorage.setItem(storageKey, JSON.stringify(approvalRes.latestRequest));
          if (approvalRes.latestRequest.status === 'APPROVED') {
            const notifiedKey = `ssh_approved_notified_${approvalRes.latestRequest.id}`;
            if (!localStorage.getItem(notifiedKey)) {
              localStorage.setItem(notifiedKey, '1');
              showToast('Admin has approved your profile change request!', 'success');
            }
          }
        }
      } else if (typeof window !== 'undefined') {
        const savedReq = localStorage.getItem(storageKey);
        if (savedReq) {
          try {
            setApprovalRequest(JSON.parse(savedReq));
          } catch {
            // ignore corrupt local cache
          }
        }
      }

      // Check for Bank Approval Request Status from localStorage and Admin Queue
      if (typeof window !== 'undefined') {
        const bankStorageKey = `ssh_bank_approval_req_${activeMember?.id || 'guest'}`;
        const adminReqsRaw = localStorage.getItem('ssh_admin_profile_requests');
        let latestAdminReq: ProfileChangeRequest | null = null;
        if (adminReqsRaw) {
          try {
            const allReqs: ProfileChangeRequest[] = JSON.parse(adminReqsRaw);
            const found = allReqs.find(
              (r) => r.memberId === activeMember?.id && r.requestedChanges?.bankDetails
            );
            if (found) latestAdminReq = found;
          } catch {}
        }

        const savedBankReq = localStorage.getItem(bankStorageKey);
        let parsedSaved: ProfileChangeRequest | null = null;
        if (savedBankReq) {
          try {
            parsedSaved = JSON.parse(savedBankReq);
          } catch {}
        }

        const effectiveBankReq = latestAdminReq || parsedSaved;
        if (effectiveBankReq) {
          let resolvedBankReq = effectiveBankReq;
          const reqBank = effectiveBankReq.requestedChanges?.bankDetails;
          const liveBankStatus = String(currentBank?.status || '').toUpperCase();
          const liveAccLast4 = String(currentBank?.account || '').replace(/\D/g, '').slice(-4);
          const reqAccLast4 = String(reqBank?.account || '').replace(/\D/g, '').slice(-4);
          const liveIfsc = String(currentBank?.ifsc || '').trim().toUpperCase();
          const reqIfsc = String(reqBank?.ifsc || '').trim().toUpperCase();
          const liveBankName = String(currentBank?.bankName || '').trim().toLowerCase();
          const reqBankName = String(reqBank?.bankName || '').trim().toLowerCase();

          // Reconcile stale localStorage PENDING_APPROVAL if live backend bank details already match
          // (Note: backend formatAssociateMember omits bankDetails.status, so liveBankStatus may be '')
          if (
            effectiveBankReq.status === 'PENDING_APPROVAL' &&
            reqBank &&
            liveBankStatus !== 'PENDING' &&
            liveBankStatus !== 'REJECTED' &&
            liveAccLast4 &&
            liveAccLast4 === reqAccLast4 &&
            liveIfsc === reqIfsc &&
            (!reqBankName || liveBankName === reqBankName)
          ) {
            resolvedBankReq = {
              ...effectiveBankReq,
              status: 'APPROVED',
              reviewedAt: effectiveBankReq.reviewedAt || new Date().toISOString(),
            };
            localStorage.setItem(bankStorageKey, JSON.stringify(resolvedBankReq));
          }

          setBankApprovalRequest(resolvedBankReq);
          // If approved by admin, apply the changes to bankDetails and show one-time approval popup
          if (resolvedBankReq.status === 'APPROVED') {
            const notifiedKey = `ssh_approved_notified_${resolvedBankReq.id}`;
            if (!localStorage.getItem(notifiedKey)) {
              localStorage.setItem(notifiedKey, '1');
              showToast('Admin has approved your bank details change request!', 'success');
            }
          }
          if (resolvedBankReq.status === 'APPROVED' && resolvedBankReq.requestedChanges?.bankDetails) {
            const approvedBank = resolvedBankReq.requestedChanges.bankDetails;
            const synced = {
              bankName: approvedBank.bankName || currentBank?.bankName || '',
              account: approvedBank.account || currentBank?.account || '',
              ifsc: approvedBank.ifsc || currentBank?.ifsc || '',
              holderName: approvedBank.holderName || currentBank?.holderName || activeMember?.name,
              upi: approvedBank.upi || currentBank?.upi || '',
              status: 'VERIFIED',
            };
            setProfileData((prev: any) => ({
              ...prev,
              bankDetails: synced,
            }));
            setUser((prev: any) => {
              if (!prev) return prev;
              const pb = prev.bankDetails;
              if (
                pb?.bankName === synced.bankName &&
                pb?.account === synced.account &&
                pb?.ifsc === synced.ifsc &&
                pb?.holderName === synced.holderName &&
                pb?.upi === synced.upi &&
                pb?.status === synced.status
              ) {
                return prev;
              }
              const next = { ...prev, bankDetails: synced };
              localStorage.setItem('ssh_user', JSON.stringify(next));
              return next;
            });
          }
        }
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Failed to load member profile'));
      setProfileData(user);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Handle Send Profile Correction Request for Admin Approval
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.phone.trim()) {
      showToast('Full name and mobile number are required.', 'error');
      return;
    }

    if (!editForm.reason.trim()) {
      showToast('Please enter a reason explaining the profile correction request.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
        avatar: editForm.avatar.trim(),
        address: {
          street: editForm.street.trim(),
          city: editForm.city.trim(),
          state: editForm.state.trim(),
          pincode: editForm.pincode.trim(),
        },
        reason: editForm.reason.trim(),
      };

      const res = await memberService.requestProfileApproval(payload);
      if (res.success && res.data) {
        setApprovalRequest(res.data);
        if (typeof window !== 'undefined') {
          const storageKey = `ssh_profile_approval_req_${(profileData || user)?.id || 'guest'}`;
          localStorage.setItem(storageKey, JSON.stringify(res.data));
        }
        showToast(res.message || 'Profile change request sent to Admin for approval!', 'success');
        setEditForm((prev) => ({ ...prev, reason: '' }));
        setIsEditing(false);
      } else {
        showToast(extractErrorMessage(res, 'Failed to submit approval request.'), 'error');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Error sending profile approval request.'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Change Password Submit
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
      const res = await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });

      if (res.success) {
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        showToast(res.message || 'Password changed successfully! Keep your credentials confidential.', 'success');
      } else {
        showToast(extractErrorMessage(res, 'Failed to change password. Please verify current password.'), 'error');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Error communicating with password service.'), 'error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const member = profileData || (user?.id ? user : null);
  const isActivated = accountStatus === 'ACTIVE' || member?.isActivated === true;
  const referralCode = member?.id || '';
  const referralLink = `https://fltrading.in/register?ref=${referralCode}`;

  const isBankConfigured = isRealBankAccount(member?.bankDetails?.account);
  const bankVerificationStatus = String(member?.bankDetails?.status || '').toUpperCase();

  // Handle Save (First-Time Direct Setup) OR Send Change Request (Second-Time Admin Approval)
  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankErrors({});

    const errors: Record<string, string> = {};

    if (!bankForm.bankName.trim()) {
      errors.bankName = 'Select bank name is required.';
    }

    if (!bankForm.accountHolderName.trim()) {
      errors.accountHolderName = 'Account holder name is required.';
    }

    const cleanAcc = bankForm.accountNumber.trim();
    if (!cleanAcc) {
      errors.accountNumber = 'Bank account number is required.';
    } else if (!/^\d{9,18}$/.test(cleanAcc)) {
      errors.accountNumber = 'Account number must be between 9 and 18 numeric digits.';
    }

    if (!bankForm.confirmAccountNumber.trim()) {
      errors.confirmAccountNumber = 'Please confirm your bank account number.';
    } else if (cleanAcc !== bankForm.confirmAccountNumber.trim()) {
      errors.confirmAccountNumber = 'Account numbers do not match. Please verify carefully.';
    }

    const cleanIfsc = bankForm.ifscCode.trim().toUpperCase();
    if (!cleanIfsc) {
      errors.ifscCode = 'Bank IFSC code is required.';
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      errors.ifscCode = 'Invalid IFSC format. 11 characters required with 5th char 0 (e.g. HDFC0001234, SBIN0004567).';
    }

    if (bankForm.upiId.trim() && !/^[\w.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(bankForm.upiId.trim())) {
      errors.upiId = 'Invalid UPI ID format (e.g. name@okhdfcbank or 6284834343@paytm).';
    }

    // If bank is already configured (SECOND TIME), require reason
    if (isBankConfigured && !bankForm.reason.trim()) {
      errors.reason = 'Please enter a reason explaining the bank account change request.';
    }

    if (Object.keys(errors).length > 0) {
      setBankErrors(errors);
      showToast(Object.values(errors)[0], 'error');
      return;
    }

    if (!isBankConfigured) {
      setShowBankConfirmModal(true);
      return;
    }

    await executeSaveBankDetails();
  };

  const executeSaveBankDetails = async () => {
    const cleanAcc = bankForm.accountNumber.trim();
    const cleanIfsc = bankForm.ifscCode.trim().toUpperCase();
    setIsSavingBank(true);
    try {
      if (!isBankConfigured) {
        // =========================================================================
        // FIRST TIME: Direct Save - No Admin Approval Required!
        // =========================================================================
        const payload = {
          bankName: bankForm.bankName.trim(),
          holderName: bankForm.accountHolderName.trim(),
          account: cleanAcc,
          ifsc: cleanIfsc,
          upi: bankForm.upiId.trim() || undefined,
        };

        const res = await walletService.updateBankDetails(payload);
        if (res.success) {
          const updatedBankDetails = {
            bankName: payload.bankName,
            holderName: payload.holderName,
            account: payload.account,
            ifsc: payload.ifsc,
            upi: payload.upi || '',
            status: 'VERIFIED',
          };

          setProfileData((prev: any) => ({
            ...prev,
            bankDetails: updatedBankDetails,
          }));

          setUser((prev: any) => {
            const next = { ...prev, bankDetails: updatedBankDetails };
            if (typeof window !== 'undefined') {
              localStorage.setItem('ssh_user', JSON.stringify(next));
            }
            return next;
          });

          setIsEditingBank(false);
          setBankForm(prev => ({ ...prev, reason: '' }));
          showToast('Bank details added successfully! Your payout account is now verified and active.', 'success');
        } else {
          showToast(extractErrorMessage(res, 'Failed to update bank details.'), 'error');
        }
      } else {
        // =========================================================================
        // SECOND TIME: Send Request to Backend & Admin for Approval!
        // =========================================================================
        const payload = {
          bankName: bankForm.bankName.trim(),
          holderName: bankForm.accountHolderName.trim(),
          account: cleanAcc,
          ifsc: cleanIfsc,
          upi: bankForm.upiId.trim() || undefined,
        };

        const res = await walletService.updateBankDetails(payload);
        if (!res.success) {
          showToast(extractErrorMessage(res, 'Failed to submit bank change request.'), 'error');
          return;
        }

        const currentBank = member?.bankDetails;
        const bankReq: ProfileChangeRequest = {
          id: res.data?.requestNo || res.data?.id || `REQ-BANK-${Date.now().toString().slice(-6)}`,
          memberId: member?.id || 'FLT-MEMBER',
          memberName: member?.name || 'Associate',
          type: 'BANK',
          currentData: {
            name: member?.name || '',
            phone: member?.phone || '',
            email: member?.email || '',
            address: { ...(member?.address || { street: '', city: '', state: '', pincode: '' }) },
            bankDetails: {
              bankName: currentBank?.bankName || '',
              account: currentBank?.account || '',
              ifsc: currentBank?.ifsc || '',
              holderName: currentBank?.holderName || member?.name || '',
              upi: currentBank?.upi || '',
            },
          },
          requestedChanges: {
            name: member?.name || '',
            phone: member?.phone || '',
            email: member?.email || '',
            address: { ...(member?.address || { street: '', city: '', state: '', pincode: '' }) },
            bankDetails: {
              bankName: payload.bankName,
              account: payload.account,
              ifsc: payload.ifsc,
              holderName: payload.holderName,
              upi: payload.upi || '',
            },
          },
          reason: bankForm.reason.trim(),
          status: 'PENDING_APPROVAL',
          submittedAt: new Date().toISOString(),
        };

        if (typeof window !== 'undefined') {
          const bankStorageKey = `ssh_bank_approval_req_${member?.id || 'guest'}`;
          localStorage.setItem(bankStorageKey, JSON.stringify(bankReq));
        }

        setBankApprovalRequest(bankReq);
        setIsEditingBank(false);
        setBankForm(prev => ({ ...prev, reason: '' }));
        showToast('Bank change request sent to Admin for approval! Details will update once reviewed.', 'success');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Error updating bank details.'), 'error');
    } finally {
      setIsSavingBank(false);
    }
  };

  const handleCopyLink = () => {
    if (!referralCode) {
      showToast('Sponsor ID is not available yet.', 'warning');
      return;
    }
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    showToast('Referral invitation link copied to clipboard!', 'success');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCode = () => {
    if (!referralCode) {
      showToast('Sponsor ID is not available yet.', 'warning');
      return;
    }
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    showToast('Referral code copied to clipboard!', 'success');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <MemberLayout
      title="My Profile"
      subtitle="View and manage your personal identity, residential address, membership credentials, and referral link."
      allowInactive={true}
    >
      <div className="space-y-6 sm:space-y-8 animate-fadeIn pb-8">
        
        {/* Loading skeleton / indicator */}
        {loading && (
          <div className="space-y-6 animate-pulse">
            <div className="h-36 rounded-3xl bg-slate-200/80" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 rounded-3xl bg-slate-200/80" />
              <div className="h-96 rounded-3xl bg-slate-200/80" />
            </div>
            <div className="h-36 rounded-3xl bg-slate-200/80" />
          </div>
        )}

        {/* Error notification */}
        {error && !loading && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={loadProfile}
              className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-900 cursor-pointer hover:bg-rose-50"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state fallback */}
        {!loading && !member && (
          <div className="p-12 rounded-3xl bg-white border border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <User className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-slate-800">No Member Profile Record Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              We could not find an active member profile for this session. Please log in or refresh your session.
            </p>
            <button
              onClick={() => router.push('/login')}
              className="px-5 py-2.5 rounded-xl bg-[#0c4a6e] text-white text-xs font-bold uppercase tracking-wider"
            >
              Go to Login
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 1. TOP PROFILE HERO BANNER                                                */}
        {/* ========================================================================= */}
        {!loading && member && (
          <section className="relative overflow-hidden bg-gradient-to-br from-[#082f49] via-[#0c4a6e] to-[#082f49] rounded-3xl p-6 sm:p-8 border border-[#0c4a6e]/35 text-white shadow-2xl shadow-sky-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#0c4a6e]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative z-10 flex items-start sm:items-center gap-4 sm:gap-5">
              {/* Profile Photo / Avatar with Initials Fallback */}
              <div className="relative group">
                <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-tr from-[#0284c7] via-[#0ea5e9] to-[#0284c7] border-2 border-[#7dd3fc]/70 ring-4 ring-[#0c4a6e]/20 flex items-center justify-center text-white font-black text-2xl sm:text-3xl shadow-xl shrink-0 overflow-hidden">
                  {member?.avatar ? (
                    <img
                      src={member.avatar}
                      alt={member?.name || 'Associate'}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{member?.name ? member.name.charAt(0) : 'A'}</span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {member?.name || 'Associate'}
                  </h2>
                  <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full shadow-xs border backdrop-blur-xs ${
                    isActivated
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                  }`}>
                    {isActivated ? (['star', 'silver', 'gold', 'ruby', 'platinum', 'diamond', 'crown', 'king'].includes((member?.rank || '').toLowerCase().replace(/ leader$/i, '').trim()) ? `${member?.rank} Leader` : 'Unranked') : 'Unactivated Associate'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs text-sky-100/90 font-medium pt-0.5">
                  <span className="font-mono bg-white/10 backdrop-blur-md px-3 py-1 rounded-xl border border-white/15 shadow-2xs">
                    Member ID: <strong className="text-white">{member?.id || '—'}</strong>
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1 rounded-xl border border-white/10">
                    <Calendar className="w-3.5 h-3.5 text-[#7dd3fc]" />
                    <span>Registered: {member?.joinedDate || '—'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Header */}
            <div className="relative z-10 flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => setShowPasswordModal(true)}
                className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold text-xs flex items-center gap-2 border border-white/20 hover:border-[#7dd3fc]/50 shadow-lg transition-all cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                <span>Change Password</span>
              </button>
            </div>

          </section>
        )}

        {/* ========================================================================= */}
        {/* REQUEST PROFILE CHANGE FORM (ADMIN APPROVAL REQUIRED)                     */}
        {/* ========================================================================= */}
        {!loading && isEditing && (
          <section className="bg-white rounded-3xl border border-slate-200 shadow-[0_14px_40px_rgb(0,0,0,0.06)] overflow-hidden animate-fadeIn">
            <div className="px-6 sm:px-8 py-5 bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15 text-[#7dd3fc]">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Send Profile Correction for Admin Approval
                  </h3>
                  <span className="text-[11px] text-sky-200/90">
                    Submit corrected personal details. Changes apply once reviewed and approved by Admin.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200/90 flex items-start gap-2.5 shadow-2xs">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="text-xs font-bold text-red-600 leading-relaxed">
                  To change any detail, send a request to Admin for approval.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Mobile Number <span className="text-rose-500">*</span></label>
                    <input
                      type="tel"
                      required
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold font-mono text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="font-bold text-slate-700">Profile Photo Image URL (Optional)</label>
                    <input
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      value={editForm.avatar}
                      onChange={(e) => setEditForm({ ...editForm, avatar: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="font-bold text-slate-700">Street Address</label>
                    <input
                      type="text"
                      value={editForm.street}
                      onChange={(e) => setEditForm({ ...editForm, street: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">City / District</label>
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">State</label>
                    <input
                      type="text"
                      value={editForm.state}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Pincode</label>
                    <input
                      type="text"
                      value={editForm.pincode}
                      onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold font-mono text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="font-bold text-slate-700">
                      Reason for Profile Correction <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Explain what was entered incorrectly during registration and why this correction is needed..."
                      value={editForm.reason}
                      onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                    />
                  </div>

                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#082f49] hover:to-[#0c4a6e] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2 transition-all disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5 text-[#7dd3fc]" />
                        <span>Send for Admin Approval</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 2. PROFILE INFORMATION & MEMBERSHIP DETAILS (2-COLUMN GRID)               */}
        {/* ========================================================================= */}
        {!loading && member && !isEditing && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Column A: Profile Information */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(13,148,136,0.08)] transition-all p-6 sm:p-7 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 text-[#0c4a6e]">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                        Profile Information
                      </h3>
                      <span className="text-[10px] text-slate-400 font-medium block">
                        Registered Personal Identity
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-slate-500" />
                    <span>Locked</span>
                  </span>
                </div>

                {/* Red Notice Line: Admin approval rule */}
                <p className="text-xs font-bold text-red-600 bg-red-50/90 border border-red-200 rounded-2xl px-3.5 py-2.5 flex items-start gap-2 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    To change any detail, send a request to Admin for approval.
                  </span>
                </p>

                {/* Pending / Latest Approval Request Status Banner */}
                {approvalRequest && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                      approvalRequest.status === 'PENDING_APPROVAL'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : approvalRequest.status === 'APPROVED'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {approvalRequest.status === 'PENDING_APPROVAL'
                            ? 'Profile Change Request Pending Admin Approval'
                            : approvalRequest.status === 'APPROVED'
                            ? 'Profile Change Approved by Admin'
                            : 'Profile Change Request Rejected'}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 border border-current/20 whitespace-nowrap shrink-0">
                        {approvalRequest.id}
                      </span>
                    </div>
                    <p className="text-[11px] opacity-90">
                      Requested Name: <strong>{approvalRequest.requestedChanges.name}</strong> • Phone:{' '}
                      <strong className="font-mono">{approvalRequest.requestedChanges.phone}</strong>
                    </p>
                    {approvalRequest.reason && (
                      <p className="text-[11px] opacity-80">Reason: {approvalRequest.reason}</p>
                    )}
                  </div>
                )}

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Full Name:</span>
                    </span>
                    <strong className="text-slate-900 font-extrabold text-sm">{member?.name || 'Associate'}</strong>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Mobile Number:</span>
                    </span>
                    <span className="text-slate-900 font-mono font-bold">{member?.phone || '—'}</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Email Address:</span>
                    </span>
                    <span className="text-slate-900 font-semibold">{member?.email || '—'}</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Residential Address:</span>
                    </span>
                    <strong className="text-slate-800 font-semibold block pt-1 pl-5.5">
                      {member?.address?.street || 'Not provided'}
                    </strong>
                    {(member?.address?.city || member?.address?.state || member?.address?.pincode) && (
                      <span className="text-slate-600 block pl-5.5">
                        {[member?.address?.city, member?.address?.state].filter(Boolean).join(', ')}
                        {member?.address?.pincode ? ` - ${member.address.pincode}` : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#082f49] hover:to-[#0c4a6e] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#7dd3fc]" />
                  <span>Edit &amp; Send for Admin Approval</span>
                </button>
              </div>
            </div>

            {/* Column B: Membership Details */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(13,148,136,0.08)] transition-all p-6 sm:p-7 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 text-[#0c4a6e]">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                        Membership Details
                      </h3>
                      <span className="text-[10px] text-slate-400 font-medium block">
                        Account Standing &amp; Rank
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-sky-50 text-[#0c4a6e] border border-sky-200/70">
                    Official Record
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium">Member ID:</span>
                    <strong className="font-mono text-[#0c4a6e] bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200/70 text-xs font-black">
                      {member?.id || '—'}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Registration Date:</span>
                    </span>
                    <strong className="text-slate-800 font-semibold">{member?.joinedDate || '—'}</strong>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium">Activation Status:</span>
                    <span className={`inline-flex items-center gap-1.5 font-bold text-xs ${
                      isActivated 
                        ? 'text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200' 
                        : accountStatus === 'PENDING'
                        ? 'text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200'
                        : 'text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200'
                    }`}>
                      {isActivated ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Active</span>
                        </>
                      ) : accountStatus === 'PENDING' ? (
                        <>
                          <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                          <span>Pending Verification</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5 text-rose-600" />
                          <span>Inactive</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium">Activation Date:</span>
                    <span className="text-slate-800 font-semibold">
                      {isActivated 
                        ? (member?.activationDate || 'Active') 
                        : accountStatus === 'PENDING'
                        ? 'Payment Under Review'
                        : 'Pending Starter Kit Purchase'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors">
                    <span className="text-slate-500 font-medium">Current Rank:</span>
                    <strong className="text-[#0c4a6e] font-extrabold bg-amber-50 px-3 py-1 rounded-full border border-amber-200/80">
                      {isActivated ? (['star', 'silver', 'gold', 'ruby', 'platinum', 'diamond', 'crown', 'king'].includes((member?.rank || '').toLowerCase().replace(/ leader$/i, '').trim()) ? `${member?.rank} Leader` : 'Unranked') : 'Unactivated (Pending Starter Kit)'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

          </section>
        )}

        {/* ========================================================================= */}
        {/* 3. BANK ACCOUNT & PAYOUT DETAILS                                          */}
        {/* ========================================================================= */}
        {!loading && member && !isEditing && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgb(13,148,136,0.08)] transition-all p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-100 gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 text-[#0c4a6e]">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                    Bank Account &amp; Payout Details
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium block">
                    Verified bank account for automated weekly generation income disbursements
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                {isBankConfigured ? (
                  <>
                    {bankVerificationStatus === 'PENDING' ? (
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 whitespace-nowrap">
                        <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                        <span>Pending Verification</span>
                      </span>
                    ) : bankVerificationStatus === 'REJECTED' ? (
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 whitespace-nowrap">
                        <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
                        <span>Verification Rejected</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 whitespace-nowrap">
                        <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>Active Payout Account</span>
                      </span>
                    )}
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1 whitespace-nowrap">
                      <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>Locked</span>
                    </span>
                  </>
                ) : (
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 whitespace-nowrap">
                    <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                    <span>Initial Setup Required</span>
                  </span>
                )}
                
                {!isEditingBank && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentBank = member?.bankDetails;
                      const editableAcc = getEditableAccountDigits(currentBank?.account);
                      const hasAcc = isRealBankAccount(currentBank?.account);
                      setBankForm({
                        bankName: getCleanBankName(currentBank?.bankName, hasAcc),
                        accountHolderName: currentBank?.holderName || member?.name || '',
                        accountNumber: editableAcc,
                        confirmAccountNumber: editableAcc,
                        ifscCode: hasAcc ? (currentBank?.ifsc || '') : '',
                        upiId: hasAcc ? (currentBank?.upi || '') : '',
                        reason: '',
                      });
                      setBankErrors({});
                      setIsEditingBank(true);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold text-[11px] sm:text-xs flex items-center gap-1.5 transition-colors cursor-pointer border whitespace-nowrap ${
                      isBankConfigured
                        ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                        : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                    }`}
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{isBankConfigured ? 'Request Bank Change' : '+ Add Bank Details (Direct Setup)'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Admin Approval Rule Notice */}
            {isBankConfigured ? (
              <p className="text-xs font-bold text-red-600 bg-red-50/90 border border-red-200 rounded-2xl px-3.5 py-2.5 flex items-start gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  Bank details are locked after initial setup. To change your payout account, send a request to Admin for approval.
                </span>
              </p>
            ) : (
              <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold">First-Time Bank Setup: </span>
                  <span>
                    You can add your payout bank details directly without waiting for admin approval. Once saved, details are locked to protect your weekly payouts.
                  </span>
                </div>
              </div>
            )}

            {/* Pending / Latest Bank Approval Request Status Banner */}
            {bankApprovalRequest && (
              <div
                className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                  bankApprovalRequest.status === 'PENDING_APPROVAL'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : bankApprovalRequest.status === 'APPROVED'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {bankApprovalRequest.status === 'PENDING_APPROVAL'
                        ? 'Bank Change Request Pending Admin Approval'
                        : bankApprovalRequest.status === 'APPROVED'
                        ? 'Bank Details Change Approved by Admin'
                        : 'Bank Change Request Rejected'}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 border border-current/20 whitespace-nowrap shrink-0">
                    {bankApprovalRequest.id}
                  </span>
                </div>
                {bankApprovalRequest.requestedChanges?.bankDetails && (
                  <p className="text-[11px] opacity-90">
                    Requested Bank: <strong>{bankApprovalRequest.requestedChanges.bankDetails.bankName}</strong> • A/C:{' '}
                    <strong className="font-mono">
                      {bankApprovalRequest.requestedChanges.bankDetails.account
                        ? (bankApprovalRequest.requestedChanges.bankDetails.account.length > 4
                            ? '•••• •••• ' + bankApprovalRequest.requestedChanges.bankDetails.account.slice(-4)
                            : bankApprovalRequest.requestedChanges.bankDetails.account)
                        : '—'}
                    </strong>{' '}
                    • IFSC: <strong className="font-mono">{bankApprovalRequest.requestedChanges.bankDetails.ifsc}</strong>
                  </p>
                )}
                {bankApprovalRequest.reason && (
                  <p className="text-[11px] opacity-80">Reason: {bankApprovalRequest.reason}</p>
                )}
              </div>
            )}

            {/* Direct Bank Settlements Highlight Pill */}
            <div className="p-4 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/60 via-slate-50/80 to-emerald-50/40 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-sky-100/80 text-[#0c4a6e] shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-[#0c4a6e]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-800 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                  <span>Direct Bank Settlements</span>
                  <span className="text-[10px] font-mono font-bold bg-[#0c4a6e] text-[#38bdf8] px-2 py-0.5 rounded-full self-start sm:self-auto whitespace-nowrap">
                    Admin-Approved Withdrawals
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Following the Sunday midnight weekly closing, your accrued generation and repurchase commissions move to Vault 2. Balances of ₹1,000 or more can be withdrawn directly to this verified bank account via the Wallet page, subject to Admin review and approval with corporate UTR tracking. No auto-withdrawals.
                </p>
              </div>
            </div>

            {/* Display Mode */}
            {!isEditingBank ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                  {/* Bank Name */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Bank Name:</span>
                    </span>
                    <strong className="text-slate-900 font-extrabold text-sm block pl-5">
                      {getCleanBankName(member?.bankDetails?.bankName, isBankConfigured) || 'Not Configured'}
                    </strong>
                  </div>

                  {/* Account Holder Name */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Account Holder Name:</span>
                    </span>
                    <strong className="text-slate-900 font-bold block pl-5">
                      {member?.bankDetails?.holderName || member?.name || 'Not Provided'}
                    </strong>
                  </div>

                  {/* Account Number */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        <span>Account Number:</span>
                      </span>
                      {isBankConfigured && (
                        <button
                          type="button"
                          onClick={() => setShowMaskedAccount(!showMaskedAccount)}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
                          title={showMaskedAccount ? 'Show full account number' : 'Mask account number'}
                        >
                          {showMaskedAccount ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                    <strong className="text-slate-900 font-mono font-bold block pl-5">
                      {isBankConfigured
                        ? showMaskedAccount
                          ? (member!.bankDetails!.account!.length > 4 
                              ? '•••• •••• ' + member!.bankDetails!.account!.slice(-4) 
                              : member!.bankDetails!.account)
                          : member!.bankDetails!.account
                        : 'Not Registered'}
                    </strong>
                  </div>

                  {/* IFSC Code */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Bank IFSC Code:</span>
                    </span>
                    <strong className="text-slate-900 font-mono font-bold block pl-5">
                      {(isBankConfigured && member?.bankDetails?.ifsc) ? member.bankDetails.ifsc : 'Not Registered'}
                    </strong>
                  </div>

                  {/* UPI ID */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 text-[#0c4a6e] font-bold text-xs select-none">₹</span>
                      <span>UPI ID (Instant Backup):</span>
                    </span>
                    <strong className="text-slate-900 font-mono font-bold block pl-5">
                      {member?.bankDetails?.upi || 'Optional / Not Configured'}
                    </strong>
                  </div>

                  {/* Settlement Schedule */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-sky-200 transition-colors space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>Payout Schedule:</span>
                    </span>
                    <span className="text-emerald-700 font-bold block pl-5">
                      Every Sunday Midnight (100% Disbursed)
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-[11px] text-slate-500 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Protected by 256-bit encryption. Details strictly utilized for automated weekly generation earnings disbursement.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const currentBank = member?.bankDetails;
                      const editableAcc = getEditableAccountDigits(currentBank?.account);
                      const hasAcc = isRealBankAccount(currentBank?.account);
                      setBankForm({
                        bankName: getCleanBankName(currentBank?.bankName, hasAcc),
                        accountHolderName: currentBank?.holderName || member?.name || '',
                        accountNumber: editableAcc,
                        confirmAccountNumber: editableAcc,
                        ifscCode: hasAcc ? (currentBank?.ifsc || '') : '',
                        upiId: hasAcc ? (currentBank?.upi || '') : '',
                        reason: '',
                      });
                      setBankErrors({});
                      setIsEditingBank(true);
                    }}
                    className="text-xs font-bold text-[#0c4a6e] hover:text-[#082f49] hover:underline self-end sm:self-auto cursor-pointer"
                  >
                    {isBankConfigured ? 'Request Bank Account Change' : '+ Add Bank Account Details (Direct Setup)'}
                  </button>
                </div>
              </div>
            ) : (
              /* Edit Form Mode */
              <form onSubmit={handleSaveBankDetails} className="space-y-4 pt-1">
                <div className="p-4 sm:p-5 rounded-2xl border border-sky-200 bg-white space-y-4 shadow-sm">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <Edit3 className="w-3.5 h-3.5 text-[#0c4a6e]" />
                      <span>
                        {isBankConfigured 
                          ? 'Send Bank Account Change for Admin Approval' 
                          : 'Add Payout Bank Account Details (Direct Setup)'}
                      </span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsEditingBank(false)}
                      className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {isBankConfigured ? (
                    <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200/90 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <p className="text-xs font-bold text-red-600 leading-relaxed">
                        To change your payout bank account, submit your new details with a reason for Admin verification.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/90 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <p className="text-xs font-semibold text-emerald-800 leading-relaxed">
                        First-time bank setup is saved directly without requiring admin approval. Once saved, details are locked to protect your payouts.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Bank Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Select Bank <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <select
                          name="bankName"
                          value={bankForm.bankName}
                          onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                          className={`w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white font-medium text-slate-800 transition-colors ${
                            bankErrors.bankName ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        >
                          <option value="">-- Select Bank --</option>
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="State Bank of India">State Bank of India (SBI)</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                          <option value="Punjab National Bank">Punjab National Bank (PNB)</option>
                          <option value="Axis Bank">Axis Bank</option>
                          <option value="Bank of Baroda">Bank of Baroda</option>
                          <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                          <option value="Canara Bank">Canara Bank</option>
                          <option value="Union Bank of India">Union Bank of India</option>
                          <option value="IndusInd Bank">IndusInd Bank</option>
                          <option value="Bank of India">Bank of India</option>
                          <option value="Central Bank of India">Central Bank of India</option>
                          <option value="Yes Bank">Yes Bank</option>
                          <option value="Other Bank">Other Indian Bank</option>
                        </select>
                      </div>
                      {bankErrors.bankName && (
                        <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.bankName}
                        </p>
                      )}
                    </div>

                    {/* Account Holder Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Account Holder Name <span className="text-slate-400 font-normal">(as on passbook)</span> <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="text"
                          required
                          name="accountHolderName"
                          placeholder={member?.name || "Full name on bank account"}
                          value={bankForm.accountHolderName}
                          onChange={(e) => setBankForm({ ...bankForm, accountHolderName: e.target.value })}
                          className={`w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white text-slate-800 transition-colors ${
                            bankErrors.accountHolderName ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        />
                      </div>
                      {bankErrors.accountHolderName && (
                        <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.accountHolderName}
                        </p>
                      )}
                    </div>

                    {/* Bank Account Number */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Bank Account Number <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="text"
                          required
                          name="accountNumber"
                          inputMode="numeric"
                          placeholder="e.g. 50100234567890"
                          value={bankForm.accountNumber}
                          onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value.replace(/\D/g, '') })}
                          className={`w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white font-mono font-bold tracking-wider transition-colors ${
                            bankErrors.accountNumber ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        />
                      </div>
                      {bankErrors.accountNumber && (
                        <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.accountNumber}
                        </p>
                      )}
                    </div>

                    {/* Confirm Account Number */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Confirm Account Number <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="text"
                          required
                          name="confirmAccountNumber"
                          inputMode="numeric"
                          placeholder="Re-enter bank account number"
                          value={bankForm.confirmAccountNumber}
                          onChange={(e) => setBankForm({ ...bankForm, confirmAccountNumber: e.target.value.replace(/\D/g, '') })}
                          className={`w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white font-mono font-bold tracking-wider transition-colors ${
                            bankErrors.confirmAccountNumber ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        />
                      </div>
                      {bankErrors.confirmAccountNumber ? (
                        <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.confirmAccountNumber}
                        </p>
                      ) : bankForm.confirmAccountNumber && bankForm.accountNumber === bankForm.confirmAccountNumber ? (
                        <p className="text-[11px] text-emerald-600 mt-1 font-semibold flex items-center gap-1">
                          <Check className="w-3 h-3" /> Account numbers match perfectly
                        </p>
                      ) : null}
                    </div>

                    {/* IFSC Code */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Bank IFSC Code <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="text"
                          required
                          name="ifscCode"
                          maxLength={11}
                          placeholder="e.g. HDFC0001234"
                          value={bankForm.ifscCode}
                          onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })}
                          className={`w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white uppercase font-mono font-bold tracking-wider transition-colors ${
                            bankErrors.ifscCode ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        />
                      </div>
                      {bankErrors.ifscCode && (
                        <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.ifscCode}
                        </p>
                      )}
                    </div>

                    {/* UPI ID (Optional) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        UPI ID <span className="text-slate-400 font-normal">(Optional for instant backup)</span>
                      </label>
                      <div className="relative">
                        <span className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 font-bold text-xs select-none">₹</span>
                        <input
                          type="text"
                          name="upiId"
                          placeholder="e.g. yourname@okhdfcbank"
                          value={bankForm.upiId}
                          onChange={(e) => setBankForm({ ...bankForm, upiId: e.target.value })}
                          className={`w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white font-mono transition-colors ${
                            bankErrors.upiId ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        />
                      </div>
                      {bankErrors.upiId && (
                        <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.upiId}
                        </p>
                      )}
                    </div>

                    {/* Reason for Change (Required only when bank is already configured) */}
                    {isBankConfigured && (
                      <div className="sm:col-span-2 space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          Reason for Bank Account Change <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          required
                          rows={2}
                          placeholder="Explain why you need to change your payout bank account (e.g. account closed, switched primary bank, IFSC changed)..."
                          value={bankForm.reason}
                          onChange={(e) => setBankForm({ ...bankForm, reason: e.target.value })}
                          className={`w-full px-3.5 py-2.5 text-xs sm:text-sm border rounded-xl bg-white text-slate-800 transition-colors ${
                            bankErrors.reason ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300 focus:border-[#0c4a6e]'
                          } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                        />
                        {bankErrors.reason && (
                          <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" /> {bankErrors.reason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsEditingBank(false)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingBank}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#082f49] hover:to-[#0c4a6e] text-white font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {isSavingBank ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>{isBankConfigured ? 'Sending Request...' : 'Saving Bank Details...'}</span>
                        </>
                      ) : isBankConfigured ? (
                        <>
                          <Send className="w-3.5 h-3.5 text-[#7dd3fc]" />
                          <span>Send for Admin Approval</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#7dd3fc]" />
                          <span>Save Bank Details</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}

          </section>
        )}

        {/* ========================================================================= */}
        {/* 4. REFERRAL INFORMATION (VISIBLE ONLY AFTER SUCCESSFUL ACTIVATION)        */}
        {/* ========================================================================= */}
        {!loading && member && !isEditing && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 text-[#0c4a6e]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                    Referral Information
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Personal referral code and invite link for sponsoring frontline associates
                  </span>
                </div>
              </div>

              <span className={`text-[10px] font-mono font-bold px-3 py-1 rounded-full border ${
                isActivated 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}>
                {isActivated ? 'ACTIVE' : 'PENDING ACTIVATION'}
              </span>
            </div>

            <div className="space-y-4 text-xs pt-1">
              <div className="relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-sky-50 via-emerald-50/80 to-sky-50/50 border border-sky-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#0c4a6e] block">
                    Personal Sponsor / Referral Code
                  </span>
                  <strong className="inline-block text-lg font-black font-mono text-slate-900 tracking-wider bg-white px-3.5 py-1.5 rounded-xl border border-sky-200/80 shadow-2xs">
                    {referralCode || '—'}
                  </strong>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#0c4a6e]" />}
                    <span>{copiedCode ? 'Code Copied' : 'Copy Code'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#0c4a6e]" />}
                    <span>{copiedLink ? 'Link Copied' : 'Copy Link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const text = encodeURIComponent(`Join ${brandName} with me! Sponsor Code: ${referralCode}. Official registration: ${referralLink}`);
                      window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share WhatsApp</span>
                  </button>
                </div>
              </div>

              {!isActivated && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-medium">
                    <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Your Sponsor ID is visible. Activate your Starter Kit to unlock payouts and commissions.</span>
                  </div>
                  <button
                    onClick={() => router.push('/activation')}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0 self-start sm:self-auto"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Go to Starter Kit Activation</span>
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 5. ACCOUNT SECURITY & CHANGE PASSWORD                                     */}
        {/* ========================================================================= */}
        {!loading && member && !isEditing && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-100 text-rose-700">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                    Account Security
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Manage login credentials and secure access
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Protected
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80">
              <div className="space-y-0.5">
                <strong className="text-xs font-bold text-slate-900 block">Password Protection</strong>
                <p className="text-[11px] text-slate-500">
                  Keep your member login password confidential. Change your password periodically to protect your account.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#0c4a6e]" />
                  <span>Change Password</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push('/login');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </section>
        )}

      </div>

      {/* ========================================================================= */}
      {/* MODAL: CHANGE PASSWORD                                                    */}
      {/* ========================================================================= */}
      {mounted && showPasswordModal && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
          onClick={() => setShowPasswordModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-white/10 border border-white/15">
                  <KeyRound className="w-4 h-4 text-[#7dd3fc]" />
                </div>
                <h3 className="text-base font-black text-white">Change Password</h3>
              </div>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-6 sm:p-7 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700">Current Password: <span className="text-rose-500">*</span></label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 font-mono text-xs focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700">New Password: <span className="text-rose-500">*</span></label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Min 6 characters"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 font-mono text-xs focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700">Confirm New Password: <span className="text-rose-500">*</span></label>
                <input
                  type="password"
                  required
                  placeholder="Confirm new password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 font-mono text-xs focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#082f49] hover:to-[#0c4a6e] text-white font-black uppercase tracking-wider shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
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
        </div>,
        document.body
      )}

      {/* First-Time Bank Details Confirmation Modal */}
      {showBankConfirmModal && !isBankConfigured && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] px-6 py-4 text-white">
              <h3 className="text-base font-black">Verify Your Bank Details</h3>
              <p className="text-xs text-sky-100 mt-0.5">
                Please double-check your details before saving for the first time.
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-semibold">Bank Name:</span>
                  <span className="text-slate-900 font-bold text-right">{bankForm.bankName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-semibold">Account Holder:</span>
                  <span className="text-slate-900 font-bold text-right">{bankForm.accountHolderName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-semibold">Account Number:</span>
                  <span className="text-slate-900 font-bold font-mono text-right">{bankForm.accountNumber}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-semibold">IFSC Code:</span>
                  <span className="text-slate-900 font-bold font-mono text-right">{bankForm.ifscCode.toUpperCase()}</span>
                </div>
                {bankForm.upiId.trim() && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 font-semibold">UPI ID:</span>
                    <span className="text-slate-900 font-bold text-right">{bankForm.upiId.trim()}</span>
                  </div>
                )}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-800 font-medium">
                Once saved, your bank details will be locked to protect your payouts. Any future changes will require Admin approval.
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isSavingBank}
                  onClick={() => setShowBankConfirmModal(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  disabled={isSavingBank}
                  onClick={async () => {
                    setShowBankConfirmModal(false);
                    await executeSaveBankDetails();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSavingBank ? 'Saving...' : 'Confirm & Save'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

    </MemberLayout>
  );
}
