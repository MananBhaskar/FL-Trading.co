'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from './AppLink';
import { useApp } from '@/context/AppContext';

export interface LegalPageShellProps {
  activePage: 'terms' | 'privacy' | 'refund';
  badgeIcon: React.ReactNode;
  badgeText: string;
  title: string;
  subtitle: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
  ctaHref: string;
  children: React.ReactNode;
}

const LEGAL_NAV_ITEMS: Array<{ key: 'terms' | 'privacy' | 'refund'; label: string; href: string }> = [
  { key: 'terms', label: 'Terms & Conditions', href: '/terms' },
  { key: 'privacy', label: 'Privacy Policy', href: '/privacy' },
  { key: 'refund', label: 'Refund Policy', href: '/refund' },
];

/**
 * Shared full-page layout for Legal & Policy routes (Terms, Privacy, Refund Policy).
 */
export function LegalPageShell({
  activePage,
  badgeIcon,
  badgeText,
  title,
  subtitle,
  ctaTitle,
  ctaDescription,
  ctaButtonLabel,
  ctaHref,
  children,
}: LegalPageShellProps) {
  const router = useRouter();
  const { isLoggedIn } = useApp();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isUserLoggedIn = mounted && isLoggedIn;
  const containerClass = `w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 ${
    isUserLoggedIn ? '' : 'xl:px-12 2xl:px-16'
  }`;

  return (
    <div className="w-full min-h-full bg-white flex flex-col">
      {/* Full-Width Hero Header */}
      <section className="w-full bg-gradient-to-b from-[#011a18] via-[#03342e] to-[#011614] text-white border-b border-[#14b8a6]/30 py-10 sm:py-14">
        <div className={`${containerClass} space-y-5`}>
          <div>
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/15 border border-teal-400/30 text-[#2dd4bf] text-xs font-bold uppercase tracking-wider">
            {badgeIcon}
            <span>{badgeText}</span>
          </div>

          <div className="space-y-2 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              {title}
            </h1>
            <p className="text-teal-100/85 text-sm sm:text-base leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Legal Page Switcher */}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            {LEGAL_NAV_ITEMS.map((item) => {
              const isActive = item.key === activePage;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  prefetch={false}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#2dd4bf] text-[#011a18] shadow-sm'
                      : 'bg-white/5 hover:bg-white/15 text-teal-100 border border-white/15'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-Page Document Sections */}
      <div className={`${containerClass} py-10 sm:py-14 space-y-10 text-slate-700 leading-relaxed text-sm sm:text-base`}>
        <div className="divide-y divide-slate-200">{children}</div>

        {/* Bottom Support / Navigation Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-900 text-base">{ctaTitle}</h4>
            <p className="text-xs sm:text-sm text-slate-500">{ctaDescription}</p>
          </div>
          <Link
            href={ctaHref}
            prefetch={false}
            className="px-6 py-3 rounded-full bg-[#04433d] hover:bg-[#065b53] text-[#2dd4bf] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shrink-0"
          >
            {ctaButtonLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
