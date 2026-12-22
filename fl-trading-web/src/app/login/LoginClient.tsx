'use client';

import React, { useState } from 'react';
import { 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  User, 
  Phone, 
  KeyRound, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  AlertCircle,
  RefreshCw 
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { normalizeThrownError } from '@/lib/errorUtils';

const LoginPage = () => {
  const { setCurrentPage, login, getLastAuthError, showToast, companyInfo } = useApp();

  const [associateId, setAssociateId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preventAutofill, setPreventAutofill] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanIdentifier = associateId.replace(/\s+/g, '');
    if (!cleanIdentifier) {
      showToast('Please enter your Associate ID, Admin Email, or registered mobile.', 'error');
      return;
    }
    if (!password) {
      showToast('Please enter your account password.', 'error');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const success = await login({
        associateId: cleanIdentifier,
        password: password,
      });
      if (!success) {
        setError(
          getLastAuthError() ||
            'Login failed: could not verify your Associate ID / Email and password.'
        );
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Authentication service error. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_#0c4a6e_0%,_#0c4a6e_40%,_#0c4a6e_85%)] py-8 sm:py-12 px-4 sm:px-6 relative overflow-hidden overscroll-none">
      {/* Flowy Ambient Teal Glow Orbs */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-[#38bdf8]/20 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute top-1/3 -right-32 w-[26rem] h-[26rem] rounded-full bg-[#0c4a6e]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 w-[28rem] h-[28rem] rounded-full bg-[#0c4a6e]/20 blur-3xl animate-pulse" />

      <div className="w-full max-w-xl mx-auto space-y-5 relative z-10">
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-[#38bdf8]/30 text-[#38bdf8] text-[10px] font-extrabold uppercase tracking-widest">
            {(companyInfo.name || '').toUpperCase()} • SKYFEE™
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Associate Portal <span className="text-[#38bdf8]">Login</span>
          </h1>
        </div>

        {/* Main Login Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-[#38bdf8]/40 shadow-[0_25px_70px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#38bdf8] via-[#0c4a6e] to-[#0c4a6e]" />
          <div className="p-7 sm:p-10 space-y-5">
        
        {/* Error Alert Banner with Retry */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-900 hover:bg-rose-100 transition-colors cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          
          {/* Section 1: Associate Identification */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center text-xs">1</span>
                Associate Identification
              </h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Associate ID / Registered Mobile / Email <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="associate_identifier"
                  value={associateId}
                  onChange={(e) => setAssociateId(e.target.value)}
                  onBlur={() => setAssociateId((prev) => prev.replace(/\s+/g, ''))}
                  onFocus={() => setPreventAutofill(false)}
                  onMouseDown={() => setPreventAutofill(false)}
                  readOnly={preventAutofill}
                  autoComplete="off"
                  placeholder="Enter ID / Mobile / Email"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl bg-white font-mono font-bold text-slate-800 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]"
                />
              </div>

            </div>
          </div>

          {/* Section 2: Password Authentication */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center text-xs">2</span>
                Password Authentication
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Account Password <span className="text-rose-500">*</span>
                  </label>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="associate_secret"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setPreventAutofill(false)}
                    onMouseDown={() => setPreventAutofill(false)}
                    readOnly={preventAutofill}
                    autoComplete="new-password"
                    placeholder="Enter Password"
                    required
                    className="w-full pl-10 pr-11 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl bg-white placeholder:text-slate-400 focus:outline-none focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3.5 pl-3 flex items-center justify-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer z-10 select-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0c4a6e] text-[#0c4a6e] focus:ring-[#0c4a6e] border-slate-300 cursor-pointer"
                  />
                  <span>Remember my Associate ID on this device</span>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-1 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white font-black text-sm uppercase tracking-wider hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] hover:text-white shadow-xl shadow-sky-950/40 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>


          </div>

        </form>

        {/* Bidirectional Navigation Footer Inside Card */}
        <div className="pt-4 border-t border-slate-200 text-center space-y-2">
          <p className="text-xs sm:text-sm text-slate-600">
            Don&apos;t have an Associate ID yet?
          </p>
          <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setCurrentPage('home')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-sky-50 hover:bg-sky-200 border border-sky-200 text-[#0c4a6e] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <span>Back to Website</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('register')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 max-w-full px-4 sm:px-5 py-2.5 rounded-full bg-[#0c4a6e] hover:bg-[#0284c7] border border-[#0c4a6e] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#38bdf8]" />
              <span>Register as Associate</span>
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

export default LoginPage;