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
  Eye,
  X,
  RefreshCw,
  Loader2,
  CalendarClock
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { PayoutRequest, Order } from '../types';
import { TablePagination } from './TablePagination';
import { CustomSelect } from './CustomSelect';
import { launchRazorpayCheckout } from '../services/razorpayClient';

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
    showToast,
    t,
    tr
  } = useAdmin();

  // Primary Tab: 'user-payments' (Inflow from user orders/bills) vs 'associate-payouts' (Outflow withdrawals)
  const [mainTab, setMainTab] = useState<'user-payments' | 'associate-payouts'>('user-payments');

  // --- User Payments Ledger State ---
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userUnifiedFilter, setUserUnifiedFilter] = useState<string>('all');
  const [userCurrentPage, setUserCurrentPage] = useState<number>(1);
  const [userItemsPerPage, setUserItemsPerPage] = useState<number>(10);
  const userTableRef = useRef<HTMLDivElement>(null);

  // State for Customer & Order Detail Modal (Eye Button)
  const [viewingOrderInfo, setViewingOrderInfo] = useState<Order | null>(null);
  const [viewingPayout, setViewingPayout] = useState<PayoutRequest | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewingOrderInfo(null);
        setViewingPayout(null);
      }
    };
    if (viewingOrderInfo || viewingPayout) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingOrderInfo, viewingPayout]);

  useEffect(() => {
    if (userTableRef.current) {
      userTableRef.current.scrollLeft = 0;
    }
  }, [userCurrentPage]);

  // Billing Calculation Helper (0% GST)
  const getBillingDetails = (order: Order) => {
    const grossAmount = order.amount || 0;
    return {
      taxableAmount: grossAmount,
      totalGst: 0,
      cgst: 0,
      sgst: 0,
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
      'Grand Total Paid (INR)',
      'Payment Status',
      'Payment Method'
    ];

    const rows = filteredUserPayments.map(o => {
      const { grandTotal } = getBillingDetails(o);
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
        grandTotal,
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
      `FLT_User_Payments_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported User Payments Ledger CSV successfully!', 'success');
  };

  // --- Associate Payouts (Withdrawals) State ---
  const [payoutTab, setPayoutTab] = useState<'pending' | 'approved' | 'processed' | 'all'>('pending');
  const [selectedForUTR, setSelectedForUTR] = useState<PayoutRequest | null>(null);
  const [payMethod, setPayMethod] = useState<'RAZORPAY' | 'UTR'>('RAZORPAY');
  const [isLaunchingRazorpay, setIsLaunchingRazorpay] = useState(false);
  const [razorpayPayError, setRazorpayPayError] = useState('');
  const [utrInput, setUtrInput] = useState('');
  const [utrError, setUtrError] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [processingPayoutId, setProcessingPayoutId] = useState<string | null>(null);
  const [selectedPayoutIds, setSelectedPayoutIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [isRunningClosing, setIsRunningClosing] = useState(false);
  const [payoutPage, setPayoutPage] = useState<number>(1);
  const [payoutItemsPerPage, setPayoutItemsPerPage] = useState<number>(10);
  const payoutTableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (payoutTableRef.current) {
      payoutTableRef.current.scrollLeft = 0;
    }
  }, [payoutPage]);

  const filteredPayouts = useMemo(() => {
    return payouts.filter(p => {
      if (payoutTab === 'pending') return p.status === 'Pending';
      if (payoutTab === 'approved') return p.status === 'Approved';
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
      p => selectedPayoutIds.includes(p.id) && p.status === 'Pending'
    );
    if (rejectableSelected.length === 0) {
      showToast('Select at least one Pending payout to reject.', 'warning');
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

  const finalizePaidView = (paidId: string) => {
    setSelectedForUTR(null);
    setUtrInput('');
    setUtrError('');
    setRazorpayPayError('');
    if (payoutTab === 'approved' || payoutTab === 'pending') {
      const targetStatus = payoutTab === 'approved' ? 'Approved' : 'Pending';
      const hasOtherInTab = payouts.some(
        p => p.id !== paidId && p.status === targetStatus
      );
      if (!hasOtherInTab) {
        setPayoutTab('processed');
        setPayoutPage(1);
      }
    }
  };

  const getPayoutTdsAndNet = (p: PayoutRequest) => {
    const tds =
      p.tdsDeduction > 0
        ? p.tdsDeduction
        : p.amount > 0
          ? Number((p.amount * 0.05).toFixed(2))
          : 0;
    const net =
      p.netPayable > 0 && !(p.tdsDeduction === 0 && p.netPayable >= p.amount && tds > 0)
        ? p.netPayable
        : Math.max(0, Number((p.amount - tds - (p.adminCharge || 0)).toFixed(2)));
    return { tds, net };
  };

  const handleRazorpayPayout = async () => {
    if (!selectedForUTR || processingPayoutId || isLaunchingRazorpay) return;
    const payoutTarget = selectedForUTR;
    const { net: settleAmount } = getPayoutTdsAndNet(payoutTarget);

    setRazorpayPayError('');
    setIsLaunchingRazorpay(true);
    try {
      await launchRazorpayCheckout({
        amount: Math.max(1, settleAmount),
        description: `Payout #${payoutTarget.id} — ${payoutTarget.associateName} (${payoutTarget.associateId})`,
        customerName: payoutTarget.associateName,
        customerPhone: payoutTarget.phone,
        onSuccess: async ({ orderId, paymentId }) => {
          setProcessingPayoutId(payoutTarget.id);
          try {
            const ok = await markPayoutProcessed(
              payoutTarget.id,
              paymentId,
              `Settled via Razorpay (Order: ${orderId})`,
              {
                paymentMode: 'RAZORPAY',
                razorpayOrderId: orderId,
                razorpayPaymentId: paymentId
              }
            );
            if (ok) {
              finalizePaidView(payoutTarget.id);
            }
          } finally {
            setProcessingPayoutId(null);
            setIsLaunchingRazorpay(false);
          }
        },
        onError: (message) => {
          setRazorpayPayError(message);
          setIsLaunchingRazorpay(false);
        },
        onDismiss: () => {
          setIsLaunchingRazorpay(false);
        }
      });
    } catch (err: unknown) {
      setRazorpayPayError(err instanceof Error ? err.message : 'Unable to start Razorpay checkout.');
      setIsLaunchingRazorpay(false);
    }
  };

  const handleUTRSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForUTR || processingPayoutId) return;
    if (!utrInput.trim()) {
      setUtrError('Bank Reference Number / IMPS UTR is required.');
      return;
    }
    setUtrError('');
    const paidId = selectedForUTR.id;
    const mode = selectedForUTR.withdrawalMode || 'NEFT';
    setProcessingPayoutId(paidId);
    try {
      const ok = await markPayoutProcessed(paidId, utrInput || `UTR${Date.now()}`, undefined, {
        paymentMode: mode
      });
      if (ok) {
        finalizePaidView(paidId);
      }
    } finally {
      setProcessingPayoutId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId || processingPayoutId) return;
    if (!rejectReason.trim()) {
      setRejectError('Please enter a reason for rejection.');
      return;
    }
    setRejectError('');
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
      const ok = await approvePayout(id);
      if (ok && payoutTab === 'pending') {
        const hasOtherPending = payouts.some(p => p.id !== id && p.status === 'Pending');
        if (!hasOtherPending) {
          setPayoutTab('approved');
          setPayoutPage(1);
        }
      }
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
      `FLT_Payout_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('payments.totalInflow')}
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
                {t('payments.successful')}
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
              <CreditCard className="w-5 h-5 text-[#0c4a6e] shrink-0" />
              <span>
                {mainTab === 'user-payments'
                  ? t('payments.userTitle')
                  : t('payments.withdrawalsTitle')}
              </span>
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {mainTab === 'user-payments'
                ? t('payments.userSubtitle')
                : t('payments.withdrawalsSubtitle')}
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
                  ? 'bg-[#0c4a6e] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" />
                <span>{t('payments.userTab')} ({orders.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMainTab('associate-payouts');
                  setPayoutPage(1);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${mainTab === 'associate-payouts'
                  ? 'bg-[#0c4a6e] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                <span>{t('payments.withdrawalsTab')} ({payouts.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Export CSV Button */}
              <button
                type="button"
                onClick={mainTab === 'user-payments' ? exportUserPaymentsCSV : exportPayoutsCSV}
                className="px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 shadow-xs cursor-pointer flex items-center gap-1.5 transition-all whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#0c4a6e] shrink-0" />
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
                  placeholder={t('payments.searchPlaceholder')}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 outline-none transition-all shadow-xs"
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
                <CustomSelect
                  value={userUnifiedFilter}
                  onChange={(val) => {
                    setUserUnifiedFilter(val);
                    setUserCurrentPage(1);
                  }}
                  title="Filter by Status"
                  className="w-full sm:w-auto sm:min-w-[200px]"
                  options={[
                    { value: 'all', label: `${t('payments.allPayments')} (${orders.length})` },
                    { value: 'STATUS_Paid', label: t('payments.paidSuccess') },
                    { value: 'STATUS_Pending', label: t('common.pending') },
                    { value: 'STATUS_Refunded', label: t('payments.refunded') }
                  ]}
                />
              </div>
            </div>

            {/* User Payments Table Container (Optimized for Laptop Screens) */}
            <div className="rounded-xl border border-slate-300 shadow-sm bg-white overflow-hidden w-full min-w-0 max-w-full">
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
                  <thead className="bg-[#0c4a6e] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-12 text-center whitespace-nowrap">{tr('SR. NO')}</th>
                      <th className="whitespace-nowrap">{t('payments.colDate')}</th>
                      <th className="whitespace-nowrap">{t('payments.colCustomer')}</th>
                      <th className="whitespace-nowrap">{t('payments.colItems')}</th>
                      <th className="text-right whitespace-nowrap">{t('payments.colPrice')}</th>
                      <th className="text-right whitespace-nowrap">{t('payments.colGrandTotal')}</th>
                      <th className="text-center whitespace-nowrap">{t('payments.colPaymentStatus')}</th>
                      <th className="text-right whitespace-nowrap">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-xs">
                    {paginatedUserPayments.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400">
                          <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-semibold text-slate-600">
                            No user payment records found matching your filters
                          </p>
                        </td>
                      </tr>
                    ) : (
                      paginatedUserPayments.map((order, idx) => {
                        const { grandTotal } = getBillingDetails(order);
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
                              ₹{grandTotal.toLocaleString('en-IN')}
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
                                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 cursor-pointer flex items-center gap-1 shadow-2xs transition-all"
                                  title="View & Print Official GST Tax Invoice Slip"
                                >
                                  <FileText className="w-3.5 h-3.5 text-sky-600" />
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
                    ? 'bg-[#0c4a6e] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {tr('Pending')} ({payouts.filter(p => p.status === 'Pending').length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayoutTab('approved');
                    setPayoutPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${payoutTab === 'approved'
                    ? 'bg-[#0c4a6e] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {tr('Approved')} ({payouts.filter(p => p.status === 'Approved').length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayoutTab('processed');
                    setPayoutPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${payoutTab === 'processed'
                    ? 'bg-[#0c4a6e] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {tr('Paid')} ({payouts.filter(p => p.status === 'Processed').length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayoutTab('all');
                    setPayoutPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${payoutTab === 'all'
                    ? 'bg-[#0c4a6e] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {tr('All')} ({payouts.length})
                </button>
              </div>
            </div>

            {selectedPayoutIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-200">
                <span className="text-xs font-bold text-sky-900">
                  {selectedPayoutIds.length} payout row(s) selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBulkProcessing}
                    onClick={handleBulkApprove}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white cursor-pointer disabled:opacity-50"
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
            <div className="rounded-xl border border-slate-300 shadow-sm bg-white overflow-hidden w-full min-w-0 max-w-full">
              <div
                ref={payoutTableRef}
                className="table-responsive-sliding w-full min-w-0"
                style={{
                  overflowX: 'auto',
                  WebkitOverflowScrolling: 'touch',
                  display: 'block'
                }}
              >
                <table className="admin-table w-full min-w-[1140px]">
                  <thead className="bg-[#0c4a6e] text-white uppercase text-[11px] font-bold tracking-wider">
                    <tr>
                      <th className="w-10 text-center whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAllPayouts}
                          aria-label="Select all payouts on page"
                          className="w-4 h-4 rounded border-slate-300 accent-sky-500 cursor-pointer"
                        />
                      </th>
                      <th className="w-14 text-center whitespace-nowrap">{tr('SR. NO')}</th>
                      <th className="whitespace-nowrap">{tr('Associate Details')}</th>
                      <th className="whitespace-nowrap">{tr('Bank / Payment Details')}</th>
                      <th className="text-right whitespace-nowrap">{tr('Total Payout')}</th>
                      <th className="text-right whitespace-nowrap">{tr('Withdrawal')}</th>
                      <th className="text-right whitespace-nowrap">{tr('Balance Left')}</th>
                      <th className="text-right whitespace-nowrap">{tr('TDS (5%)')}</th>
                      <th className="text-right whitespace-nowrap">{tr('Net Payable')}</th>
                      <th className="text-center whitespace-nowrap">{tr('Status')}</th>
                      <th className="text-center whitespace-nowrap">{tr('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="font-medium text-xs">
                    {paginatedPayouts.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="p-8 text-center text-slate-400">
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
                        const { tds: tdsCutout, net: netPayable } = getPayoutTdsAndNet(p);
                        const hasBankName = Boolean(p.bankDetails?.bankName);
                        const hasAccount = Boolean(p.bankDetails?.account);
                        const hasIfsc = Boolean(p.bankDetails?.ifsc);
                        const hasUpi = Boolean(p.bankDetails?.upi);
                        const isChecked = selectedPayoutIds.includes(p.id);

                        return (
                        <tr key={p.id} className={`transition-colors ${isChecked ? '!bg-sky-50/70' : ''}`}>
                          {/* 1. Checkbox */}
                          <td className="py-3 px-2.5 text-center whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSelectPayout(p.id)}
                              aria-label={`Select payout ${p.id}`}
                              className="w-4 h-4 rounded border-slate-300 accent-[#0c4a6e] cursor-pointer"
                            />
                          </td>

                          {/* 2. Serial No */}
                          <td className="py-3 px-2.5 text-center font-mono text-xs font-bold text-slate-600 whitespace-nowrap">
                            {serialNo}
                          </td>

                          {/* 3. Associate Details */}
                          <td className="py-3 px-3 min-w-[175px]">
                            <p className="font-bold text-slate-900 text-xs">{p.associateName}</p>
                            <p className="text-[11px] text-slate-600 font-mono mt-0.5">
                              {p.associateId}{p.phone ? ` • ${p.phone}` : ''}
                            </p>
                            {p.requestDate && (
                              <p className="text-[10px] text-slate-400 mt-0.5">Req: {p.requestDate}</p>
                            )}
                          </td>

                          {/* 4. Bank / Payment Method Details */}
                          <td className="py-3 px-3 min-w-[205px]">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-300 text-[10px] font-bold text-slate-800">
                                {p.withdrawalMode}
                              </span>
                              {hasBankName && (
                                <span className="text-xs font-bold text-slate-800 truncate max-w-[140px]">
                                  {p.bankDetails.bankName}
                                </span>
                              )}
                            </div>
                            {hasUpi ? (
                              <p className="text-[11px] font-mono text-sky-700 mt-1">
                                UPI: {p.bankDetails.upi}
                              </p>
                            ) : hasAccount || hasIfsc ? (
                              <div className="text-[11px] font-mono text-slate-600 mt-1 space-y-0.5">
                                {hasAccount && <p>A/C: {p.bankDetails.account}</p>}
                                {hasIfsc && <p className="text-[10px] text-slate-500">IFSC: {p.bankDetails.ifsc}</p>}
                              </div>
                            ) : (
                              <p className="text-[11px] text-amber-700 font-semibold mt-1">
                                Bank details not provided
                              </p>
                            )}
                          </td>

                          {/* 5. Total Payout */}
                          <td className="py-3 px-3 text-right font-bold text-slate-900 text-xs whitespace-nowrap">
                            ₹{totalPayout.toLocaleString('en-IN')}
                          </td>

                          {/* 6. Withdrawal */}
                          <td className="py-3 px-3 text-right font-black text-sky-800 text-xs whitespace-nowrap">
                            ₹{p.amount.toLocaleString('en-IN')}
                          </td>

                          {/* 7. Balance Left After Withdrawal */}
                          <td className="py-3 px-3 text-right font-bold text-slate-700 text-xs whitespace-nowrap">
                            ₹{balanceLeft.toLocaleString('en-IN')}
                          </td>

                          {/* 8. TDS Cutout (5%) */}
                          <td className="py-3 px-3 text-right font-bold text-amber-700 text-xs whitespace-nowrap">
                            ₹{tdsCutout.toLocaleString('en-IN')}
                          </td>

                          {/* 9. Net Payable */}
                          <td className="py-3 px-3 text-right font-black text-emerald-700 text-xs whitespace-nowrap">
                            ₹{netPayable.toLocaleString('en-IN')}
                          </td>

                          {/* 10. Status */}
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            {p.status === 'Pending' && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                {tr('Pending')}
                              </span>
                            )}
                            {p.status === 'Approved' && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                                {tr('Approved')}
                              </span>
                            )}
                            {p.status === 'Processed' && (
                              <div className="inline-flex flex-col items-center gap-0.5">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle className="w-3 h-3" /> {tr('Paid')}
                                </span>
                                {p.utrNumber && (
                                  <span className="text-[10px] font-mono text-slate-500">
                                    {p.utrNumber}
                                  </span>
                                )}
                              </div>
                            )}
                            {p.status === 'Rejected' && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                {tr('Rejected')}
                              </span>
                            )}
                          </td>

                          {/* 11. Actions: Pending -> Approve & Reject | Approved -> Pay only | Processed -> Paid */}
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {p.status === 'Pending' && (
                                <>
                                  <button
                                    type="button"
                                    disabled={processingPayoutId === p.id}
                                    onClick={() => handleApproveClaim(p.id)}
                                    className="px-3 py-1.5 text-[11px] font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-xl cursor-pointer shadow-xs transition-all disabled:opacity-50"
                                  >
                                    {processingPayoutId === p.id ? tr('Approving...') : tr('Approve')}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={processingPayoutId === p.id}
                                    onClick={() => setRejectId(p.id)}
                                    className="px-3 py-1.5 text-[11px] font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded-xl cursor-pointer shadow-xs transition-all disabled:opacity-50"
                                  >
                                    {tr('Reject')}
                                  </button>
                                </>
                              )}

                              {p.status === 'Approved' && (
                                <button
                                  type="button"
                                  disabled={processingPayoutId === p.id}
                                  onClick={() => {
                                    setSelectedForUTR(p);
                                    setPayMethod('RAZORPAY');
                                    setRazorpayPayError('');
                                    setUtrError('');
                                    setUtrInput(`UTR${Date.now().toString().slice(-8)}`);
                                  }}
                                  className="px-3.5 py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 border border-emerald-700 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                                >
                                  <Send className="w-3 h-3" /> {tr('Pay')}
                                </button>
                              )}

                              {p.status === 'Processed' && (
                                <button
                                  type="button"
                                  onClick={() => setViewingPayout(p)}
                                  className="px-3 py-1.5 text-[11px] font-bold text-[#0c4a6e] bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                                  title="View transaction & settlement details"
                                >
                                  <Eye className="w-3.5 h-3.5" /> {tr('View')}
                                </button>
                              )}

                              {p.status === 'Rejected' && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200">
                                  {tr('Rejected')}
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

      {/* Settle Payout Modal (Razorpay or Manual UTR) */}
      {selectedForUTR && (() => {
        const { tds: modalTds, net: modalNet } = getPayoutTdsAndNet(selectedForUTR);
        const isModalBusy = Boolean(processingPayoutId) || isLaunchingRazorpay;

        return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Send className="w-5 h-5 text-emerald-600" />
                  Pay Withdrawal Claim #{selectedForUTR.id}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Associate: <strong>{selectedForUTR.associateName}</strong> ({selectedForUTR.associateId})
                </p>
              </div>
              <button
                type="button"
                disabled={isModalBusy}
                onClick={() => { setSelectedForUTR(null); setUtrError(''); setRazorpayPayError(''); }}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer disabled:opacity-50"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Payout & Bank Summary */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Bank Account:</span>
                <strong className="text-slate-800 text-right">
                  {selectedForUTR.bankDetails?.bankName || 'N/A'}{' '}
                  {selectedForUTR.bankDetails?.account ? `• ${selectedForUTR.bankDetails.account}` : ''}
                </strong>
              </div>
              {selectedForUTR.bankDetails?.ifsc && (
                <div className="flex justify-between">
                  <span className="text-slate-500">IFSC:</span>
                  <strong className="font-mono text-slate-800">{selectedForUTR.bankDetails.ifsc}</strong>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Gross Withdrawal / 5% TDS:</span>
                <span className="font-mono text-slate-700">
                  ₹{selectedForUTR.amount.toLocaleString('en-IN')} / -₹{modalTds.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200">
                <span className="font-bold text-slate-800">Net Payable:</span>
                <strong className="text-sm font-black text-emerald-700">
                  ₹{modalNet.toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            {/* Payment Method Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                disabled={isModalBusy}
                onClick={() => { setPayMethod('RAZORPAY'); setUtrError(''); setRazorpayPayError(''); }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  payMethod === 'RAZORPAY'
                    ? 'bg-[#0c4a6e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Razorpay Checkout
              </button>
              <button
                type="button"
                disabled={isModalBusy}
                onClick={() => { setPayMethod('UTR'); setUtrError(''); setRazorpayPayError(''); }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  payMethod === 'UTR'
                    ? 'bg-[#0c4a6e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Manual Bank UTR
              </button>
            </div>

            {payMethod === 'RAZORPAY' ? (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900">
                  Opens <strong>Razorpay Checkout</strong> for <strong>₹{modalNet.toLocaleString('en-IN')}</strong>. Once verified, this claim is automatically marked <strong>Paid</strong> with the Razorpay Payment ID.
                </div>

                {razorpayPayError && (
                  <p className="text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    {razorpayPayError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isModalBusy}
                    onClick={() => { setSelectedForUTR(null); setRazorpayPayError(''); }}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isModalBusy}
                    onClick={handleRazorpayPayout}
                    className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-2"
                  >
                    {isModalBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {isLaunchingRazorpay
                        ? 'Opening Razorpay...'
                        : processingPayoutId
                        ? 'Marking Paid...'
                        : `Pay ₹${modalNet.toLocaleString('en-IN')} via Razorpay`}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUTRSubmit} noValidate className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Bank Reference Number / IMPS UTR:
                  </label>
                  <input
                    type="text"
                    value={utrInput}
                    onChange={e => { setUtrInput(e.target.value); setUtrError(''); }}
                    placeholder="Enter Bank UTR (e.g. HDFC2411220912)"
                    className={`w-full px-3 py-2 text-sm font-mono border rounded-xl focus:border-[#0c4a6e] focus:outline-none ${utrError ? 'border-rose-500 bg-rose-50/40' : 'border-slate-200 bg-slate-50'}`}
                  />
                  {utrError && <p className="text-[11px] font-semibold text-rose-600 mt-1">{utrError}</p>}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isModalBusy}
                    onClick={() => { setSelectedForUTR(null); setUtrError(''); }}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isModalBusy}
                    className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {processingPayoutId ? 'Processing...' : 'Confirm Bank Transfer Completed'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
        );
      })()}

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 text-rose-600">
              <AlertCircle className="w-5 h-5" />
              Reject Payout Claim #{rejectId}
            </h3>

            <form onSubmit={handleRejectSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Reason for Rejection:
                </label>
                <textarea
                  value={rejectReason}
                  onChange={e => { setRejectReason(e.target.value); setRejectError(''); }}
                  placeholder="e.g. Bank Account IFSC mismatch or KYC document missing"
                  className={`w-full px-3 py-2 text-sm border rounded-xl focus:border-rose-500 focus:outline-none h-24 ${rejectError ? 'border-rose-500 bg-rose-50/40' : 'border-slate-200 bg-slate-50'}`}
                />
                {rejectError && <p className="text-[11px] font-semibold text-rose-600 mt-1">{rejectError}</p>}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={Boolean(processingPayoutId)}
                  onClick={() => { setRejectId(null); setRejectError(''); }}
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
                <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center font-bold">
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
                const { grandTotal } = getBillingDetails(viewingOrderInfo);
                return (
                  <div className="p-4 bg-sky-50/60 rounded-2xl border border-sky-200/80 text-xs space-y-1.5">
                    <div className="flex justify-between text-slate-600">
                      <span>Price:</span>
                      <strong className="font-mono text-slate-800">₹{grandTotal.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between text-slate-900 font-black text-sm pt-2 border-t border-sky-200">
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
                className="px-4 py-2 text-xs font-bold text-white bg-[#0c4a6e] hover:bg-[#082f49] rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Full Invoice Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Transaction Details Modal for Paid Withdrawals */}
      {viewingPayout && (() => {
        const { tds: paidTds, net: paidNet } = getPayoutTdsAndNet(viewingPayout);
        return (
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) setViewingPayout(null);
            }}
          >
            <div
              className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-emerald-600" />
                    <span>Payout Transaction Details</span>
                  </h3>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    Claim #{viewingPayout.id} • {viewingPayout.associateName} ({viewingPayout.associateId})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingPayout(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Status</span>
                  <span className="inline-flex items-center gap-1 text-sm font-black text-emerald-800 mt-0.5">
                    <CheckCircle className="w-4 h-4" /> Paid
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Payment Mode</span>
                  <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                    {viewingPayout.paymentMode || viewingPayout.withdrawalMode || 'NEFT'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">UTR / Payment Reference:</span>
                  <strong className="font-mono text-slate-900">{viewingPayout.utrNumber || 'N/A'}</strong>
                </div>
                {viewingPayout.razorpayPaymentId && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Razorpay Payment ID:</span>
                    <strong className="font-mono text-slate-900">{viewingPayout.razorpayPaymentId}</strong>
                  </div>
                )}
                {viewingPayout.razorpayOrderId && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Razorpay Order ID:</span>
                    <strong className="font-mono text-slate-900">{viewingPayout.razorpayOrderId}</strong>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Requested Date:</span>
                  <span className="font-medium text-slate-800">{viewingPayout.requestDate || '—'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Processed / Paid Date:</span>
                  <span className="font-medium text-slate-800">{viewingPayout.processedDate || '—'}</span>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
                  <span className="text-slate-500">Bank Account:</span>
                  <strong className="text-slate-800 text-right">
                    {viewingPayout.bankDetails?.bankName || 'N/A'}
                    {viewingPayout.bankDetails?.account ? ` • ${viewingPayout.bankDetails.account}` : ''}
                  </strong>
                </div>
                {viewingPayout.bankDetails?.ifsc && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">IFSC Code:</span>
                    <strong className="font-mono text-slate-800">{viewingPayout.bankDetails.ifsc}</strong>
                  </div>
                )}
                {viewingPayout.bankDetails?.upi && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">UPI ID:</span>
                    <strong className="font-mono text-sky-700">{viewingPayout.bankDetails.upi}</strong>
                  </div>
                )}
                {viewingPayout.phone && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Associate Mobile:</span>
                    <strong className="font-mono text-slate-800">{viewingPayout.phone}</strong>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Gross Withdrawal Amount:</span>
                  <strong className="font-mono text-slate-900">₹{viewingPayout.amount.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between text-amber-800">
                  <span>TDS Deducted (5%):</span>
                  <strong className="font-mono">-₹{paidTds.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between pt-2 border-t border-emerald-200 text-sm font-black text-emerald-900">
                  <span>Net Paid Amount:</span>
                  <span className="font-mono">₹{paidNet.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setViewingPayout(null)}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0c4a6e] hover:bg-[#082f49] rounded-xl cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
