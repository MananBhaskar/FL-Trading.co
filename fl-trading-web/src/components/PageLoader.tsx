'use client';

import React from 'react';

interface PageLoaderProps {
  label?: string;
}

/**
 * Lightweight skeleton and spinner fallback displayed while a lazy-loaded page chunk initializes.
 */
export function PageLoader({ label = 'Loading page...' }: PageLoaderProps) {
  return (
    <div
      className="min-h-[60vh] w-full flex flex-col items-center justify-center px-4 py-16 bg-[#f8fafc]"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 flex flex-col items-center text-center gap-4">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[3px] border-teal-100" />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#0d9488] animate-spin" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#04433d] animate-pulse" />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-800 tracking-tight">{label}</p>
          <p className="text-xs text-slate-400">SS Healthcare • Skyfee™</p>
        </div>

        <div className="w-full space-y-2.5 pt-2">
          <div className="h-2.5 w-3/4 mx-auto rounded-full bg-slate-100 animate-pulse" />
          <div className="h-2.5 w-1/2 mx-auto rounded-full bg-slate-100 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
