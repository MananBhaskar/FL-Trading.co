'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  User, 
  Phone, 
  Mail, 
  CreditCard, 
  ArrowRight,
  Lock,
  X,
  FileText,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  HelpCircle,
  Check
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authService } from '@/services/auth';
import { COMPANY_INFO } from '@/data/planData';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

const RegisterPage = () => {
  const { registerAssociate, getLastAuthError, setCurrentPage, showToast, companyInfo } = useApp();

  const [formData, setFormData] = useState({
    sponsorId: "", // Required sponsor code
    sponsorName: "",
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "Female",
    city: "",
    state: "Delhi NCR",
    pan: "", // Required for initial registration
    termsAccepted: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [sponsorVerifying, setSponsorVerifying] = useState(false);
  const [sponsorVerified, setSponsorVerified] = useState(false);
  const [sponsorRank, setSponsorRank] = useState('');
  const [sponsorError, setSponsorError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Auto-fill sponsor code from URL query params (e.g. ?ref=FLT-10001 or ?sponsor=FLT-10001)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref') || params.get('sponsor');
      if (ref) {
        setFormData(prev => ({ ...prev, sponsorId: ref.trim().toUpperCase() }));
      }
    }
  }, []);

  // Real-time debounced sponsor verification (Required)
  useEffect(() => {
    const rawCode = formData.sponsorId.trim();
    if (!rawCode) {
      setSponsorVerified(false);
      setSponsorRank('');
      setSponsorError(null);
      setFormData(prev => ({ 
        ...prev, 
        sponsorName: '' 
      }));
      return;
    }

    const timer = setTimeout(async () => {
      setSponsorVerifying(true);
      setSponsorError(null);
      try {
        const cleanCode = rawCode.replace(/\s+/g, '').toUpperCase();
        const res = await authService.verifySponsor(cleanCode);
        if (res.success && res.valid) {
          setSponsorVerified(true);
          setSponsorRank(res.sponsorRank || 'Active Leader');
          setSponsorError(null);
          setErrors(prev => ({ ...prev, sponsorId: '' }));
          if (res.sponsorName) {
            setFormData(prev => ({ ...prev, sponsorName: res.sponsorName! }));
          }
        } else {
          setSponsorVerified(false);
          const errMsg = extractErrorMessage(res, `Sponsor ID not found. Need a sponsor? Call ${companyInfo.supportPhone || COMPANY_INFO.supportPhone}`);
          setSponsorError(errMsg);
          setErrors(prev => ({ ...prev, sponsorId: errMsg }));
        }
      } catch (err: any) {
        setSponsorVerified(false);
        const errMsg = normalizeThrownError(err, 'Error verifying sponsor code.');
        setSponsorError(errMsg);
        setErrors(prev => ({ ...prev, sponsorId: errMsg }));
      } finally {
        setSponsorVerifying(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [formData.sponsorId, companyInfo.supportPhone]);

  // Validation logic per field
  const validateField = (name: string, value: any): string => {
    switch (name) {
      case 'sponsorId':
        if (!value || !value.trim()) return `Sponsor ID is required. Don't have one? Call ${companyInfo.supportPhone || COMPANY_INFO.supportPhone}.`;
        return '';

      case 'fullName':
        if (!value || !value.trim()) return 'Full legal name is required.';
        if (value.trim().length < 2) return 'Full name must be at least 2 characters.';
        if (!/^[a-zA-Z\s.'-]+$/.test(value.trim())) {
          return 'Name should only contain letters and spaces.';
        }
        return '';

      case 'phone':
        if (!value || !value.trim()) return 'Mobile phone number is required.';
        const cleanPhone = value.replace(/[^0-9]/g, '');
        const phoneDigits = cleanPhone.length > 10 && cleanPhone.startsWith('91') 
          ? cleanPhone.slice(-10) 
          : cleanPhone;
        if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
          return 'Enter a valid 10-digit Indian mobile number (e.g. 6284834343).';
        }
        return '';

      case 'email': {
        const cleanEmail = typeof value === 'string' ? value.replace(/\s+/g, '') : '';
        if (!cleanEmail) return 'Email address is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return 'Please enter a valid email address (e.g. associate@example.com).';
        }
        return '';
      }

      case 'password':
        if (!value) return 'Password is required.';
        if (value.length < 6) return 'Password must be at least 6 characters.';
        return '';

      case 'confirmPassword':
        if (!value) return 'Please re-enter your password to confirm.';
        if (value !== formData.password) return 'Passwords do not match.';
        return '';

      case 'pan': {
        const cleanPan = typeof value === 'string' ? value.replace(/\s+/g, '').toUpperCase() : '';
        if (!cleanPan) return 'PAN Card number is required for income tax & TDS compliance.';
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
          return 'Please enter a valid 10-character alphanumeric PAN number (e.g. ABCDE1234F).';
        }
        return '';
      }

      case 'termsAccepted':
        if (!value) return 'You must accept the terms and conditions to register.';
        return '';

      default:
        return '';
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const rawValue = formData[field as keyof typeof formData];
    let normalizedValue = rawValue;

    if (typeof rawValue === 'string') {
      if (field === 'sponsorId') {
        normalizedValue = rawValue.replace(/\s+/g, '').toUpperCase();
      } else if (field === 'email') {
        normalizedValue = rawValue.replace(/\s+/g, '');
      } else if (field === 'pan') {
        normalizedValue = rawValue.replace(/\s+/g, '').toUpperCase();
      } else if (field === 'fullName' || field === 'city' || field === 'state') {
        normalizedValue = rawValue.trim().replace(/\s+/g, ' ');
      }
      if (normalizedValue !== rawValue) {
        setFormData(prev => ({ ...prev, [field]: normalizedValue }));
      }
    }

    if (field === 'sponsorId' && sponsorVerified) {
      setErrors(prev => ({ ...prev, sponsorId: '' }));
      return;
    }
    const errorMsg = validateField(field, normalizedValue);
    setErrors(prev => ({ ...prev, [field]: errorMsg }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

    setFormData(prev => ({ ...prev, [name]: finalValue }));

    if (name === 'sponsorId') {
      setSponsorError(null);
      setErrors(prev => ({ ...prev, sponsorId: '' }));
    }

    // Real-time validation if already touched
    if (touched[name] && name !== 'sponsorId') {
      const errorMsg = validateField(name, finalValue);
      setErrors(prev => ({ ...prev, [name]: errorMsg }));
    }

    // Re-check confirmPassword if password changes
    if (name === 'password' && touched.confirmPassword) {
      if (formData.confirmPassword && finalValue !== formData.confirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
      } else if (formData.confirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: '' }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Mark all required fields as touched
    const allTouched: Record<string, boolean> = {
      sponsorId: true,
      fullName: true,
      phone: true,
      email: true,
      password: true,
      confirmPassword: true,
      pan: true,
      termsAccepted: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const newErrors: Record<string, string> = {};
    (['sponsorId', 'fullName', 'phone', 'email', 'password', 'confirmPassword', 'pan', 'termsAccepted'] as const).forEach(key => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    // Check sponsor validation
    if (!formData.sponsorId.trim()) {
      newErrors.sponsorId = `Sponsor ID is required. Don't have one? Contact our helpline at ${companyInfo.supportPhone || COMPANY_INFO.supportPhone}.`;
    } else if (!sponsorVerified || sponsorError) {
      newErrors.sponsorId = sponsorError || 'Please provide a valid, active sponsor Associate ID.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstErrorMessage = Object.values(newErrors)[0];
      showToast(firstErrorMessage, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
      const phoneDigits = cleanPhone.length > 10 && cleanPhone.startsWith('91') 
        ? cleanPhone.slice(-10) 
        : cleanPhone;

      const payload = {
        fullName: formData.fullName.trim().replace(/\s+/g, ' '),
        phone: phoneDigits,
        email: formData.email.replace(/\s+/g, '').toLowerCase(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        sponsorId: formData.sponsorId.replace(/\s+/g, '').toUpperCase() || 'FLT-10001',
        sponsorName: formData.sponsorName,
        gender: formData.gender,
        city: formData.city.trim().replace(/\s+/g, ' ') || 'Delhi',
        state: formData.state.trim().replace(/\s+/g, ' ') || 'Delhi NCR',
        pan: formData.pan.replace(/\s+/g, '').toUpperCase() || 'PENDING-KYC',
        aadhaar: 'PENDING-KYC',
        kitOption: 'free' as const,
      };

      const newId = await registerAssociate(payload);
      if (!newId) {
        setFormError(
          getLastAuthError() ||
            'Registration could not be completed. Please review your details and try again.'
        );
      }
    } catch (err: any) {
      setFormError(normalizeThrownError(err, 'Registration service unavailable.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_#0c4a6e_0%,_#0c4a6e_40%,_#0c4a6e_85%)] py-3 sm:py-4 lg:py-2.5 2xl:py-6 px-4 sm:px-6 lg:px-8 relative overflow-hidden overscroll-none">
      {/* Flowy Ambient Teal Glow Orbs */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-[#38bdf8]/20 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute top-1/3 -right-32 w-[26rem] h-[26rem] rounded-full bg-[#0c4a6e]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 w-[28rem] h-[28rem] rounded-full bg-[#0c4a6e]/20 blur-3xl animate-pulse" />

      <div className="w-full max-w-[1440px] lg:max-w-[1040px] xl:max-w-[1140px] 2xl:max-w-[1560px] mx-auto space-y-2.5 lg:space-y-2 2xl:space-y-4 relative z-10">
      {/* Registration Header */}
      <div className="text-center space-y-1.5 lg:space-y-1 2xl:space-y-2 pb-1.5 2xl:pb-2 -mt-4 lg:-mt-6 2xl:-mt-8">
        <span className="inline-block px-3 py-0.5 2xl:py-1 rounded-full bg-white/10 border border-[#38bdf8]/30 text-[#38bdf8] text-[10px] 2xl:text-xs font-extrabold uppercase tracking-widest">
          {companyInfo.name} • Skyfee™
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-3xl 2xl:text-4xl font-black text-white tracking-tight">
          Associate Portal <span className="text-[#38bdf8]">Registration</span>
        </h1>
      </div>

      {/* Main Registration Card */}
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl lg:rounded-2xl 2xl:rounded-3xl border border-[#38bdf8]/40 shadow-[0_25px_70px_rgba(0,0,0,0.5)] overflow-hidden">
        <div className="h-1.5 lg:h-1 2xl:h-1.5 w-full bg-gradient-to-r from-[#38bdf8] via-[#0c4a6e] to-[#0c4a6e]" />
        <div className="p-4 sm:p-5 lg:p-5 2xl:p-10 space-y-3 lg:space-y-2.5 2xl:space-y-6">
        
        {/* Error Alert Banner */}
        {formError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
            <button
              type="button"
              onClick={() => setFormError(null)}
              className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-900 hover:bg-rose-100 transition-colors cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 lg:space-y-2.5 2xl:space-y-6" noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 2xl:gap-x-10 gap-y-4 lg:gap-y-4 2xl:gap-y-6 items-start">
          
          {/* Section 1: Sponsor Referral Details (Required) */}
          <div className="space-y-3 lg:space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
              <h3 className="text-xs sm:text-sm lg:text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center text-[11px]">1</span>
                Sponsor Details <span className="text-rose-500 font-bold">*</span>
              </h3>

              {!formData.sponsorId.trim() ? (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 flex items-center gap-1.5 self-start sm:self-auto">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  Sponsor ID Required
                </span>
              ) : sponsorVerifying ? (
                <span className="text-xs font-bold text-amber-600 flex items-center gap-1.5 animate-pulse self-start sm:self-auto">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Verifying Sponsor...
                </span>
              ) : sponsorVerified ? (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1 self-start sm:self-auto">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Sponsor Verified ({sponsorRank})
                </span>
              ) : (
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 flex items-center gap-1 self-start sm:self-auto">
                  <AlertCircle className="w-3.5 h-3.5" /> Sponsor Not Found
                </span>
              )}
            </div>

            <div className="p-3 lg:p-2.5 2xl:p-4 rounded-2xl lg:rounded-xl 2xl:rounded-2xl bg-amber-50/70 border border-amber-200/90 text-xs lg:text-[11px] 2xl:text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong>Don&apos;t have a Sponsor ID?</strong> Call our helpline at{' '}
                  <a href={`tel:${(companyInfo.supportPhone || COMPANY_INFO.supportPhone).replace(/\s+/g, '')}`} className="font-bold text-[#0c4a6e] underline hover:text-white">
                    {companyInfo.supportPhone || COMPANY_INFO.supportPhone}
                  </a>
                  {companyInfo.supportPhone2?.trim() && (
                    <>
                      {' '}or{' '}
                      <a href={`tel:${companyInfo.supportPhone2.replace(/\s+/g, '')}`} className="font-bold text-[#0c4a6e] underline hover:text-white">
                        {companyInfo.supportPhone2}
                      </a>
                    </>
                  )}
                  {' '}and our team will assist you with onboarding.
                </p>
              </div>
              <a
                href={`tel:${(companyInfo.supportPhone || COMPANY_INFO.supportPhone).replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 lg:py-1 rounded-xl bg-[#0c4a6e] text-white font-bold text-[11px] hover:bg-[#0c4a6e] transition-colors shrink-0 self-start sm:self-auto shadow-sm"
              >
                <Phone className="w-3 h-3" />
                Call {companyInfo.supportPhone || COMPANY_INFO.supportPhone}
              </a>
            </div>

            <div className="bg-slate-50 p-3.5 lg:p-3 2xl:p-5 rounded-2xl lg:rounded-xl 2xl:rounded-2xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:gap-3 2xl:gap-5">
                {/* Sponsor Associate ID */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Sponsor Associate ID <span className="text-rose-500 font-bold">*</span>
                    </label>
                    {formData.sponsorId && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, sponsorId: '', sponsorName: '' }));
                          setSponsorVerified(false);
                          setSponsorError(null);
                        }}
                        className="text-[11px] text-slate-500 hover:text-rose-600 font-semibold cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      name="sponsorId"
                      value={formData.sponsorId}
                      onChange={handleChange}
                      onBlur={() => handleBlur('sponsorId')}
                      placeholder="e.g. FLT-10001 (Required)"
                      required
                      className={`w-full px-3 py-2 lg:py-1.5 text-xs border rounded-xl bg-white font-mono font-bold transition-colors ${
                        !formData.sponsorId.trim()
                          ? (touched.sponsorId ? 'border-rose-400 text-slate-900 ring-1 ring-rose-300/40' : 'border-slate-300 text-slate-800')
                          : sponsorVerifying
                          ? 'border-amber-400 text-slate-900 ring-1 ring-amber-300/40'
                          : sponsorVerified
                          ? 'border-emerald-400 text-slate-900 ring-1 ring-emerald-300/40'
                          : 'border-rose-400 text-rose-800 ring-1 ring-rose-300/40'
                      } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                    />
                    {sponsorVerifying && (
                      <RefreshCw className="w-4 h-4 text-amber-500 animate-spin absolute right-3.5 top-3" />
                    )}
                  </div>
                  {sponsorVerifying ? (
                    <p className="text-[11px] text-amber-600 mt-1.5 font-medium flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 text-amber-500 animate-spin shrink-0" /> Verifying sponsor ID...
                    </p>
                  ) : sponsorVerified && formData.sponsorId.trim() ? (
                    <p className="text-[11px] text-emerald-700 mt-1.5 font-medium flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-600 shrink-0" /> Valid Sponsor ID ({sponsorRank})
                    </p>
                  ) : (sponsorError || (touched.sponsorId && errors.sponsorId)) ? (
                    <p className="text-[11px] text-rose-600 mt-1.5 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" /> {sponsorError || errors.sponsorId}
                    </p>
                  ) : null}
                </div>

                {/* Sponsor Name Box (Beside the ID in same size) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Sponsor Name <span className="text-slate-400 font-normal">(Auto-verified)</span>
                    </label>
                  </div>
                  <div
                    className={`w-full px-3 py-2 lg:py-1.5 text-xs border rounded-xl flex items-center justify-between gap-2 min-h-[36px] lg:min-h-[32px] transition-colors ${
                      !formData.sponsorId.trim()
                        ? 'bg-slate-100/90 border-slate-200 text-slate-400'
                        : sponsorVerifying
                        ? 'bg-amber-50/70 border-amber-300 text-amber-900 animate-pulse'
                        : sponsorVerified
                        ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 font-bold'
                        : 'bg-rose-50/80 border-rose-300 text-rose-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {sponsorVerifying
                          ? 'Verifying Sponsor Name...'
                          : !formData.sponsorId.trim()
                          ? 'Enter a valid Sponsor ID'
                          : sponsorVerified && formData.sponsorName
                          ? formData.sponsorName
                          : 'Sponsor Not Found'}
                      </span>
                    </div>
                    {sponsorVerified && formData.sponsorId.trim() && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0 border border-emerald-200">
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 truncate">
                    {!formData.sponsorId.trim()
                      ? ''
                      : sponsorVerifying
                      ? 'Looking up associate details...'
                      : sponsorVerified
                      ? `Registered Upline: ${formData.sponsorName || 'Verified Sponsor'}`
                      : 'Please check the sponsor ID entered above'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Associate Personal Profile */}
          <div className="space-y-3 lg:space-y-2">
            <div className="pb-1.5 border-b border-slate-100">
              <h3 className="text-xs sm:text-sm lg:text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center text-[11px]">2</span>
                Fresher Personal Details
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-2.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Legal Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-slate-400 absolute left-3 top-2.5 lg:top-2" />
                  <input
                    type="text"
                    name="fullName"
                    placeholder="e.g. Ananya Sen"
                    value={formData.fullName}
                    onChange={handleChange}
                    onBlur={() => handleBlur('fullName')}
                    className={`w-full pl-9 pr-3 py-2 lg:py-1.5 text-xs border rounded-xl transition-colors ${
                      touched.fullName && errors.fullName
                        ? 'border-rose-400 bg-rose-50/30 ring-1 ring-rose-300'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                  />
                </div>
                {touched.fullName && errors.fullName && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.fullName}
                  </p>
                )}
              </div>

              {/* Mobile Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-slate-400 absolute left-3 top-2.5 lg:top-2" />
                  <input
                    type="tel"
                    name="phone"
                    maxLength={13}
                    placeholder="e.g. 6284834343"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={() => handleBlur('phone')}
                    className={`w-full pl-9 pr-3 py-2 lg:py-1.5 text-xs border rounded-xl font-mono transition-colors ${
                      touched.phone && errors.phone
                        ? 'border-rose-400 bg-rose-50/30 ring-1 ring-rose-300'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                  />
                </div>
                {touched.phone && errors.phone && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.phone}
                  </p>
                )}
              </div>

              {/* Email Address (Now Required) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-slate-400 absolute left-3 top-2.5 lg:top-2" />
                  <input
                    type="email"
                    name="email"
                    placeholder="associate@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur('email')}
                    className={`w-full pl-9 pr-3 py-2 lg:py-1.5 text-xs border rounded-xl transition-colors ${
                      touched.email && errors.email
                        ? 'border-rose-400 bg-rose-50/30 ring-1 ring-rose-300'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                  />
                </div>
                {touched.email && errors.email && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.email}
                  </p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-3 py-2 lg:py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* City */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City / Town</label>
                <input
                  type="text"
                  name="city"
                  placeholder="e.g. Pune, Jaipur, Lucknow"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-3 py-2 lg:py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]"
                />
              </div>

              {/* State */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State / Province</label>
                <input
                  type="text"
                  name="state"
                  placeholder="e.g. Maharashtra, Rajasthan, UP"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-3 py-2 lg:py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 border-t border-slate-200/80" />

          {/* Section 3: Account Security (Password & Confirm Password) */}
          <div className="space-y-3 lg:space-y-2">
            <div className="pb-1.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm lg:text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center text-[11px] shrink-0">3</span>
                Account Security (Create Password)
              </h3>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-2.5">
              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enter Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-slate-400 absolute left-3 top-2.5 lg:top-2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Min. 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={() => handleBlur('password')}
                    className={`w-full pl-9 pr-10 py-2 lg:py-1.5 text-xs border rounded-xl transition-colors ${
                      touched.password && errors.password
                        ? 'border-rose-400 bg-rose-50/30 ring-1 ring-rose-300'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3.5 pl-3 flex items-center justify-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer z-10 select-none"
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
                {touched.password && errors.password ? (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.password}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1">Must be at least 6 characters long</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-slate-400 absolute left-3 top-2.5 lg:top-2 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onBlur={() => handleBlur('confirmPassword')}
                    className={`w-full pl-9 pr-10 py-2 lg:py-1.5 text-xs border rounded-xl transition-colors ${
                      touched.confirmPassword && errors.confirmPassword
                        ? 'border-rose-400 bg-rose-50/30 ring-1 ring-rose-300'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3.5 pl-3 flex items-center justify-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer z-10 select-none"
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
                {touched.confirmPassword && errors.confirmPassword ? (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.confirmPassword}
                  </p>
                ) : formData.confirmPassword && formData.password === formData.confirmPassword ? (
                  <p className="text-[11px] text-emerald-600 mt-1 font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Passwords match perfectly
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          {/* Section 4: PAN Card Verification (Required for TDS Compliance) */}
          <div className="space-y-3 lg:space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
              <h3 className="text-xs sm:text-sm lg:text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center text-[11px]">4</span>
                PAN Card Details <span className="text-rose-500">*</span>
              </h3>

            </div>

            <div className="p-3 lg:p-2.5 2xl:p-4 rounded-2xl lg:rounded-xl 2xl:rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5 2xl:space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-start gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <CreditCard className="w-4 h-4 text-[#0c4a6e]" />
                  <label className="text-xs font-bold text-slate-800">
                    PAN Card Number <span className="text-rose-500">*</span>
                  </label>
                </div>

                <input
                  type="text"
                  name="pan"
                  maxLength={10}
                  placeholder="e.g. ABCDE1234F"
                  value={formData.pan}
                  onChange={handleChange}
                  onBlur={() => handleBlur('pan')}
                  className={`w-full sm:flex-1 px-3 py-1.5 text-xs border rounded-xl uppercase font-mono font-bold bg-white text-slate-800 tracking-wider transition-colors ${
                    touched.pan && errors.pan
                      ? 'border-rose-400 ring-1 ring-rose-300'
                      : 'border-slate-300 focus:border-[#0c4a6e]'
                  } focus:outline-none focus:ring-2 focus:ring-[#0c4a6e]`}
                />
              </div>

              {touched.pan && errors.pan ? (
                <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" /> {errors.pan}
                </p>
              ) : (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  10-character alphanumeric PAN issued by Income Tax Dept.
                </p>
              )}
            </div>
          </div>

          </div>

          {/* Section 5: Terms & Submit */}
          <div className="pt-0.5 space-y-2.5 lg:space-y-2">
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                id="termsAccepted"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleChange}
                className="mt-0.5 w-4 h-4 accent-[#0c4a6e] text-[#0c4a6e] border-slate-300 rounded focus:ring-[#0c4a6e] cursor-pointer"
              />
              <label htmlFor="termsAccepted" className="text-[11px] sm:text-xs lg:text-[11px] text-slate-600 leading-snug cursor-pointer select-none">
                I accept the <strong className="text-slate-800">{companyInfo.name} Direct Associate Terms & Conditions</strong>, <strong className="text-slate-800">Code of Ethics</strong>, and <strong className="text-slate-800">Privacy Policy</strong>. I understand that registration is 100% free with zero joining fee.
              </label>
            </div>
            {touched.termsAccepted && errors.termsAccepted && (
              <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" /> {errors.termsAccepted}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || sponsorVerifying || !formData.sponsorId.trim() || !sponsorVerified}
              className={`w-full sm:w-1/2 mx-auto py-2.5 lg:py-2 2xl:py-3.5 px-8 rounded-full font-black text-xs sm:text-sm lg:text-xs 2xl:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                submitting || sponsorVerifying || !formData.sponsorId.trim() || !sponsorVerified
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] hover:text-white shadow-xl shadow-sky-950/40 cursor-pointer active:scale-[0.99]'
              }`}
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Creating Free Associate Account...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Complete Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </form>

        {/* Bidirectional Navigation Footer Inside Card */}
        <div className="pt-2.5 lg:pt-2 2xl:pt-4 border-t border-slate-200 text-center space-y-1.5 2xl:space-y-2.5">
          <p className="text-xs 2xl:text-sm text-slate-600">
            Already registered as an {companyInfo.name} Associate?
          </p>
          <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-2 2xl:gap-3">
            <button
              type="button"
              onClick={() => setCurrentPage('home')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 2xl:px-5 py-2 lg:py-1.5 2xl:py-2.5 rounded-full bg-sky-50 hover:bg-sky-200 border border-sky-200 text-[#0c4a6e] text-[11px] 2xl:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <span>Back to Website</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('login')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 max-w-full px-5 2xl:px-6 py-2 lg:py-1.5 2xl:py-2.5 rounded-full bg-[#0c4a6e] hover:bg-[#0284c7] border border-[#0c4a6e] text-white text-[11px] 2xl:text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <Lock className="w-4 h-4 text-[#38bdf8]" />
              <span>Login to Associate Portal</span>
              <ArrowRight className="w-4 h-4 text-sky-200" />
            </button>
          </div>
        </div>

        </div>
      </div>

      </div>
    </div>
  );
};

export default RegisterPage;