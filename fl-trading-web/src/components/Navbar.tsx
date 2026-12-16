'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from './AppLink';
import dynamic from 'next/dynamic';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  Sparkles, 
  Gift, 
  Layers, 
  Users,
  ChevronDown, 
  TrendingUp, 
  Award, 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Headphones, 
  LogOut,
  User,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  Clock,
  Home
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { resolveMemberRank } from '@/lib/rankUtils';
import { LanguageSelector } from './LanguageSelector';

const LoginModal = dynamic(
  () => import('./LoginModal').then((mod) => mod.LoginModal),
  { ssr: false }
);

export const Navbar = () => {
  const { 
    currentPage, 
    setCurrentPage, 
    cartCount, 
    user, 
    isLoggedIn, 
    logout,
    accountStatus,
    showToast,
    companyInfo,
  } = useApp();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [floatingBottom, setFloatingBottom] = useState(20);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Public Navigation (when not logged in)
  const publicNavLinks = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'about', label: 'About Us', shortLabel: 'About', icon: ShieldCheck },
    { id: 'shop', label: 'Products', shortLabel: 'Products', icon: ShoppingBag },
    { id: 'plan', label: 'Business Plan', shortLabel: 'Plan', icon: TrendingUp },
    { id: 'rewards', label: 'Ranks & Rewards', shortLabel: 'Rewards', icon: Gift },
    { id: 'contact', label: 'Contact Us', shortLabel: 'Contact', icon: Headphones },
  ];

  // Core Member Navigation (Prompt SCR-04 - SCR-08 & Navigation update)
  const memberCoreNavLinks = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home, restricted: false },
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: Layers, restricted: true },
    { id: 'my-team', label: 'My Team', shortLabel: 'Team', icon: Users, restricted: true },
    { id: 'products', label: 'Products', shortLabel: 'Products', icon: ShoppingBag, restricted: false },
    { id: 'ranks-rewards', label: 'Rewards & Tours', shortLabel: 'Rewards', icon: Gift, restricted: true },
    { id: 'wallet', label: 'Wallet', shortLabel: 'Wallet', icon: Wallet, restricted: true },
  ];

  // Guarantee 100% server/client markup match on initial hydration pass
  const isUserLoggedIn = mounted && isLoggedIn;
  const currentNavLinks = isUserLoggedIn ? memberCoreNavLinks : publicNavLinks;
  const isAccountActive = isUserLoggedIn && accountStatus === 'ACTIVE';
  const isAlertTheme = isUserLoggedIn && !isAccountActive;
  const displayCartCount = mounted ? cartCount : 0;

  // Sunday Closing Live Countdown (Weekly closing every Sunday at 12:00 AM Midnight)
  const [closingCountdown, setClosingCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      const day = now.getDay();
      let daysUntilSunday = (7 - day) % 7;
      if (daysUntilSunday === 0 && (now.getHours() !== 0 || now.getMinutes() !== 0 || now.getSeconds() !== 0)) {
        daysUntilSunday = 7;
      }
      const target = new Date(now);
      target.setDate(now.getDate() + daysUntilSunday);
      target.setHours(0, 0, 0, 0);

      const diff = Math.max(0, target.getTime() - now.getTime());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setClosingCountdown({ days: d, hours: h, mins: m, secs: s });
    };

    calculateCountdown();
    const timer = setInterval(calculateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Format rank title cleanly: official leaders show as "[Rank] Leader", non-ranked show as "Unranked"
  const getDisplayRank = (rank?: string) =>
    resolveMemberRank({
      isInactive: !isAccountActive,
      rankName: rank,
      directCount: user?.directCount,
    }).displayTitle;

  // Profile Dropdown Options (My Profile, My Orders, Wallet, and Logout)
  const profileDropdownLinks = [
    { id: 'profile', label: 'My Profile', icon: User, desc: 'Associate details, edit profile & security' },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, desc: 'Order tracking, invoices & reorders' },
    { id: 'wallet', label: 'Wallet', icon: Wallet, desc: 'Balances, KYC, bank & withdrawals' },
    { id: 'contact', label: 'Contact Support', icon: Headphones, desc: 'Reach our support desk & submit queries' },
  ];

  const isProfileActive = currentPage === 'profile' || currentPage === 'orders' || currentPage === 'wallet';

  useEffect(() => {
    const updateFloatingPosition = () => {
      const footer = document.querySelector('footer');
      if (!footer) {
        setFloatingBottom(20);
        return;
      }
      if (window.scrollY < 50 && document.documentElement.scrollHeight > window.innerHeight) {
        setFloatingBottom(20);
        return;
      }
      const rect = footer.getBoundingClientRect();
      const overlap = window.innerHeight - rect.top;
      setFloatingBottom(overlap > 0 ? overlap + 16 : 20);
    };

    updateFloatingPosition();
    window.addEventListener('scroll', updateFloatingPosition, { passive: true });
    window.addEventListener('resize', updateFloatingPosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateFloatingPosition);
      window.removeEventListener('resize', updateFloatingPosition);
    };
  }, [currentPage]);

  const handleNav = (pageId: string) => {
    setCurrentPage(pageId);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const getRoutePath = (id: string) => (id === 'home' ? '/' : `/${id}`);

  // Lock background page scroll when mobile navigation drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 backdrop-blur-xl text-white shadow-xl transition-colors duration-300 ${
          isAlertTheme
            ? 'bg-[#450a0a]/95 border-b border-rose-500/40'
            : 'bg-[#022421]/95 border-b border-[#0d9488]/30'
        }`}
      >
        {/* Main Navbar Bar - Compact, Breathable, No Horizontal Overflow */}
        <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-4 lg:px-5">
          <div className="flex items-center justify-between h-16 sm:h-17 gap-2 lg:gap-3 xl:gap-4">
            
            {/* 1. Brand Logo & Identity */}
            <Link 
              href="/"
              prefetch={false}
              translate="no"
              onClick={() => handleNav('home')} 
              className="notranslate flex items-center gap-2 sm:gap-2.5 cursor-pointer group select-none shrink-0"
              title={`${companyInfo.name} Home`}
            >
              <div
                className={`w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-2xl p-0.5 shadow-lg group-hover:scale-105 transition-all shrink-0 ${
                  isAlertTheme
                    ? 'bg-gradient-to-br from-rose-400 via-rose-600 to-red-900 shadow-rose-950/60'
                    : 'bg-gradient-to-br from-[#2dd4bf] via-[#0d9488] to-[#044841] shadow-teal-950/60'
                }`}
              >
                <div
                  className={`w-full h-full rounded-[14px] flex items-center justify-center border ${
                    isAlertTheme
                      ? 'bg-[#2a070b] border-rose-400/40'
                      : 'bg-[#032420] border-[#2dd4bf]/40'
                  }`}
                >
                  <span
                    className={`text-xs sm:text-sm font-black tracking-tighter bg-clip-text text-transparent ${
                      isAlertTheme
                        ? 'bg-gradient-to-tr from-white via-rose-200 to-rose-400'
                        : 'bg-gradient-to-tr from-white via-[#99f6e4] to-[#2dd4bf]'
                    }`}
                  >
                    {(companyInfo.name || 'SS').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-sm sm:text-base font-black tracking-tight text-white transition-colors leading-none whitespace-nowrap ${
                      isAlertTheme ? 'group-hover:text-rose-200' : 'group-hover:text-[#5eead4]'
                    }`}
                  >
                    {(companyInfo.name || '').toUpperCase()}
                  </span>
                  <span
                    className={`text-[9px] uppercase font-extrabold tracking-wider px-1.5 py-0.5 rounded-full border hidden md:inline-block ${
                      isAlertTheme
                        ? 'bg-rose-500/25 text-rose-200 border-rose-400/40'
                        : 'bg-[#14b8a6]/25 text-[#2dd4bf] border-[#2dd4bf]/40'
                    }`}
                  >
                    Skyfee™
                  </span>
                </div>
                <span
                  className={`text-[10px] font-medium leading-tight mt-0.5 whitespace-nowrap hidden 2xl:block ${
                    isAlertTheme ? 'text-rose-200/80' : 'text-teal-300/80'
                  }`}
                >
                  Sanitary Pads 5×5 Matrix Plan
                </span>
              </div>
            </Link>

            {/* 2. Desktop Navigation Links - Compact, Responsive labels */}
            <nav className="hidden xl:flex items-center gap-1 xl:gap-1.5">
              {currentNavLinks.map((link) => {
                const Icon = link.icon;
                const isActive = currentPage === link.id;
                return (
                  <Link
                    key={link.id}
                    href={getRoutePath(link.id)}
                    prefetch={true}
                    onClick={() => handleNav(link.id)}
                    className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? isAlertTheme
                          ? 'bg-rose-500/25 text-rose-100 border border-rose-400/50 shadow-sm'
                          : 'bg-[#14b8a6]/20 text-[#5eead4] border border-[#2dd4bf]/40 shadow-sm'
                        : isAlertTheme
                          ? 'text-rose-100/85 hover:text-white hover:bg-white/10 border border-transparent'
                          : 'text-teal-100/85 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 hidden 2xl:inline-block ${
                        isActive
                          ? isAlertTheme ? 'text-rose-200' : 'text-[#5eead4]'
                          : isAlertTheme ? 'text-rose-300/80' : 'text-teal-400/80'
                      }`}
                    />
                    <span className="hidden xl:inline">{link.label}</span>
                    <span className="xl:hidden">{link.shortLabel || link.label}</span>
                  </Link>
                );
              })}

              {/* Inactive Account Activation Pill (When not yet activated) */}
              {isUserLoggedIn && !isAccountActive && (
                <Link
                  href="/activation"
                  prefetch={true}
                  onClick={() => handleNav('activation')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-black tracking-wide border shadow-sm transition-all cursor-pointer whitespace-nowrap ${
                    currentPage === 'activation'
                      ? 'bg-white text-rose-700 border-rose-200'
                      : 'bg-rose-600/90 text-white border-rose-300/70 hover:bg-rose-500'
                  }`}
                  title="Official ₹1,500 Starter Activation Kit"
                >
                  <Sparkles className={`w-3.5 h-3.5 animate-pulse ${currentPage === 'activation' ? 'text-rose-600' : 'text-rose-100'}`} />
                  <span>Activate Kit</span>
                </Link>
              )}
            </nav>

            {/* 3. Right Action Controls - Strictly bounded to prevent clipping */}
            <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 shrink-0">
              
              {/* Language Selector (English / Hindi / Punjabi) */}
              <div className="hidden sm:block">
                <LanguageSelector variant="compact" />
              </div>

              {/* Cart Button */}
              {isUserLoggedIn && (
                <Link
                  href="/cart"
                  prefetch={false}
                  onClick={() => handleNav('cart')}
                  className={`relative w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border transition-all cursor-pointer flex items-center justify-center group select-none shadow-sm shrink-0 ${
                    isAlertTheme
                      ? 'border-rose-400/40 text-rose-200 hover:text-white'
                      : 'border-teal-500/30 text-teal-200 hover:text-white'
                  }`}
                  aria-label="View Shopping Cart"
                  title="View Cart"
                >
                  <ShoppingBag className={`w-3.5 h-3.5 group-hover:scale-110 transition-transform ${isAlertTheme ? 'text-rose-300' : 'text-[#5eead4]'}`} />
                  {displayCartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-gradient-to-r from-rose-500 to-amber-500 text-white rounded-full text-[9px] font-black flex items-center justify-center shadow-lg border border-[#022421]">
                      {displayCartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Logged-In Associate Profile Tab Dropdown */}
              {isUserLoggedIn ? (
                <div className="relative shrink-0" ref={profileDropdownRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className={`flex items-center gap-1.5 sm:gap-2 pl-1.5 pr-2.5 py-1 rounded-full border transition-all cursor-pointer select-none shadow-sm shrink-0 ${
                      isProfileActive || profileDropdownOpen
                        ? isAlertTheme
                          ? 'bg-rose-600/40 border-rose-300 text-white shadow-rose-950/40 ring-1 ring-rose-300/30'
                          : 'bg-[#0d9488]/30 border-[#2dd4bf] text-white shadow-teal-950/40 ring-1 ring-[#2dd4bf]/30'
                        : isAlertTheme
                          ? 'bg-[#5c0b13] hover:bg-[#75101b] border-rose-400/40 text-rose-100 hover:text-white'
                          : 'bg-[#032e29] hover:bg-[#064a42] border-[#14b8a6]/40 text-teal-100 hover:text-white'
                    }`}
                    title="Profile, Orders, Invoices & Account"
                  >
                    <div
                      className={`w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-full text-white font-black text-xs flex items-center justify-center border shadow-sm shrink-0 ${
                        isAlertTheme
                          ? 'bg-gradient-to-tr from-rose-500 via-red-600 to-rose-900 border-rose-300/50'
                          : 'bg-gradient-to-tr from-[#14b8a6] via-[#0d9488] to-[#044841] border-[#2dd4bf]/50'
                      }`}
                    >
                      {user?.name ? user.name.charAt(0) : 'A'}
                    </div>

                    <div className="hidden sm:flex flex-col text-left leading-tight">
                      <span className="text-white font-bold text-xs max-w-[70px] xl:max-w-[95px] truncate">
                        {user?.name || 'Associate'}
                      </span>
                      <span className={`text-[9px] font-mono font-semibold ${isAlertTheme ? 'text-rose-200' : 'text-[#2dd4bf]'}`}>
                        {user?.id || '—'}
                      </span>
                    </div>

                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                        isAlertTheme ? 'text-rose-200' : 'text-teal-300'
                      } ${profileDropdownOpen ? (isAlertTheme ? 'rotate-180 text-white' : 'rotate-180 text-[#5eead4]') : ''}`}
                    />
                  </button>

                  {/* Profile & Account Options Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div
                      className={`absolute right-0 mt-2.5 w-76 rounded-2xl shadow-2xl p-2.5 z-50 text-left backdrop-blur-2xl animate-fadeIn border ${
                        isAlertTheme
                          ? 'bg-[#35070c] border-rose-400/50'
                          : 'bg-[#022420] border-[#14b8a6]/50'
                      }`}
                    >
                      
                      {/* Dropdown Header Card */}
                      <div
                        className={`p-3 rounded-xl border mb-2 space-y-2 ${
                          isAlertTheme
                            ? 'bg-gradient-to-br from-[#4f0b12] to-[#2d0509] border-rose-500/40'
                            : 'bg-gradient-to-br from-[#032e29] to-[#021f1c] border-[#0d9488]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-10 h-10 rounded-xl text-white font-black text-sm flex items-center justify-center border ${
                              isAlertTheme
                                ? 'bg-gradient-to-tr from-rose-500 to-red-900 border-rose-300'
                                : 'bg-gradient-to-tr from-[#14b8a6] to-[#044841] border-[#2dd4bf]'
                            }`}
                          >
                            {user?.name ? user.name.charAt(0) : 'A'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-black text-white truncate">{user?.name}</h4>
                            <p className={`text-[10px] font-mono font-bold ${isAlertTheme ? 'text-rose-300' : 'text-[#2dd4bf]'}`}>{user?.id}</p>
                          </div>
                        </div>

                        <div className={`flex items-center justify-between text-[10px] pt-2 border-t ${isAlertTheme ? 'border-rose-500/30' : 'border-[#0d9488]/30'}`}>
                          <span className={isAlertTheme ? 'text-rose-200' : 'text-teal-200'}>
                            Rank: <strong className="text-amber-300">{getDisplayRank(user?.rank)}</strong>
                          </span>
                          {isAccountActive ? (
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="text-rose-300 font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-rose-400" />
                              {accountStatus === 'PENDING' ? 'Pending' : 'Inactive'}
                            </span>
                          )}
                        </div>

                        {/* Dropdown Closing Notice */}
                        <div className={`flex items-center justify-between text-[9px] pt-1.5 border-t ${isAlertTheme ? 'border-rose-500/20 text-rose-200/80' : 'border-[#0d9488]/20 text-teal-300/80'}`}>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-400" />
                            Next Sunday Closing:
                          </span>
                          <span className="text-amber-300 font-mono font-bold">
                            {closingCountdown.days}d {closingCountdown.hours}h {closingCountdown.mins}m
                          </span>
                        </div>
                      </div>

                      {/* Activation Action if Inactive */}
                      {!isAccountActive && (
                        <div className="mb-2 p-2.5 rounded-xl bg-rose-600/30 border border-rose-400/60">
                          <Link
                            href="/activation"
                            prefetch={false}
                            onClick={() => {
                              handleNav('activation');
                            }}
                            className="w-full flex items-center justify-between text-xs font-bold text-rose-100 hover:text-white transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-rose-300 animate-pulse" />
                              Activate Starter Kit (₹1,500)
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}

                      {/* Profile Tab Navigation Links (Prompt SCR-07 Requirement: My Profile, My Orders, My Invoices) */}
                      <div className="space-y-1">
                        <div className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${isAlertTheme ? 'text-rose-300/80' : 'text-teal-400/80'}`}>
                          Account & Orders
                        </div>

                        {profileDropdownLinks.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.id}
                              href={getRoutePath(item.id)}
                              prefetch={false}
                              onClick={() => handleNav(item.id)}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all cursor-pointer hover:text-white hover:bg-white/5 ${
                                isAlertTheme ? 'text-rose-100' : 'text-teal-100'
                              }`}
                            >
                              <div
                                className={`p-1.5 rounded-lg border ${
                                  isAlertTheme
                                    ? 'bg-[#4f0b12] text-rose-300 border-rose-500/30'
                                    : 'bg-[#032e2a] text-[#2dd4bf] border-teal-500/30'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="text-xs font-bold block">{item.label}</span>
                                <span className={`text-[10px] block leading-tight truncate ${isAlertTheme ? 'text-rose-200/70' : 'text-teal-300/70'}`}>{item.desc}</span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      {/* Logout Action Button */}
                      <div className={`mt-2 pt-2 border-t ${isAlertTheme ? 'border-rose-500/30' : 'border-[#0d9488]/30'}`}>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Log Out Session</span>
                        </button>
                      </div>

                    </div>
                  )}
                </div>
              ) : (
                /* Public Login Button - Hidden on mobile header (available in mobile sidebar) */
                <Link
                  href="/login"
                  prefetch={false}
                  onClick={() => handleNav('login')}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold text-teal-200 hover:text-white bg-white/5 hover:bg-white/10 border border-teal-500/30 hover:border-[#2dd4bf] transition-all cursor-pointer select-none shrink-0"
                  aria-label="Member Login"
                >
                  <Lock className="w-3.5 h-3.5 text-[#2dd4bf]" />
                  <span>Login</span>
                </Link>
              )}

              {/* Join Now Primary CTA Button - Hidden for Authenticated Members */}
              {!isUserLoggedIn && (
                <Link
                  href="/register"
                  prefetch={false}
                  onClick={() => handleNav('register')}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4.5 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-[#14b8a6] via-[#0d9488] to-[#045048] hover:from-[#2dd4bf] hover:to-[#14b8a6] text-white hover:text-[#022421] font-black text-[11px] sm:text-xs uppercase tracking-wider shadow-lg shadow-teal-950/60 transition-all cursor-pointer whitespace-nowrap border border-[#2dd4bf]/40 shrink-0"
                  title="Free Associate Registration"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Join Now</span>
                </Link>
              )}

              {/* Mobile / Tablet Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`xl:hidden p-2 rounded-full bg-white/5 hover:bg-white/10 border transition-colors cursor-pointer shrink-0 ${
                  isAlertTheme
                    ? 'border-rose-400/40 text-rose-200 hover:text-white'
                    : 'border-teal-500/30 text-teal-200 hover:text-white'
                }`}
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Responsive Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className={`xl:hidden absolute top-full left-0 right-0 z-50 backdrop-blur-2xl border-b px-4 sm:px-6 pt-4 pb-8 space-y-3 animate-fadeIn shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto overscroll-contain ${
              isAlertTheme
                ? 'bg-[#35070c]/98 border-rose-500/40'
                : 'bg-[#021f1c]/98 border-[#0d9488]/40'
            }`}
          >
            
            {/* Mobile Sunday Closing Banner */}
            {isUserLoggedIn && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#011a18] border border-amber-500/30 text-xs">
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>Sunday Closing:</span>
                </div>
                <span className="font-mono font-black text-amber-300">
                  {closingCountdown.days}d {closingCountdown.hours}h {closingCountdown.mins}m {closingCountdown.secs}s
                </span>
              </div>
            )}

            {/* Inactive Member Alert Pill in Drawer */}
            {isUserLoggedIn && !isAccountActive && (
              <Link
                href="/activation"
                prefetch={false}
                onClick={() => {
                  handleNav('activation');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-red-600/30 to-rose-600/30 border border-rose-400/60 text-rose-100 text-xs font-bold"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-300" />
                  <span>Account Inactive • Activate Kit (₹1,500)</span>
                </div>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            {/* Primary Business Pages */}
            <div className="space-y-1">
              <div className={`px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider ${isAlertTheme ? 'text-rose-300/80' : 'text-teal-400/80'}`}>
                {isUserLoggedIn ? 'Member Business Menu' : 'Navigation'}
              </div>
              {currentNavLinks.map((link) => {
                const Icon = link.icon;
                const isActive = currentPage === link.id;
                return (
                  <Link
                    key={link.id}
                    href={getRoutePath(link.id)}
                    prefetch={true}
                    onClick={() => handleNav(link.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                      isActive
                        ? isAlertTheme
                          ? 'bg-rose-600 text-white border border-rose-300/40 shadow-md'
                          : 'bg-[#0d9488] text-white border border-[#2dd4bf]/40 shadow-md'
                        : isAlertTheme
                          ? 'text-rose-100 hover:bg-rose-950/60'
                          : 'text-teal-100 hover:bg-[#04332e]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : isAlertTheme ? 'text-rose-300' : 'text-teal-400'}`} />
                      <span>{link.label}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 opacity-60" />
                  </Link>
                );
              })}
            </div>

            {/* Profile & Account Section in Mobile Menu (When logged in) */}
            {isUserLoggedIn && (
              <div className={`space-y-1 pt-2 border-t ${isAlertTheme ? 'border-rose-500/30' : 'border-[#0d9488]/30'}`}>
                <div className={`px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider ${isAlertTheme ? 'text-rose-300/80' : 'text-teal-400/80'}`}>
                  Account & Orders
                </div>
                {profileDropdownLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.id}
                      href={getRoutePath(item.id)}
                      prefetch={false}
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                        isAlertTheme
                          ? 'text-rose-100 hover:bg-rose-950/60'
                          : 'text-teal-100 hover:bg-[#04332e]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${isAlertTheme ? 'text-rose-300' : 'text-teal-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 opacity-60" />
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Mobile Language Selector */}
            <div className={`pt-3 border-t ${isAlertTheme ? 'border-rose-500/30' : 'border-[#0d9488]/30'}`}>
              <LanguageSelector variant="drawer" onSelect={() => setMobileMenuOpen(false)} />
            </div>

            {/* Mobile Actions */}
            <div className={`pt-3 border-t flex flex-col gap-2.5 ${isAlertTheme ? 'border-rose-500/30' : 'border-[#0d9488]/30'}`}>
              {!isUserLoggedIn ? (
                <>
                  <Link
                    href="/login"
                    prefetch={false}
                    onClick={() => handleNav('login')}
                    className="w-full py-3 rounded-2xl bg-white/5 border border-teal-500/30 hover:border-teal-400 text-white font-bold text-xs text-center uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-[#2dd4bf]" />
                    <span>Member Login</span>
                  </Link>

                  <Link
                    href="/register"
                    prefetch={false}
                    onClick={() => handleNav('register')}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#14b8a6] via-[#0d9488] to-[#045048] text-white font-black text-xs text-center uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 border border-[#2dd4bf]/40"
                  >
                    <Sparkles className="w-4 h-4 text-[#a7f3d0]" />
                    <span>Join Now (₹0 Free Registration)</span>
                  </Link>
                </>
              ) : (
                <button
                  onClick={handleLogout}
                  className="w-full py-3 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 font-bold text-xs text-center uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out Session</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Global Interactive Login Modal */}
      {loginModalOpen && (
        <LoginModal isOpen={loginModalOpen} onClose={() => setLoginModalOpen(false)} />
      )}

      {/* Floating Contact Support Button */}
      {currentPage !== 'contact' && (
        <Link
          href="/contact"
          aria-label="Contact Support"
          style={{ bottom: `${floatingBottom}px` }}
          className="fixed right-5 z-40 inline-flex items-center gap-2 p-3 sm:px-4 sm:py-2.5 rounded-full bg-[#0d9488] hover:bg-[#14b8a6] text-white text-xs font-extrabold shadow-xl shadow-slate-900/25 border-2 border-white animate-bounce hover:animate-none transition-transform transition-colors hover:scale-105"
        >
          <Headphones className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">Contact Us</span>
        </Link>
      )}
    </>
  );
};
