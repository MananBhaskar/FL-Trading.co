'use client';

import React, { useState, useEffect } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AssociatesView } from './components/AssociatesView';
import { GenealogyView } from './components/GenealogyView';
import { ProfileApprovalsView } from './components/ProfileApprovalsView';
import { OrdersView } from './components/OrdersView';
import { ProductsView } from './components/ProductsView';
import { PayoutsView } from './components/PayoutsView';
import { ToursView } from './components/ToursView';
import { PhysicalRewardsView } from './components/PhysicalRewardsView';
import { QueriesView } from './components/QueriesView';
import { SettingsView } from './components/SettingsView';
import { AdminProfileView } from './components/AdminProfileView';
import { InvoiceModal } from './components/InvoiceModal';
import { CreateProductView } from './components/CreateProductView';
import { CreateTourView } from './components/CreateTourView';
import { CreateRewardView } from './components/CreateRewardView';
import {
  RegisterAssociateModal,
  AssociateDetailModal
} from './components/Modals';
import { redirectToWebsiteRegister } from './utils/websiteNavigation';
import { CheckCircle2, AlertTriangle, Info, LogOut } from 'lucide-react';

const AdminContent: React.FC = () => {
  const {
    isLoggingOut,
    currentTab,
    setCurrentTab,
    selectedOrder,
    setSelectedOrder,
    selectedAssociate,
    setSelectedAssociate,
    setIsAssociateEditMode,
    invoiceOrder,
    setInvoiceOrder,
    toast,
    isLogoutConfirmOpen,
    setIsLogoutConfirmOpen,
    logout,
    pendingTab,
    confirmDiscardChanges,
    confirmSaveAndLeave,
    cancelDiscardChanges
  } = useAdmin();

  // Mobile sidebar drawer state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Desktop sidebar collapse rail state (default false = open/expanded)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  // Client-side hydration synchronization guard to prevent SSR mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#021d1a]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-teal-500/30 border-t-teal-400 rounded-full animate-spin" />
          <p className="text-xs font-bold text-teal-300 tracking-wider uppercase">Loading SS Healthcare Portal...</p>
        </div>
      </div>
    );
  }

  if (isLoggingOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#021d1a] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-teal-500/30 border-t-teal-400 rounded-full animate-spin" />
          <p className="text-xs font-bold text-teal-300 tracking-wider uppercase">
            Signing out and redirecting to website...
          </p>
        </div>
      </div>
    );
  }

  const renderActiveView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'associates':
        return <AssociatesView />;
      case 'register-user':
        return <RegisterAssociateModal isOpen={true} asPage onClose={() => setCurrentTab('associates')} />;
      case 'network-tree':
      case 'genealogy':
        return <GenealogyView />;
      case 'profile-approvals':
        return <ProfileApprovalsView />;
      case 'orders':
        return <OrdersView />;
      case 'products':
        return <ProductsView onOpenProductModal={() => setCurrentTab('create-product')} />;
      case 'create-product':
        return <CreateProductView onBack={() => setCurrentTab('products')} />;
      case 'payouts':
        return <PayoutsView />;
      case 'tours':
        return <ToursView onOpenCreateTour={() => setCurrentTab('create-tour')} />;
      case 'create-tour':
        return <CreateTourView onBack={() => setCurrentTab('tours')} />;
      case 'rewards':
        return <PhysicalRewardsView onOpenCreateReward={() => setCurrentTab('create-reward')} />;
      case 'create-reward':
        return <CreateRewardView onBack={() => setCurrentTab('rewards')} />;
      case 'queries':
        return <QueriesView />;
      case 'settings':
        return <SettingsView />;
      case 'profile':
        return <AdminProfileView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] w-full max-w-full overflow-x-hidden">
      {/* Sidebar with open and collapse rail support */}
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Container dynamically adjusts left padding based on sidebar rail state */}
      <div
        className={`flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-64'
          }`}
      >
        <Header
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onToggleMobileSidebar={() => setSidebarOpen(true)}
          onOpenRegisterModal={() => redirectToWebsiteRegister('dashboard')}
          onOpenProductModal={() => setCurrentTab('create-product')}
        />

        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 w-full min-w-0">
          {renderActiveView()}
        </main>
      </div>

      {/* Modals */}
      <RegisterAssociateModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
      />

      <AssociateDetailModal
        associate={selectedAssociate}
        onClose={() => {
          setSelectedAssociate(null);
          setIsAssociateEditMode(false);
        }}
      />

      <InvoiceModal
        order={invoiceOrder || selectedOrder}
        onClose={() => {
          setInvoiceOrder(null);
          setSelectedOrder(null);
        }}
      />

      {/* Minimal Exit Portal Confirmation Card */}
      {isLogoutConfirmOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={() => setIsLogoutConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
              <LogOut className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-slate-900">Sign out of the Admin Portal?</h4>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Your current admin session will end and you will be redirected to the login screen.
            </p>
            <div className="flex items-center gap-3 pt-5">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLogoutConfirmOpen(false);
                  logout();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700 shadow-md transition-all cursor-pointer"
              >
                Exit Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Confirmation Modal (Discard / Save) */}
      {pendingTab && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={cancelDiscardChanges}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-base font-black text-slate-900">Unsaved Changes</h4>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              You have unsaved changes. Do you want to discard or save them?
            </p>
            <div className="flex items-center gap-3 pt-5">
              <button
                type="button"
                onClick={confirmDiscardChanges}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => void confirmSaveAndLeave()}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] shadow-md transition-all cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] animate-in fade-in slide-in-from-bottom-5">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold border ${toast.type === 'success'
              ? 'bg-emerald-900 text-emerald-100 border-emerald-500/50'
              : toast.type === 'error'
                ? 'bg-rose-900 text-rose-100 border-rose-500/50'
                : toast.type === 'warning'
                  ? 'bg-amber-900 text-amber-100 border-amber-500/50'
                  : 'bg-slate-900 text-slate-100 border-slate-700'
              }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            {toast.type === 'error' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-teal-400" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default function AdminPage() {
  return (
    <AdminProvider>
      <AdminContent />
    </AdminProvider>
  );
}
