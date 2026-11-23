'use client';

import React, { useState } from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Clock,
  Plus,
  Search,
  ChevronDown,
  UserPlus,
  ShoppingBag,
  PackagePlus,
  ShieldCheck,
  LogOut,
  RefreshCw,
  Settings,
  Bell
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

interface HeaderProps {
  isSidebarCollapsed: boolean;
  onToggleCollapse: () => void;
  onToggleMobileSidebar: () => void;
  onOpenRegisterModal: () => void;
  onOpenOrderModal: () => void;
  onOpenProductModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSidebarCollapsed,
  onToggleCollapse,
  onToggleMobileSidebar,
  onOpenRegisterModal,
  onOpenOrderModal,
  onOpenProductModal
}) => {
  const {
    setCurrentTab,
    resetToDefaults,
    logout,
    stats
  } = useAdmin();

  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 shadow-xs transition-all duration-300">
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

        {/* Organization Badge matching reference UI */}
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs">
          <span className="w-6 h-6 rounded-lg bg-teal-800 text-teal-100 font-black text-[10px] flex items-center justify-center shrink-0">
            SS
          </span>
          <span className="font-semibold text-slate-800 text-xs">SS Healthcare & Lifesciences</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Admin Hub
          </span>
        </div>
      </div>

      {/* Middle Section: Search Bar matching reference UI */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-2">

      </div>

      {/* Right Section: Actions & Profile */}
      <div className="flex items-center gap-2.5">
        {/* Weekly Closing Countdown Banner */}
        <div className="hidden xl:flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200 text-xs font-medium">
          <Clock className="w-4 h-4 text-emerald-600 animate-spin-slow shrink-0" />
          <span>Next Closing: <strong>Sunday Midnight (12:00 AM)</strong></span>
        </div>

        {/* Quick Add Dropdown */}
        <div className="relative">
          <button
            onClick={() => setQuickMenuOpen(!quickMenuOpen)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#0f766e] hover:to-[#0d9488] text-white px-3 py-2 rounded-xl text-xs font-bold shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Quick Action</span>
            <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
          </button>

          {quickMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setQuickMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-40 animate-in fade-in-50 zoom-in-95">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Create Operations
                </div>
                <button
                  onClick={() => {
                    setQuickMenuOpen(false);
                    onOpenRegisterModal();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-teal-600" />
                  <span>Register Associate</span>
                </button>
                <button
                  onClick={() => {
                    setQuickMenuOpen(false);
                    onOpenOrderModal();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                  <span>Create Direct Order</span>
                </button>
                <button
                  onClick={() => {
                    setQuickMenuOpen(false);
                    onOpenProductModal();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <PackagePlus className="w-4 h-4 text-amber-600" />
                  <span>Add Skyfee Product</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Admin Profile Button matching reference screenshots & request 7 */}
        <div className="relative">
          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-2xl border border-slate-200 hover:border-teal-500/50 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
            aria-label="Admin Profile Menu"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0d9488] to-[#2dd4bf] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              FD
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-tight flex items-center gap-1">
                Founder Desk
              </p>
              <p className="text-[10px] font-semibold text-emerald-600 leading-tight">
                Super Admin • Verified
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {profileMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setProfileMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2.5 z-40 animate-in fade-in-50 zoom-in-95">
                {/* Profile Header Details */}
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      FD
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                        Founder Desk
                        <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                      </h4>
                      <p className="text-[11px] text-slate-500">SSH-10001</p>
                      <span className="inline-block text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 mt-0.5">
                        Verified Enterprise Master
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dropdown Options */}
                <div className="py-1">
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setCurrentTab('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>Company & System Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      resetToDefaults();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-slate-400" />
                    <span>Reset Demo Data to Initial</span>
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      if (confirm('Sign out of Admin Console?')) {
                        logout();
                      }
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-semibold text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Sign Out Session</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
