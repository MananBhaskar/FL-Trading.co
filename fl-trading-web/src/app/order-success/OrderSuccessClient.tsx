'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CheckCircle2, 
  Printer, 
  FileText, 
  ArrowRight, 
  Sparkles, 
  Package, 
  Truck, 
  ShieldCheck, 
  ShoppingBag
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { InvoiceModal } from '@/components/InvoiceModal';

const OrderSuccessPage = () => {
  const router = useRouter();
  const { lastOrder, setCurrentPage, user } = useApp();
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const order = lastOrder;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
          <Package className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            No Recent Order Found
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Your latest order confirmation will appear here immediately after checkout. You can view past purchases in your Orders history.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              setCurrentPage('orders');
              router.push('/orders');
            }}
            className="px-6 py-3 rounded-xl bg-[#04433d] hover:bg-[#065f57] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md"
          >
            View My Orders
          </button>
          <button
            onClick={() => {
              setCurrentPage('products');
              router.push('/products');
            }}
            className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-8 text-center">
      
      {/* Success Badge */}
      <div className="space-y-4">
        <div className="w-16 h-16 rounded-xl bg-emerald-100 border-2 border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider border border-emerald-200 mb-2 sm:mb-2.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Payment Verified & Order Confirmed</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Thank You! Your Skyfee™ Order is Placed
        </h1>
        <p className="text-slate-600 text-sm max-w-lg mx-auto">
          {user?.isActivated ? (
            <>Payment received successfully! Your associate account is <strong>ACTIVE</strong> with <strong>{order.bv || 100} BV</strong> points credited to Associate ID <strong>{user?.id || '—'}</strong>.</>
          ) : (
            <>Payment received securely. Your <strong>{order.bv || 100} BV</strong> points and order reference <strong>{order.orderId}</strong> have been confirmed.</>
          )}
        </p>
      </div>

      {/* Order Info Summary Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xl text-left max-w-2xl mx-auto space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Order Reference</span>
            <div className="font-mono font-bold text-slate-900 text-sm">{order.orderId}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Tax Invoice</span>
            <div className="font-mono font-bold text-[#04433d] text-sm">{order.invoiceNo}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Amount Paid</span>
            <div className="font-black text-emerald-600 text-sm">₹{order.amount?.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {/* Tracking Preview */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center gap-4 text-xs text-slate-700">
          <div className="p-2.5 rounded-xl bg-[#04433d] text-white">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-slate-900">Courier Tracking Assigned</div>
            <div className="text-slate-500 font-mono text-[11px]">AWB: {order.trackingNo} (DTDC Express)</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 border border-slate-300"
          >
            <Printer className="w-4 h-4 text-[#04433d]" />
            <span>Print Official Invoice</span>
          </button>

          <button
            onClick={() => {
              setCurrentPage('dashboard');
              router.push('/dashboard');
            }}
            className="py-3 px-4 rounded-xl bg-[#04433d] hover:bg-[#065f57] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Open Associate Portal</span>
            <ArrowRight className="w-4 h-4 text-[#2dd4bf]" />
          </button>
        </div>

      </div>

      {/* Invoice Modal */}
      {showInvoiceModal && (
        <InvoiceModal order={order} onClose={() => setShowInvoiceModal(false)} />
      )}

    </div>
  );
};

export default OrderSuccessPage;
