'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  CreditCard,
  CheckCircle,
  Download,
  AlertCircle,
  Send,
  FileText,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  Receipt,
  Layers,
  Eye,
  X,
  RefreshCw,
  Loader2,
  CalendarClock
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { PayoutRequest, Order } from '../types';
import { TablePagination } from './TablePagination';

export const PayoutsView: React.FC = () => {
  const {
    orders,
    refreshOrders,
    setInvoiceOrder,
    payouts,
    isPayoutsLoading,
    refreshWithdrawals,
    approvePayout,
    markPayoutProcessed,
    rejectPayout,
    weeklyClosingPreview,
    refreshWeeklyClosingPreview,
    runSundayClosing,
    showToast
  } = useAdmin();

  useEffect(() => {
    void refreshWithdrawals();
    void refreshWeeklyClosingPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Primary Tab: 'user-payments' (Inflow from user orders/bills) vs 'associate-payouts' (Outflow withdrawals)
  const [mainTab, setMainTab] = useState<'user-payments' | 'associate-payouts'>(() => {
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      if (tabParam === 'payouts') return 'associate-payouts';
    }
    return 'user-payments';
  });

  // --- User Payments Ledger State ---
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userUnifiedFilter, setUserUnifiedFilter] = useState<string>('all');
  const [userCurrentPage, setUserCurrentPage] = useState<number>(1);
  const [userItemsPerPage, setUserItemsPerPage] = useState<number>(6);
  const userTableRef = useRef<HTMLDivElement>(null);

  // State for Customer & Order Detail Modal (Eye Button)
  const [viewingOrderInfo, setViewingOrderInfo] = useState<Order | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewingOrderInfo(null);
      }
    };
    if (viewingOrderInfo) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingOrderInfo]);

  useEffect(() => {
    if (userTableRef.current) {
      userTableRef.current.scrollLeft = 0;
    }
  }, [userCurrentPage]);

  // Tax and Billing Calculation Helper (aligned with GST Tax Invoice Slip)
  const getBillingDetails = (order: Order) => {
    const grossAmount = order.amount || 0;
    const taxableAmount =
      order.taxBreakdown?.taxableAmount || Math.round(grossAmount / 1.12);
    const totalGst = grossAmount - taxableAmount;
    const cgst = order.taxBreakdown?.cgst || Math.round(totalGst / 2);
    const sgst = order.taxBreakdown?.sgst || totalGst - cgst;
    return {
      taxableAmount,
      totalGst,
      cgst,
      sgst,
      grandTotal: grossAmount
    };
  };

  // Filtered User Payments
  const filteredUserPayments = useMemo(() => {
    const q = (userSearchTerm || '').toLowerCase().trim();
    return (orders || []).filter(o => {
      if (!o) return false;
      const matchesSearch =
        !q ||
        (o.invoiceNo || '').toLowerCase().includes(q) ||
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.name || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.phone || '').includes(q) ||
        (o.shippingAddress?.city || '').toLowerCase().includes(q) ||
        (o.trackingNo && o.trackingNo.toLowerCase().includes(q)) ||
        (o.paymentMethod || '').toLowerCase().includes(q);

      let matchesFilter = true;
      if (userUnifiedFilter === 'all' || userUnifiedFilter === 'ALL') {
        matchesFilter = true;
      } else if (userUnifiedFilter === 'STATUS_Paid') {
        matchesFilter = o.paymentStatus === 'Paid';
      } else if (userUnifiedFilter === 'STATUS_Pending') {
        matchesFilter = o.paymentStatus === 'Pending';
      } else if (userUnifiedFilter === 'STATUS_Refunded') {
        matchesFilter = o.paymentStatus === 'Refunded';
      }

      return matchesSearch && matchesFilter;
    });
  }, [orders, userSearchTerm, userUnifiedFilter]);

  const paginatedUserPayments = useMemo(() => {
    const start = (userCurrentPage - 1) * userItemsPerPage;
    return filteredUserPayments.slice(start, start + userItemsPerPage);
  }, [filteredUserPayments, userCurrentPage, userItemsPerPage]);

  // Summary Metrics for User Payments
  const totalUserRevenue = useMemo(() => {
    return (orders || [])
      .filter(o => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + (o.amount || 0), 0);
  }, [orders]);

  const totalUserGst = useMemo(() => {
    return (orders || [])
      .filter(o => o.paymentStatus === 'Paid')
      .reduce((sum, o) => {
        const { totalGst } = getBillingDetails(o);
        return sum + totalGst;
      }, 0);
  }, [orders]);

  const totalUserBV = useMemo(() => {
    return (orders || [])
      .filter(o => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + (o.bv || 0), 0);
  }, [orders]);

  const successfulPaymentsCount = useMemo(() => {
    return (orders || []).filter(o => o.paymentStatus === 'Paid').length;
  }, [orders]);

  // Export User Payments CSV
  const exportUserPaymentsCSV = () => {
    const headers = [
      'Invoice No',
      'Date & Time',
      'Order Ref ID',
      'Tracking AWB',
      'Customer Name',
      'Customer Phone',
      'Billed Address',
      'City',
      'State',
      'Pincode',
      'Items Purchased',
      'Quantity',
      'Credited BV',
      'Price (INR)',
      'CGST 6% (INR)',
      'SGST 6% (INR)',
      'Total GST 12% (INR)',
      'Grand Total Paid (INR)',
      'Payment Status',
      'Payment Method'
    ];

    const rows = filteredUserPayments.map(o => {
      const { taxableAmount, cgst, sgst, totalGst, grandTotal } = getBillingDetails(o);
      const itemsDesc = (o.items || [])
        .map(i => `${i.name} (x${i.quantity})`)
        .join('; ');
      const totalQty = (o.items || []).reduce((s, i) => s + (i.quantity || 1), 0);

      return [
        o.invoiceNo || 'N/A',
        `"${o.date || 'N/A'}"`,
        o.orderId || 'N/A',
        o.trackingNo || 'N/A',
        `"${o.shippingAddress?.name || 'N/A'}"`,
        `"${o.shippingAddress?.phone || 'N/A'}"`,
        `"${(o.shippingAddress?.address || '').replace(/"/g, '""')}"`,
        `"${o.shippingAddress?.city || 'N/A'}"`,
        `"${o.shippingAddress?.state || 'N/A'}"`,
        o.shippingAddress?.pincode || 'N/A',
        `"${itemsDesc.replace(/"/g, '""')}"`,
        totalQty,
        o.bv || 0,
        taxableAmount,
        cgst,
        sgst,
        totalGst,
        grandTotal,
        o.paymentStatus || 'Paid',
        `"${o.paymentMethod || 'Razorpay'}"`
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `SSH_User_Payments_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported User Payments Ledger CSV successfully!', 'success');
  };

  // --- Associate Payouts (Withdrawals) State ---
  const [payoutTab, setPayoutTab] = useState<'pending' | 'processed' | 'all'>('pending');
  const [selectedForUTR, setSelectedForUTR] = useState<PayoutRequest | null>(null);
  const [utrInput, setUtrInput] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processingPayoutId, setProcessingPayoutId] = useState<string | null>(null);
  const [selectedPayoutIds, setSelectedPayoutIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [isRunningClosing, setIsRunningClosing] = useState(false);
  const [payoutPage, setPayoutPage] = useState<number>(1);
  const [payoutItemsPerPage, setPayoutItemsPerPage] = useState<number>(6);
  const payoutTableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (payoutTableRef.current) {
      payoutTableRef.current.scrollLeft = 0;
    }
  }, [payoutPage]);

  const filteredPayouts = useMemo(() => {
    return payouts.filter(p => {
      if (payoutTab === 'pending') return p.status === 'Pending' || p.status === 'Approved';
      if (payoutTab === 'processed') return p.status === 'Processed';
      return true;
    });
  }, [payouts, payoutTab]);

  const paginatedPayouts = useMemo(() => {
    const start = (payoutPage - 1) * payoutItemsPerPage;
    return filteredPayouts.slice(start, start + payoutItemsPerPage);
  }, [filteredPayouts, payoutPage, payoutItemsPerPage]);

  const selectablePayoutIds = useMemo(() => {
    return paginatedPayouts.map(p => p.id);
  }, [paginatedPayouts]);

  const allVisibleSelected =
    selectablePayoutIds.length > 0 &&
    selectablePayoutIds.every(id => selectedPayoutIds.includes(id));

  const toggleSelectAllPayouts = () => {
    if (allVisibleSelected) {
      setSelectedPayoutIds(prev => prev.filter(id => !selectablePayoutIds.includes(id)));
    } else {
      setSelectedPayoutIds(prev => Array.from(new Set([...prev, ...selectablePayoutIds])));
    }
  };

  const toggleSelectPayout = (id: string) => {
    setSelectedPayoutIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = async () => {
    const pendingSelected = payouts.filter(
      p => selectedPayoutIds.includes(p.id) && p.status === 'Pending'
    );
    if (pendingSelected.length === 0) {
      showToast('Select at least one Pending payout to approve.', 'warning');
      return;
    }
    setIsBulkProcessing(true);
    try {
      for (const item of pendingSelected) {
        await approvePayout(item.id);
      }
      setSelectedPayoutIds([]);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkReject = async () => {
    const rejectableSelected = payouts.filter(
      p =>
        selectedPayoutIds.includes(p.id) &&
        (p.status === 'Pending' || p.status === 'Approved')
    );
    if (rejectableSelected.length === 0) {
      showToast('Select at least one Pending/Approved payout to reject.', 'warning');
      return;
    }
    setIsBulkProcessing(true);
    try {
      for (const item of rejectableSelected) {
        await rejectPayout(item.id, 'Bulk rejected by administrator');
      }
      setSelectedPayoutIds([]);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const { claimableCount, carriedForwardCount } = useMemo(() => {
    if (!weeklyClosingPreview?.breakdown || !Array.isArray(weeklyClosingPreview.breakdown)) {
      return {
        claimableCount: weeklyClosingPreview?.eligibleMembersCount ?? 0,
        carriedForwardCount: 0
      };
    }
    let claimable = 0;
    let carried = 0;
    weeklyClosingPreview.breakdown.forEach(item => {
      const amt = Number(item.amount) || 0;
      if (amt >= 1000) {
        claimable++;
      } else {
        carried++;
      }
    });
    return {
      claimableCount: claimable,
      carriedForwardCount: carried
    };
  }, [weeklyClosingPreview]);

  const handleUTRSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForUTR || processingPayoutId) return;
    setProcessingPayoutId(selectedForUTR.id);
    try {
      const ok = await markPayoutProcessed(selectedForUTR.id, utrInput || `UTR${Date.now()}`);
      if (ok) {
        setSelectedForUTR(null);
        setUtrInput('');
      }
    } finally {
      setProcessingPayoutId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId || processingPayoutId) return;
    setProcessingPayoutId(rejectId);
    try {
      const ok = await rejectPayout(rejectId, rejectReason || 'Bank account details mismatch');
      if (ok) {
        setRejectId(null);
        setRejectReason('');
      }
    } finally {
      setProcessingPayoutId(null);
    }
  };

  const handleApproveClaim = async (id: string) => {
    if (processingPayoutId) return;
    setProcessingPayoutId(id);
    try {
      await approvePayout(id);
    } finally {
      setProcessingPayoutId(null);
    }
  };

  const handleRunWeeklyClosing = async () => {
    if (isRunningClosing) return;
    setIsRunningClosing(true);
    try {
      const ok = await runSundayClosing();
      if (ok) {
        showToast(
          'Weekly closing completed! ' + claimableCount + ' members claimable (>= Rs 1,000), ' + carriedForwardCount + ' carried forward (< Rs 1,000).',
          'success'
        );
      }
    } finally {
      setIsRunningClosing(false);
    }
  };

  // Export Payouts CSV
  const exportPayoutsCSV = () => {
    const headers = [
      'Payout ID',
      'Associate ID',
      'Name',
      'Phone',
      'Mode',
      'Bank',
      'Account / UPI',
      'IFSC',
      'PAN',
      'Gross (INR)',
      'TDS 5%',
      'Admin 5%',
      'Net Payable',
      'Status',
      'UTR'
    ];
    const rows = payouts.map(p => [
      p.id,
      p.associateId,
      `"${p.associateName}"`,
      p.phone,
      p.withdrawalMode,
      `"${p.bankDetails.bankName || 'N/A'}"`,
      `"${p.withdrawalMode === 'UPI' ? p.bankDetails.upi : p.bankDetails.account}"`,
      p.bankDetails.ifsc || 'N/A',
      p.pan,
      p.amount,
      p.tdsDeduction,
      p.adminCharge,
      p.netPayable,
      p.status,
      p.utrNumber || 'N/A'
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `SSH_Payout_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported associate payouts ledger CSV successfully!', 'success');
  };

  const totalGrossPending = payouts
    .filter(p => p.status === 'Pending' || p.status === 'Approved')
    .reduce((s, p) => s + p.amount, 0);
  const totalNetPending = payouts
    .filter(p => p.status === 'Pending' || p.status === 'Approved')
    .reduce((s, p) => s + p.netPayable, 0);
  const totalProcessedAmount = payouts
    .filter(p => p.status === 'Processed')
    .reduce((s, p) => s + p.netPayable, 0);

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Overview Cards */}
      {mainTab === 'user-payments' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Inflow Collected
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-emerald-800 mt-2">
              ₹{totalUserRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Gross user payments across all checkout orders
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                GST Collected (12%)
              </span>
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-teal-800 mt-2">
              ₹{totalUserGst.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Central GST (6%) + State GST (6%) split
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                BV Credited to Users
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-indigo-800 mt-2">
              {totalUserBV.toLocaleString('en-IN')} BV
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Business volume points allocated to wallets
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Successful Payments
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {successfulPaymentsCount}
            </p>
            <p className="text-xs text-emerald-700 font-semibold mt-1">
              100% Verified Razorpay & UPI Settlements
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Payout Liability
            </span>
            <p className="text-2xl font-black text-amber-600 mt-2">
              ₹{totalNetPending.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Gross ₹{totalGrossPending.toLocaleString('en-IN')} (Net after applicable deductions)
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Disbursed (Life-to-Date)
            </span>
            <p className="text-2xl font-black text-emerald-700 mt-2">
              ₹{totalProcessedAmount.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Processed via Direct NEFT / IMPS / UPI
            </p>
          </div>
        </div>
      )}

      {/* Main Container Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        {/* Navigation & Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#04433d] shrink-0" />
              <span>
                {mainTab === 'user-payments'
                  ? 'User Payments & Billing Ledger'
                  : 'Associate Commission Payouts'}
              </span>
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {mainTab === 'user-payments'
                ? 'Live record of customer & associate checkout payments, tax breakdowns, and official GST tax invoices.'
                : 'Direct NEFT / IMPS / UPI disbursement ledger with automated 5% TDS and 5% admin charges.'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
            {/* Primary Sub-tab switcher */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/90 overflow-x-auto max-w-full no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  setMainTab('user-payments');
                  setUserCurrentPage(1);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${mainTab === 'user-payments'
                  ? 'bg-[#04433d] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" />
                <span>User Payments ({orders.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMainTab('associate-payouts');
                  setPayoutPage(1);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${mainTab === 'associate-payouts'
                  ? 'bg-[#04433d] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                <span>Associate Withdrawals ({payouts.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (mainTab === 'user-payments') {
                    void refreshOrders();
                  } else {
                    void Promise.all([refreshWithdrawals(), refreshWeeklyClosingPreview()]);
                  }
                }}
                disabled={isPayoutsLoading}
                className="p-2 text-slate-700 hover:text-[#04433d] bg-white hover:bg-teal-50 border border-slate-300 hover:border-teal-300 rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
                title="Sync Live Records"
              >
                <RefreshCw className={`w-4 h-4 ${isPayoutsLoading ? 'animate-spin text-[#0d9488]' : ''}`} />
              </button>

              {/* Export CSV Button */}
              <button
                type="button"
                onClick={mainTab === 'user-payments' ? exportUserPaymentsCSV : exportPayoutsCSV}
                className="px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 shadow-xs cursor-pointer flex items-center gap-1.5 transition-all whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: USER PAYMENTS LEDGER (Matches Official GST Bill)  */}
        {/* ======================================================== */}
        {mainTab === 'user-payments' && (
          <div className="space-y-4 pt-1 min-w-0 max-w-full">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearchTerm}
                  onChange={e => {
                    setUserSearchTerm(e.target.value);
                    setUserCurrentPage(1);
                  }}
                  placeholder="Search customer, phone, invoice, order ID..."
                  className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 outline-none transition-all shadow-xs"
                />
                {userSearchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserSearchTerm('');
                      setUserCurrentPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                {/* Single Master Unified Filter */}
                <select
                  value={userUnifiedFilter}
                  onChange={e => {
                    setUserUnifiedFilter(e.target.value);
                    setUserCurrentPage(1);
                  }}
                  className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] outline-none font-bold text-slate-700 cursor-pointer shadow-xs w-full sm:w-auto min-w-0 sm:min-w-[200px]"
                  title="Filter by Status"
                >
                  <option value="all">All Payments ({orders.length})</option>
                  <option value="STATUS_Paid">Paid (Success)</option>
                  <option value="STATUS_Pending">Pending</option>
                  <option value="STATUS_Refunded">Refunded</option>
                </select>

                {(userUnifiedFilter !== 'all' || userSearchTerm) && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserUnifiedFilter('all');
                      setUserSearchTerm('');
                      setUserCurrentPage(1);
                    }}
                    className="text-[11px] font-bold text-[#0d9488] hover:text-[#04433d] underline cursor-pointer whitespace-nowrap"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </div>

            {/* User Payments Table Container (Optimized for Laptop Screens) */}
            <div className="rounded-[10px] border border-slate-200/80 shadow-sm bg-white overflow-hidden w-full min-w-0 max-w-full">
              <div
                ref={userTableRef}
                className="table-responsive-sliding w-full min-w-0"
                style={{
                  overflowX: 'auto',
                  WebkitOverflowScrolling: 'touch',
                  display: 'block'
                }}
              >
                <table className="admin-table w-full min-w-[920px]">
                  <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-8 text-center whitespace-nowrap">#</th>
                      <th className="whitespace-nowrap">Date</th>
                      <th className="whitespace-nowrap">Customer</th>
                      <th className="whitespace-nowrap">Items Purchased</th>
                      <th className="text-right whitespace-nowrap">Price</th>
                      <th className="text-center whitespace-nowrap">GST (12%)</th>
                      <th className="text-right whitespace-nowrap">Grand Total</th>
                      <th className="text-center whitespace-nowrap">Payment Status</th>
                      <th className="text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-xs">
                    {paginatedUserPayments.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-400">
                          <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-semibold text-slate-600">
                            No user payment records found matching your filters
                          </p>
                        </td>
                      </tr>
                    ) : (
                      paginatedUserPayments.map((order, idx) => {
                        const { taxableAmount, totalGst, grandTotal } =
                          getBillingDetails(order);
                        const firstItem = order.items?.[0];
                        const totalQty = (order.items || []).reduce(
                          (acc, it) => acc + (it.quantity || 1),
                          0
                        );

                        return (
                          <tr
                            key={order.orderId || idx}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            {/* # Index */}
                            <td className="py-3 px-2 text-center text-slate-400 font-mono text-[11px] whitespace-nowrap">
                              {(userCurrentPage - 1) * userItemsPerPage + idx + 1}
                            </td>

                            {/* Date Only (Invoice No removed per requirement) */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="font-semibold text-slate-800 text-xs">
                                {order.date || 'Today'}
                              </span>
                            </td>

                            {/* Customer (Name only in 1 line, no number or address) */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="font-bold text-slate-900 text-xs">
                                {order.shippingAddress?.name || 'Direct Customer'}
                              </span>
                            </td>

                            {/* Items Purchased (Clean - BV removed) */}
                            <td className="py-3 px-3">
                              <p className="font-bold text-slate-800 text-xs leading-snug">
                                {firstItem?.name || 'Skyfee™ Health Pack'}
                              </p>
                              <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                                Total Qty: <strong className="text-slate-900 font-bold">{totalQty}</strong>
                              </p>
                            </td>

                            {/* Price */}
                            <td className="py-3 px-3 text-right font-bold text-slate-800 text-xs whitespace-nowrap">
                              ₹{taxableAmount.toLocaleString('en-IN')}
                            </td>

                            {/* GST 12% */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span className="font-bold text-slate-900 text-xs">
                                ₹{totalGst.toLocaleString('en-IN')}
                              </span>
                            </td>

                            {/* Grand Total */}
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <span className="font-black text-emerald-800 text-sm">
                                ₹{grandTotal.toLocaleString('en-IN')}
                              </span>
                            </td>

                            {/* Payment Status (Clean badge) */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span
                                className={`inline-block text-[9px] font-black px-2.5 py-0.5 rounded-full border ${order.paymentStatus === 'Paid'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : order.paymentStatus === 'Pending'
                                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                                    : 'bg-rose-100 text-rose-800 border-rose-300'
                                  }`}
                              >
                                {order.paymentStatus === 'Paid' ? 'PAID' : order.paymentStatus}
                              </span>
                            </td>

                            {/* Actions (Invoice Slip) */}
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5 ml-auto">
                                <button
                                  type="button"
                                  onClick={() => setInvoiceOrder(order)}
                                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                                  title="View & Print Official GST Tax Invoice Slip"
                                >
                                  <FileText className="w-3.5 h-3.5 text-teal-600" />
                                  <span>Bill</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination */}
              <TablePagination
                currentPage={userCurrentPage}
                setCurrentPage={setUserCurrentPage}
                itemsPerPage={userItemsPerPage}
                setItemsPerPage={setUserItemsPerPage}
                totalItems={filteredUserPayments.length}
                itemLabel="Payment Records"
              />
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: ASSOCIATE PAYOUTS (Withdrawal Claims)              */}
        {/* ======================================================== */}
        {mainTab === 'associate-payouts' && (
          <div className="space-y-4 pt-1">
            {/* Payout Tabs + Weekly Commission Closing Preview */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/90 overflow-x-auto max-w-full no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setPayoutTab('pending');
                    setPayoutPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${payoutTab === 'pending'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Pending (
                  {
                    payouts.filter(p => p.status === 'Pending' || p.status === 'Approved')
                      .length
                  }
                  )
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayoutTab('processed');
                    setPayoutPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${payoutTab === 'processed'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Processed ({payouts.filter(p => p.status === 'Processed').length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayoutTab('all');
                    setPayoutPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${payoutTab === 'all'
                    ? 'bg-[#04433d] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  All ({payouts.length})
                </button>
              </div>

              {/* Weekly Commission Closing Strip (GET /weekly-closing/preview & POST /weekly-closing/run) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 rounded-2xl bg-teal-50/80 border border-teal-200 text-xs">
                <div className="flex items-center gap-2 text-[#04433d] flex-wrap">
                  <CalendarClock className="w-4 h-4 text-[#0d9488] shrink-0" />
                  <span>
                    Weekly Closing Preview:{' '}
                    <strong>
                      ₹{Number(weeklyClosingPreview?.totalPayoutAmount ?? 0).toLocaleString('en-IN')}
                    </strong>{' '}
                    ({weeklyClosingPreview?.eligibleMembersCount ?? 0} members /{' '}
                    {weeklyClosingPreview?.eligibleCommissionsCount ?? 0} commissions)
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap ml-0 sm:ml-1 mt-1 sm:mt-0">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Claimable (≥ ₹1,000): {claimableCount}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      Carried Forward (&lt; ₹1,000): {carriedForwardCount}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isRunningClosing}
                  onClick={handleRunWeeklyClosing}
                  className="w-full sm:w-auto justify-center px-3.5 py-1.5 rounded-xl text-[11px] font-bold bg-[#04433d] hover:bg-[#065f56] text-white cursor-pointer disabled:opacity-60 flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                >
                  {isRunningClosing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isRunningClosing ? 'Executing...' : 'Run Weekly Closing'}</span>
                </button>
              </div>
            </div>

            {selectedPayoutIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-teal-50 border border-teal-200">
                <span className="text-xs font-bold text-teal-900">
                  {selectedPayoutIds.length} payout row(s) selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBulkProcessing}
                    onClick={handleBulkApprove}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#04433d] hover:bg-[#065f56] text-white cursor-pointer disabled:opacity-50"
                  >
                    {isBulkProcessing ? 'Processing...' : 'Approve Selected'}
                  </button>
                  <button
                    type="button"
                    disabled={isBulkProcessing}
                    onClick={handleBulkReject}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer disabled:opacity-50"
                  >
                    Reject Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPayoutIds([])}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-white border border-slate-200 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Payouts Table Container (Optimized for Laptop Screens) */}
            <div className="rounded-[10px] border border-slate-200/80 shadow-sm bg-white overflow-hidden w-full min-w-0 max-w-full">
              <div
                ref={payoutTableRef}
                className="table-responsive-sliding w-full min-w-0"
                style={{
                  overflowX: 'auto',
                  WebkitOverflowScrolling: 'touch',
                  display: 'block'
                }}
              >
                <table className="admin-table w-full min-w-[980px]">
                  <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-10 text-center whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAllPayouts}
                          aria-label="Select all payouts on page"
                          className="w-4 h-4 rounded border-slate-300 accent-teal-500 cursor-pointer"
                        />
                      </th>
                      <th className="w-14 text-center whitespace-nowrap">S.No</th>
                      <th className="whitespace-nowrap">Username</th>
                      <th className="whitespace-nowrap">Payment Method</th>
                      <th className="text-right whitespace-nowrap">Total Payout</th>
                      <th className="text-right whitespace-nowrap">Withdrawal</th>
                      <th className="text-right whitespace-nowrap">Balance Left</th>
                      <th className="text-right whitespace-nowrap">TDS Cutout (5%)</th>
                      <th className="text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-xs">
                    {paginatedPayouts.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-400">
                          <CreditCard className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-semibold text-slate-600">
                            No payout records found in this view
                          </p>
                        </td>
                      </tr>
                    ) : (
                      paginatedPayouts.map((p, idx) => {
                        const serialNo = (payoutPage - 1) * payoutItemsPerPage + idx + 1;
                        const totalPayout = p.totalPayout !== undefined ? p.totalPayout : p.amount;
                        const balanceLeft =
                          p.balanceLeft !== undefined
                            ? p.balanceLeft
                            : Math.max(0, totalPayout - p.amount);
                        const tdsCutout =
                          p.tdsCutout !== undefined
                            ? p.tdsCutout
                            : Number((totalPayout * 0.05).toFixed(2));
                        const isChecked = selectedPayoutIds.includes(p.id);

                        return (
                        <tr key={p.id} className={`hover:bg-slate-50/70 transition-colors ${isChecked ? 'bg-teal-50/40' : ''}`}>
                          {/* 1. Checkbox */}
                          <td className="py-3 px-2.5 text-center whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSelectPayout(p.id)}
                              aria-label={`Select payout ${p.id}`}
                              className="w-4 h-4 rounded border-slate-300 accent-[#0d9488] cursor-pointer"
                            />
                          </td>

                          {/* 2. Serial No */}
                          <td className="py-3 px-2.5 text-center font-mono text-xs font-bold text-slate-500 whitespace-nowrap">
                            {serialNo}
                          </td>

                          {/* 3. Username */}
                          <td className="py-3 px-2.5">
                            <p className="font-bold text-slate-900 text-xs">{p.associateName}</p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              {p.associateId} {p.phone ? `• ${p.phone}` : ''}
                            </p>
                          </td>

                          {/* 4. Payment Method */}
                          <td className="py-3 px-2.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-800">
                              {p.withdrawalMode}
                            </span>
                            <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                              {p.withdrawalMode === 'UPI'
                                ? p.bankDetails?.upi || p.bankDetails?.account
                                : `${p.bankDetails?.bankName || 'Bank'} • ${p.bankDetails?.account || ''}`}
                            </p>
                          </td>

                          {/* 5. Total Payout */}
                          <td className="py-3 px-2.5 text-right font-bold text-slate-900 text-xs whitespace-nowrap">
                            ₹{totalPayout.toLocaleString('en-IN')}
                          </td>

                          {/* 6. Withdrawal */}
                          <td className="py-3 px-2.5 text-right font-black text-emerald-700 text-xs whitespace-nowrap">
                            ₹{p.amount.toLocaleString('en-IN')}
                          </td>

                          {/* 7. Balance Left After Withdrawal */}
                          <td className="py-3 px-2.5 text-right font-bold text-slate-700 text-xs whitespace-nowrap">
                            ₹{balanceLeft.toLocaleString('en-IN')}
                          </td>

                          {/* 8. TDS Cutout (5% calculated from Total Payout) */}
                          <td className="py-3 px-2.5 text-right font-bold text-amber-700 text-xs whitespace-nowrap">
                            ₹{tdsCutout.toLocaleString('en-IN')}
                          </td>

                          {/* 9. Actions (Approve, Reject + Pay / Status) */}
                          <td className="py-3 px-2.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {p.status === 'Pending' && (
                                <button
                                  type="button"
                                  disabled={processingPayoutId === p.id}
                                  onClick={() => handleApproveClaim(p.id)}
                                  className="px-2.5 py-1 text-[11px] font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl cursor-pointer shadow-xs transition-all disabled:opacity-50"
                                >
                                  {processingPayoutId === p.id ? 'Approving...' : 'Approve'}
                                </button>
                              )}

                              {p.status === 'Approved' && (
                                <button
                                  type="button"
                                  disabled={processingPayoutId === p.id}
                                  onClick={() => {
                                    setSelectedForUTR(p);
                                    setUtrInput(`UTR${Date.now().toString().slice(-8)}`);
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center gap-1 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                                >
                                  <Send className="w-3 h-3 text-emerald-600" /> Pay
                                </button>
                              )}

                              {(p.status === 'Pending' || p.status === 'Approved') && (
                                <button
                                  type="button"
                                  disabled={processingPayoutId === p.id}
                                  onClick={() => setRejectId(p.id)}
                                  className="px-2.5 py-1 text-[11px] font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer shadow-xs transition-all disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              )}

                              {p.status === 'Processed' && (
                                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Settled
                                </span>
                              )}

                              {p.status === 'Rejected' && (
                                <span className="text-[11px] font-bold text-rose-600">
                                  Rejected
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination */}
              <TablePagination
                currentPage={payoutPage}
                setCurrentPage={setPayoutPage}
                itemsPerPage={payoutItemsPerPage}
                setItemsPerPage={setPayoutItemsPerPage}
                totalItems={filteredPayouts.length}
                itemLabel="Payout Claims"
              />
            </div>
          </div>
        )}
      </div>

      {/* UTR Settlement Modal */}
      {selectedForUTR && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-600" />
              Settle Payout Claim #{selectedForUTR.id}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Associate: <strong>{selectedForUTR.associateName}</strong> • Net Amount:{' '}
              <strong>₹{selectedForUTR.netPayable.toLocaleString('en-IN')}</strong>
            </p>

            <form onSubmit={handleUTRSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Bank Reference Number / IMPS UTR:
                </label>
                <input
                  type="text"
                  value={utrInput}
                  onChange={e => setUtrInput(e.target.value)}
                  placeholder="Enter Bank UTR (e.g. HDFC2411220912)"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={Boolean(processingPayoutId)}
                  onClick={() => setSelectedForUTR(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(processingPayoutId)}
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60"
                >
                  {processingPayoutId ? 'Processing...' : 'Confirm Bank Transfer Completed'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 text-rose-600">
              <AlertCircle className="w-5 h-5" />
              Reject Payout Claim #{rejectId}
            </h3>

            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Reason for Rejection:
                </label>
                <textarea
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="e.g. Bank Account IFSC mismatch or KYC document missing"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-rose-500 h-24"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={Boolean(processingPayoutId)}
                  onClick={() => setRejectId(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(processingPayoutId)}
                  className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60"
                >
                  {processingPayoutId ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Important Customer & Order Info Modal (Eye Button) */}
      {viewingOrderInfo && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingOrderInfo(null);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    Customer & Payment Details
                  </h3>
                  <p className="text-[11px] font-mono text-slate-500">
                    Order ID: <strong>{viewingOrderInfo.orderId}</strong>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full border ${viewingOrderInfo.paymentStatus === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                >
                  {viewingOrderInfo.paymentStatus === 'Paid' ? 'PAID' : viewingOrderInfo.paymentStatus}
                </span>
                <button
                  type="button"
                  onClick={() => setViewingOrderInfo(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content Details */}
            <div className="mt-4 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {/* Customer & Delivery Card */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Customer & Shipping Information
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Customer Name</span>
                    <strong className="text-slate-900 text-sm">
                      {viewingOrderInfo.shippingAddress?.name || 'Direct Customer'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Contact Phone</span>
                    <strong className="text-slate-900 font-mono">
                      {viewingOrderInfo.shippingAddress?.phone || 'N/A'}
                    </strong>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Delivery Address</span>
                    <p className="text-slate-700 leading-relaxed mt-0.5">
                      {viewingOrderInfo.shippingAddress?.address || 'N/A'},{' '}
                      {viewingOrderInfo.shippingAddress?.city}, {viewingOrderInfo.shippingAddress?.state} -{' '}
                      {viewingOrderInfo.shippingAddress?.pincode}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment & Invoice Overview */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Payment & Invoice Information
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Invoice No</span>
                    <strong className="font-mono text-slate-900 text-[11px] bg-white px-1.5 py-0.5 rounded border border-slate-200 inline-block mt-0.5">
                      {viewingOrderInfo.invoiceNo || 'INV-PENDING'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Payment Mode</span>
                    <strong className="text-slate-900 block mt-0.5">
                      {viewingOrderInfo.paymentMethod || 'Online'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Date & Time</span>
                    <strong className="text-slate-900 block mt-0.5">
                      {viewingOrderInfo.date || 'Today'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="rounded-2xl border border-slate-200/80 overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Purchased Items ({viewingOrderInfo.items?.length || 0})
                </div>
                <div className="divide-y divide-slate-100">
                  {viewingOrderInfo.items?.map((item, i) => (
                    <div key={i} className="p-3 flex items-center justify-between text-xs bg-white">
                      <div>
                        <strong className="text-slate-900 block">{item.name}</strong>
                        <span className="text-[10px] text-slate-500">Qty: {item.quantity}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">₹{item.price} each</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing Summary */}
              {(() => {
                const { taxableAmount, totalGst, grandTotal } = getBillingDetails(viewingOrderInfo);
                return (
                  <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-200/80 text-xs space-y-1.5">
                    <div className="flex justify-between text-slate-600">
                      <span>Price:</span>
                      <strong className="font-mono text-slate-800">₹{taxableAmount.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (12%):</span>
                      <strong className="font-mono text-slate-800">₹{totalGst.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between text-slate-900 font-black text-sm pt-2 border-t border-teal-200">
                      <span>Grand Total:</span>
                      <span className="text-emerald-800 text-base">₹{grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Actions Footer */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setViewingOrderInfo(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetOrder = viewingOrderInfo;
                  setViewingOrderInfo(null);
                  setInvoiceOrder(targetOrder);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#04433d] hover:bg-[#033631] rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Full Invoice Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
