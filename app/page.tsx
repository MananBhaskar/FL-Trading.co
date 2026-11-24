'use client';

import React, { useState, useEffect } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AssociatesView } from './components/AssociatesView';
import { GenealogyView } from './components/GenealogyView';
import { OrdersView } from './components/OrdersView';
import { ProductsView } from './components/ProductsView';
import { PayoutsView } from './components/PayoutsView';
import { ToursView } from './components/ToursView';
import { PhysicalRewardsView } from './components/PhysicalRewardsView';
import { SettingsView } from './components/SettingsView';
import { InvoiceModal } from './components/InvoiceModal';
import { LoginPage } from './components/LoginPage';
import { CreateProductView } from './components/CreateProductView';
import { CreateTourView } from './components/CreateTourView';
import { CreateRewardView } from './components/CreateRewardView';
import {
  RegisterAssociateModal,
  CreateOrderModal,
  AssociateDetailModal
} from './components/Modals';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const AdminContent: React.FC = () => {
  const {
    isAuthenticated,
    currentTab,
    setCurrentTab,
    selectedOrder,
    setSelectedOrder,
    selectedAssociate,
    setSelectedAssociate,
    invoiceOrder,
    setInvoiceOrder,
    toast,
    toursSubTab,
    setToursSubTab
  } = useAdmin();

  // Mobile sidebar drawer state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Desktop sidebar collapse rail state (default false = open/expanded)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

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

  if (!isAuthenticated) {
    return (
      <div className="relative">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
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
  }

  const renderActiveView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'associates':
        return <AssociatesView />;
      case 'genealogy':
        return <GenealogyView />;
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
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      {/* Sidebar with open and collapse rail support */}
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Container dynamically adjusts left padding based on sidebar rail state */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-64'
          }`}
      >
        <Header
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onToggleMobileSidebar={() => setSidebarOpen(true)}
          onOpenRegisterModal={() => setRegisterModalOpen(true)}
          onOpenOrderModal={() => setOrderModalOpen(true)}
          onOpenProductModal={() => setCurrentTab('create-product')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* Modals */}
      <RegisterAssociateModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
      />

      <CreateOrderModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
      />

      <AssociateDetailModal
        associate={selectedAssociate}
        onClose={() => setSelectedAssociate(null)}
      />

      <InvoiceModal
        order={invoiceOrder || selectedOrder}
        onClose={() => {
          setInvoiceOrder(null);
          setSelectedOrder(null);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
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
