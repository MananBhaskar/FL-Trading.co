'use client';

import React, { useEffect, useState } from 'react';
import Link from './AppLink';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const Footer = () => {
  const { isLoggedIn, user, accountStatus, companyInfo } = useApp();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isUserLoggedIn = mounted && isLoggedIn;
  const isAlertTheme = isUserLoggedIn && accountStatus !== 'ACTIVE';

  const exploreLinks = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Products & Shop', href: '/shop' },
    { label: '5×5 Business Plan', href: '/plan' },
    { label: 'Ranks & Rewards', href: '/rewards' },
  ];

  const portalLinks = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'My Team', href: '/my-team' },
    { label: 'My Earnings', href: '/my-earnings' },
    { label: 'Wallet', href: '/wallet' },
    { label: 'Orders & Invoices', href: '/orders' },
    { label: 'Profile & KYC', href: '/profile' },
  ];

  const getStartedLinks = [
    { label: 'Associate Login', href: '/login' },
    { label: 'Join Free (₹0)', href: '/register' },
    { label: 'Lifetime Tours', href: '/tours' },
    { label: 'Contact Support', href: '/contact' },
  ];

  const legalLinks = [
    { label: 'Terms', href: '/terms' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Refund Policy', href: '/refund' },
  ];

  return (
    <footer
      className={`text-slate-400 border-t pt-7 pb-6 sm:pt-9 sm:pb-7 mt-auto transition-colors duration-300 ${isAlertTheme
        ? 'bg-[#2a070b] border-rose-500/25'
        : 'bg-[#082f49] border-[#38bdf8]/25'
        }`}
    >
      <div
        className={`w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 ${isUserLoggedIn ? '' : 'xl:px-12 2xl:px-16'
          } space-y-5 sm:space-y-7`}
      >
        {/* Main Clean 4-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 pb-6 sm:pb-7 border-b border-white/10">
          {/* Brand Summary */}
          <div className="lg:col-span-5 space-y-2.5">
            <Link
              href={isUserLoggedIn ? '/dashboard' : '/'}
              prefetch={false}
              className="inline-flex items-center gap-2.5 cursor-pointer select-none"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#38bdf8] to-[#0c4a6e] p-0.5 flex items-center justify-center shrink-0">
                <div className="w-full h-full bg-white rounded-[14px] overflow-hidden flex items-center justify-center">
                  <img
                    src="/flt-logo.jpg"
                    alt={companyInfo.name || 'Future Live Trading'}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight text-white uppercase">{companyInfo.name}</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0c4a6e]/15 text-[#7dd3fc]">
                  Skyfee™
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Direct-selling sanitary hygiene platform under the Skyfee™ brand — built for transparent 5×5 matrix growth and weekly settlements.
            </p>
            {companyInfo.gstNumber?.trim() && (
              <p className="text-[11px] font-mono text-slate-300/90">
                GSTIN: <span className="font-bold text-white">{companyInfo.gstNumber.trim()}</span>
              </p>
            )}
          </div>

          {isUserLoggedIn ? (
            /* Logged-In User Portal Links Only */
            <div className="lg:col-span-4 lg:justify-self-center space-y-2.5">
              <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">User Portal</h4>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs max-w-xs">
                {portalLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6 lg:col-span-4 lg:gap-8">
              {/* Public Explore Links */}
              <div className="space-y-2.5">
                <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">Explore</h4>
                <ul className="space-y-2 text-xs">
                  {exploreLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        className="hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Public Get Started Links */}
              <div className="space-y-2.5">
                <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">Get Started</h4>
                <ul className="space-y-2 text-xs">
                  {getStartedLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        className="hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Support & Schedule */}
          <div className="lg:col-span-3 lg:justify-self-end space-y-2.5">
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">Support</h4>
            <div className="space-y-2 text-xs">
              {(companyInfo.supportPhone?.trim() || companyInfo.supportPhone2?.trim()) && (
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <Phone className="w-3.5 h-3.5 text-[#38bdf8]/80 shrink-0" />
                  <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                    {companyInfo.supportPhone?.trim() && (
                      <a
                        href={`tel:${companyInfo.supportPhone.replace(/\s+/g, '')}`}
                        className="hover:text-white transition-colors whitespace-nowrap"
                      >
                        {companyInfo.supportPhone.trim()}
                      </a>
                    )}
                    {companyInfo.supportPhone?.trim() && companyInfo.supportPhone2?.trim() && (
                      <span className="text-slate-500">/</span>
                    )}
                    {companyInfo.supportPhone2?.trim() && (
                      <a
                        href={`tel:${companyInfo.supportPhone2.replace(/\s+/g, '')}`}
                        className="hover:text-white transition-colors whitespace-nowrap"
                      >
                        {companyInfo.supportPhone2.trim()}
                      </a>
                    )}
                  </div>
                </div>
              )}
              <a
                href={`mailto:${companyInfo.supportEmail}`}
                className="flex items-center gap-2 hover:text-white transition-colors w-fit"
              >
                <Mail className="w-3.5 h-3.5 text-[#38bdf8]/80 shrink-0" />
                <span>{companyInfo.supportEmail}</span>
              </a>
              <div className="flex items-start gap-2 text-slate-400 max-w-xs">
                <MapPin className="w-3.5 h-3.5 text-[#38bdf8]/80 shrink-0 mt-0.5" />
                <span className="leading-snug">{companyInfo.address}</span>
              </div>
              <p className="text-[11px] text-slate-500 pt-0.5">
                Weekly closing every Sunday midnight IST •{' '}
                <Link href="/contact" prefetch={false} className="text-[#7dd3fc]/90 hover:text-white transition-colors">
                  Help Desk
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-center sm:text-left">
            <span>© {new Date().getFullYear()} {companyInfo.name}. All rights reserved.</span>
            {isUserLoggedIn && user?.id && (
              <span className="text-slate-400">
                • Signed in as <span className="text-slate-200 font-medium">{user.name || 'Associate'}</span> ({user.id})
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {legalLinks.map((item, idx) => (
              <React.Fragment key={item.href}>
                {idx > 0 && <span className="text-slate-700">•</span>}
                <Link
                  href={item.href}
                  prefetch={false}
                  className="hover:text-slate-200 transition-colors"
                >
                  {item.label}
                </Link>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
