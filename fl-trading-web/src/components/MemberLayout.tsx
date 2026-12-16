'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, ShieldCheck, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface MemberLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  allowInactive?: boolean;
}

let globalClientHydrated = false;

export const MemberLayout: React.FC<MemberLayoutProps> = ({ children, title, subtitle }) => {
  const router = useRouter();
  const { user, isLoggedIn, accountStatus, authLoading } = useApp();
  const [isClient, setIsClient] = useState(globalClientHydrated);

  useEffect(() => {
    globalClientHydrated = true;
    setIsClient(true);
    if (!authLoading && !isLoggedIn) {
      router.replace('/login');
    }
  }, [authLoading, isLoggedIn, router]);

  // Prevent hydration mismatch or unauthenticated flash on initial load
  if ((!isClient && authLoading) || (!isClient && !isLoggedIn)) {
    return (
      <div className="min-h-[70vh] bg-[#f8fafc] flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#14b8a6] to-[#04433d] flex items-center justify-center shadow-xl animate-pulse border border-[#2dd4bf]/40 mb-3">
          <Sparkles className="w-7 h-7 text-[#5eead4] animate-spin" />
        </div>
        <p className="text-slate-600 text-xs font-bold tracking-wide">
          Verifying Associate Session...
        </p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null;
  }

  const isInactive = accountStatus !== 'ACTIVE';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isInactive ? 'bg-rose-50/40' : 'bg-[#f8fafc]'}`}>
      {/* Sticky Inactive Account Top Alert Banner */}
      {isInactive && (
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white px-4 sm:px-6 py-3 shadow-md border-b border-red-400 sticky top-0 z-40">
          <div className="w-full max-w-[1720px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 border border-white/25">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black uppercase tracking-wider block">
                  Account Inactive • ₹1,500 Starter Kit Required
                </span>
                <span className="text-[11px] font-semibold text-rose-100 block">
                  You are browsing in preview mode. Member functionalities (automated payouts, referral links, team tree, earnings) are locked until your activation kit purchase.
                </span>
              </div>
            </div>
            <button
              onClick={() => router.push('/activation')}
              className="px-4 py-1.5 rounded-full bg-white hover:bg-rose-50 text-red-700 font-black text-xs uppercase tracking-wider shadow transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0"
            >
              <span>Activate Starter Kit (₹1,500)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
      {/* Optional Member Page Header Bar */}
      {title && (
        <header className={`bg-white border-b px-4 sm:px-6 lg:px-8 py-5 shadow-2xs ${isInactive ? 'border-rose-200' : 'border-slate-200'}`}>
          <div className="w-full max-w-[1720px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Header Right Status Pill */}
            <div className="flex items-center gap-2.5">
              <div
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                  isInactive
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-teal-50 border-teal-200 text-[#04433d]'
                }`}
              >
                <ShieldCheck className={`w-4 h-4 ${isInactive ? 'text-rose-600' : 'text-[#0d9488]'}`} />
                <span>Associate ID: <strong className="font-mono text-slate-900">{user?.id || '—'}</strong></span>
              </div>
              <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl border ${
                accountStatus === 'ACTIVE'
                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                  : accountStatus === 'PENDING'
                  ? 'text-amber-700 bg-amber-50 border-amber-200'
                  : 'text-red-700 bg-red-50 border-red-200'
              }`}>
                {accountStatus === 'ACTIVE' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                <span>
                  {accountStatus === 'ACTIVE'
                    ? 'Active Associate'
                    : accountStatus === 'PENDING'
                    ? 'Pending Verification'
                    : 'Inactive Associate'}
                </span>
              </span>
            </div>
          </div>
        </header>
      )}

      {/* Main Page Content - Clean, Full-Width Responsive Container */}
      <main className="flex-1 w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {children}
      </main>
    </div>
  );
};
