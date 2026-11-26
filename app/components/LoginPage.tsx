'use client';

import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  Building,
  KeyRound,
  Sparkles,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export const LoginPage: React.FC = () => {
  const { login } = useAdmin();
  const [email, setEmail] = useState('admin@sshealthcare.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg('');
    setIsLoading(true);
    try {
      const success = await login(email, password);
      if (!success) {
        setErrorMsg('Invalid credentials. Check email and password or use demo button.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAutofill = async () => {
    if (isLoading) return;
    setEmail('admin@sshealthcare.in');
    setPassword('admin123');
    setErrorMsg('');
    setIsLoading(true);
    try {
      await login('admin@sshealthcare.in', 'admin123');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#021d1a] relative flex items-center justify-center p-4 overflow-hidden selection:bg-[#14b8a6] selection:text-white">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#0d9488]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#14b8a6]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0d9488] via-[#14b8a6] to-[#2dd4bf] text-white font-black text-2xl shadow-xl shadow-teal-950/80 border-2 border-white/20 mb-3.5">
            SS
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            SS HEALTHCARE
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              ADMIN
            </span>
          </h1>
          <p className="text-xs text-teal-300/80 mt-1 font-medium">
            Skyfee™ Enterprise Operations & 5×5 Network Management
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#032924]/90 backdrop-blur-xl border border-teal-500/30 rounded-3xl p-7 sm:p-8 shadow-2xl shadow-black/60">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#2dd4bf]" />
              Administrator Sign In
            </h2>
            <p className="text-xs text-teal-200/70 mt-1">
              Authorized founder desk & executive personnel only.
            </p>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2 animate-in fade-in-50">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="text-xs font-bold text-teal-200 block mb-1.5">
                Official Admin Email / Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-teal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@sshealthcare.in"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#021f1c] text-white border border-teal-500/40 rounded-xl focus:outline-hidden focus:border-[#2dd4bf] focus:ring-2 focus:ring-[#2dd4bf]/20 transition-all font-medium"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-teal-200">
                  Password
                </label>
                <span className="text-[11px] text-teal-400 hover:text-teal-300 cursor-pointer" title="Contact Founder Desk (Rajesh Verma) to reset master credentials">
                  Need Help?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-teal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-2.5 text-sm bg-[#021f1c] text-white border border-teal-500/40 rounded-xl focus:outline-hidden focus:border-[#2dd4bf] focus:ring-2 focus:ring-[#2dd4bf]/20 transition-all font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-teal-400 hover:text-teal-200 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-[#021f1c] border-teal-500/40 accent-[#0d9488] cursor-pointer"
                />
                <span className="text-xs text-teal-200/80 font-medium select-none">
                  Remember this device
                </span>
              </label>

              <span className="text-[11px] text-teal-300/70 font-mono">
                Port: 3000
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-extrabold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 transition-all shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Authenticating Session...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Admin Portal</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Autofill Card */}
          <div className="mt-6 pt-5 border-t border-teal-800/40">
            <div className="bg-[#021f1c] border border-teal-500/30 rounded-2xl p-3.5 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 fill-amber-300" />
                  Default Demo Credentials
                </span>
                <span className="text-[10px] text-teal-400/80 font-mono">Super Admin</span>
              </div>
              <div className="space-y-1 font-mono text-[11px] text-teal-200">
                <div>Email: <strong className="text-white">admin@sshealthcare.in</strong></div>
                <div>Pass: <strong className="text-white">admin123</strong></div>
              </div>
              <button
                type="button"
                onClick={handleQuickAutofill}
                className="mt-2.5 w-full bg-[#0d9488]/30 hover:bg-[#0d9488]/50 text-teal-200 font-bold py-1.5 px-3 rounded-lg border border-teal-500/40 text-[11px] transition-colors cursor-pointer text-center"
              >
                1-Click Autofill & Sign In &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* Security Trust Badges */}
        <div className="mt-6 flex items-center justify-center gap-6 text-[11px] text-teal-400/70 font-medium">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>256-Bit SSL Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Building className="w-4 h-4 text-teal-400" />
            <span>Founder Desk Access</span>
          </div>
        </div>
      </div>
    </div>
  );
};
