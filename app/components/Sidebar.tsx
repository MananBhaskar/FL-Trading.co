'use client';

import React from 'react';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  CreditCard,
  Award,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Sparkles,
  Palmtree,
  Gift
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  setIsOpen,
  isCollapsed,
  setIsCollapsed
}) => {
  const { currentTab, setCurrentTab, stats, logout, setToursSubTab } = useAdmin();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'associates',
      label: 'Associates & MLM',
      icon: Users,
      badge: `${stats.activeAssociates}/${stats.totalAssociates}`
    },
    {
      id: 'orders',
      label: 'Orders & Dispatch',
      icon: ShoppingBag,
      badge: stats.processingOrdersCount > 0 ? `${stats.processingOrdersCount} New` : null,
      badgeColor: 'bg-amber-500'
    },
    {
      id: 'products',
      label: 'Skyfee™ Products',
      icon: Package,
      badge: stats.lowStockCount > 0 ? `${stats.lowStockCount} Low` : null,
      badgeColor: 'bg-rose-500'
    },
    {
      id: 'payouts',
      label: 'Payouts & Banking',
      icon: CreditCard,
      badge: stats.pendingPayoutCount > 0 ? `${stats.pendingPayoutCount} Pending` : null,
      badgeColor: 'bg-emerald-500'
    },
    {
      id: 'tours',
      label: 'Leadership Tours',
      icon: Palmtree,
      badge: null
    },
    {
      id: 'rewards',
      label: 'Physical Rewards',
      icon: Gift,
      badge: null
    },
    {
      id: 'settings',
      label: 'System Settings',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-[#022420] text-slate-100 flex flex-col border-r border-[#0d9488]/30 transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-[68px]' : 'lg:w-64'}`}
      >
        {/* Brand Header */}
        <div
          className={`border-b border-[#0d9488]/30 bg-[#032e29] transition-all duration-300 ${
            isCollapsed ? 'p-3 flex items-center justify-center' : 'p-4'
          }`}
        >
          {isCollapsed ? (
            /* Collapsed Brand Emblem */
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0d9488] to-[#2dd4bf] flex items-center justify-center text-white shadow-lg shadow-teal-900/50 font-black text-lg tracking-wider border border-white/20 cursor-pointer"
              title="SS Healthcare Admin"
              onClick={() => setIsCollapsed(false)}
            >
              SS
            </div>
          ) : (
            /* Expanded Brand Header */
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0d9488] to-[#2dd4bf] flex items-center justify-center text-white shadow-lg shadow-teal-900/50 font-black text-lg tracking-wider border border-white/20 shrink-0">
                SS
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-white text-sm tracking-tight truncate">
                    SS HEALTHCARE
                  </span>
                  <span className="bg-[#14b8a6]/20 text-[#2dd4bf] text-[9px] font-bold px-1.5 py-0.5 rounded border border-[#2dd4bf]/30 shrink-0">
                    ADMIN
                  </span>
                </div>
                <p className="text-[11px] text-teal-300/80 font-medium truncate">
                  Skyfee™ Enterprise Portal
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation List */}
        <div
          className={`flex-1 overflow-y-auto overflow-x-hidden space-y-1.5 transition-all duration-300 ${
            isCollapsed ? 'px-2 py-4' : 'px-3 py-4'
          }`}
        >
          {!isCollapsed && (
            <div className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-teal-400 uppercase">
              Operations & Control
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentTab === item.id ||
              (item.id === 'products' && currentTab === 'create-product') ||
              (item.id === 'tours' && currentTab === 'create-tour') ||
              (item.id === 'rewards' && currentTab === 'create-reward');

            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => {
                    setCurrentTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`relative transition-all duration-200 cursor-pointer ${
                    isCollapsed
                      ? `w-11 h-11 mx-auto flex items-center justify-center rounded-xl ${
                          isActive
                            ? 'bg-white text-teal-950 shadow-md font-bold'
                            : 'text-teal-200/80 hover:text-white hover:bg-[#032e29]'
                        }`
                      : `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm ${
                          isActive
                            ? 'bg-white text-teal-950 shadow-md font-bold'
                            : 'text-slate-300 hover:bg-[#032e29] hover:text-white'
                        }`
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  {isCollapsed ? (
                    /* Collapsed Icon-Only View */
                    <div className="relative flex items-center justify-center">
                      <Icon
                        className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-teal-950 stroke-[2.5]' : 'text-teal-300'
                        }`}
                      />
                      {/* Active Yellow Accent Bar on Right Edge matching reference screenshot */}
                      {isActive && (
                        <span className="absolute -right-[7px] top-1/2 -translate-y-1/2 w-1.5 h-5 bg-amber-500 rounded-l-full shadow-sm" />
                      )}
                      {/* Notification Dot if Badge */}
                      {!isActive && item.badge && (
                        <span
                          className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${
                            item.badgeColor || 'bg-teal-400'
                          } ring-2 ring-[#022420]`}
                        />
                      )}
                    </div>
                  ) : (
                    /* Expanded Full Item View */
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            isActive ? 'text-teal-950 stroke-[2.5]' : 'text-teal-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {/* Active Yellow Accent Bar on Right Edge matching reference screenshot */}
                      {isActive && (
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-amber-500 rounded-l-full shadow-sm" />
                      )}

                      {/* Badge if present and not active */}
                      {item.badge && !isActive && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            item.badgeColor
                              ? `${item.badgeColor} text-white`
                              : 'bg-[#033933] text-teal-300 border border-teal-500/30'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>

                {/* Floating Tooltip in Collapsed Rail Mode */}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-900/95 text-white text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 border border-slate-700 backdrop-blur-sm">
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                          item.badgeColor ? `${item.badgeColor} text-white` : 'bg-teal-500/30 text-teal-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Admin Info */}
        <div
          className={`border-t border-[#0d9488]/30 bg-[#021d1a] transition-all duration-300 ${
            isCollapsed ? 'p-2 flex flex-col items-center gap-2' : 'p-3 space-y-2'
          }`}
        >
          {isCollapsed ? (
            /* Collapsed Admin Mini Avatar */
            <div className="relative group">
              <button
                onClick={() => {
                  if (confirm('Sign out of the Admin Portal?')) {
                    logout();
                  }
                }}
                className="w-10 h-10 rounded-xl bg-[#032e29] hover:bg-rose-950/50 text-teal-300 hover:text-rose-300 border border-[#0d9488]/40 flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
                title="Super Admin • Sign Out"
              >
                FD
              </button>
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-900/95 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity border border-slate-700">
                Founder Desk • Sign Out
              </div>
            </div>
          ) : (
            /* Expanded Admin Card with Sign Out */
            <>
              <div className="flex items-center justify-between p-2 rounded-xl bg-[#032e29] border border-[#0d9488]/40">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                    FD
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white flex items-center gap-1 truncate">
                      Founder Desk
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    </p>
                    <p className="text-[10px] text-teal-300/70 truncate">Super Admin • SSH-10001</p>
                  </div>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" title="System Live" />
              </div>

              <button
                onClick={() => {
                  if (confirm('Sign out of the Admin Portal?')) {
                    logout();
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-xl bg-[#032e29]/70 hover:bg-rose-950/40 text-teal-300 hover:text-rose-300 border border-teal-500/20 hover:border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Exit Portal</span>
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
};
