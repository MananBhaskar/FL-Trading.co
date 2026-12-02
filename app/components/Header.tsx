'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  ChevronDown,
  ShieldCheck,
  LogOut,
  Settings,
  User,
  Globe
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

interface HeaderProps {
  isSidebarCollapsed: boolean;
  onToggleCollapse: () => void;
  onToggleMobileSidebar: () => void;
  onOpenRegisterModal: () => void;
  onOpenProductModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSidebarCollapsed,
  onToggleCollapse,
  onToggleMobileSidebar,
  onOpenRegisterModal,
  onOpenProductModal
}) => {
  const {
    adminUser,
    setCurrentTab,
    setIsLogoutConfirmOpen,
    language,
    setLanguage,
    t
  } = useAdmin();

  const displayName = adminUser?.name || 'Founder Desk';
  const initials = (() => {
    const parts = displayName.trim().split(/\s+/);
    return parts.length >= 2
      ? `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();
  })();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4 shadow-xs transition-all duration-300 w-full min-w-0 max-w-full">
      {/* Left Section: Sidebar Toggle & Organization Badge */}
      <div className="flex items-center gap-3">
        {/* Desktop Sidebar Toggle Button matching reference screenshot */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 text-slate-700 hover:text-teal-900 hover:bg-slate-100 hover:border-slate-300 transition-all shadow-xs cursor-pointer"
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label="Toggle sidebar collapse"
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="w-5 h-5 text-slate-700" />
          ) : (
            <PanelLeftClose className="w-5 h-5 text-slate-700" />
          )}
        </button>

        {/* Mobile Hamburger Drawer Toggle */}
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
          aria-label="Toggle mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>


      </div>

      {/* Right Section: Language Switcher, Actions & Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
        {/* Top Language Switcher: English | हिंदी | ਪੰਜਾਬੀ */}
        <div
          className="flex items-center gap-0.5 bg-slate-100 p-1 rounded-xl border border-slate-200/90 shadow-2xs"
          role="group"
          aria-label="Language switcher"
        >
          <Globe className="w-3.5 h-3.5 text-[#0d9488] ml-1.5 mr-1 hidden sm:block shrink-0" />
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#04433d] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                <span className="hidden md:inline">{opt.label}</span>
                <span className="md:hidden">{opt.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Admin Profile Button */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => {
              setProfileMenuOpen(prev => !prev);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-2xl border border-slate-200 hover:border-teal-500/50 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
            aria-label="Admin Profile Menu"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0d9488] to-[#2dd4bf] text-white flex items-center justify-center font-bold text-xs shadow-xs overflow-hidden">
              {adminUser?.avatar ? (
                <img src={adminUser.avatar} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-tight">
                {displayName}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2.5 z-50 animate-in fade-in-50 zoom-in-95">
              {/* Profile Header Details */}
              <div className="px-4 py-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-sm shadow-xs overflow-hidden shrink-0">
                    {adminUser?.avatar ? (
                      <img src={adminUser.avatar} alt={displayName} className="w-full h-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1 truncate">
                      <span className="truncate">{displayName}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    </h4>
                    <p className="text-[11px] text-slate-500">{adminUser?.id || 'SSH-10001'}</p>
                  </div>
                </div>
              </div>

              {/* Dropdown Options */}
              <div className="py-1">
                <button
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setCurrentTab('profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <User className="w-4 h-4 text-teal-600" />
                  <span>{t('header.myProfile')}</span>
                </button>

                <button
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setCurrentTab('settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>{t('header.systemSettings')}</span>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setIsLogoutConfirmOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-semibold text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>{t('header.signOut')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
