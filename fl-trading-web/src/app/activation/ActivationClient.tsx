'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Lock,
  Unlock,
  Package,
  QrCode,
  Building2,
  CreditCard,
  Smartphone,
  Check,
  Copy,
  RefreshCw,
  Award,
  Layers,
  Wallet,
  Gift,
  CheckCheck,
  Truck,
  Phone,
  FileText,
  Users,
  ShoppingBag,
  Hourglass,
  BadgeCheck,
  Calendar,
  HelpCircle,
  Send
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  OFFICIAL_ACTIVATION_KIT,
  createActivationOrder,
  submitPaymentProof,
  activationService
} from '@/services/activationService';
import { activationService as activationApiService } from '@/services/activation';
import { getAccountStatusMeta } from '@/services/memberAccessService';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

export default function ActivationPage() {
  const { user, accountStatus, updateAccountStatus, setCurrentPage, showToast, triggerConfetti, starterProduct, companyInfo } = useApp();
  const brandName = companyInfo.name || 'FL Trading.co';
  const supportPhone = companyInfo.supportPhone || '+91 6284834343';
  const supportPhone2 = companyInfo.supportPhone2?.trim() || '';
  const supportEmail = companyInfo.supportEmail || 'support@fltrading.in';
  const kitName = starterProduct?.name || OFFICIAL_ACTIVATION_KIT.name;
  const kitTagline = starterProduct?.tagline || OFFICIAL_ACTIVATION_KIT.tagline;
  const kitPrice = Number(starterProduct?.price) > 0 ? Number(starterProduct.price) : OFFICIAL_ACTIVATION_KIT.price;
  const kitMrp = Number(starterProduct?.mrp) > 0 ? Number(starterProduct.mrp) : kitPrice;
  const kitSavings = Math.max(0, kitMrp - kitPrice);
  const kitPacks = Number(starterProduct?.packCount) || OFFICIAL_ACTIVATION_KIT.packCount;
  const kitPads = Number(starterProduct?.padCount) || OFFICIAL_ACTIVATION_KIT.padCount;
  const kitImage = starterProduct?.image || OFFICIAL_ACTIVATION_KIT.image;
  const kitBadge = starterProduct?.badge || 'Official Starter Package';
  const kitHighlights =
    Array.isArray(starterProduct?.features) && starterProduct.features.length > 0
      ? starterProduct.features
      : OFFICIAL_ACTIVATION_KIT.highlights;
  const formattedKitPrice = kitPrice.toLocaleString('en-IN');

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'NET_BANKING' | 'CARD' | 'IMPS'>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Common Payer Contact Details
  const [payerName, setPayerName] = useState(user?.name || '');
  const [payerPhone, setPayerPhone] = useState(user?.phone || '');

  // 1. UPI State
  const [upiMode, setUpiMode] = useState<'QR' | 'ID'>('QR');
  const [upiIdInput, setUpiIdInput] = useState('');
  const [upiVerified, setUpiVerified] = useState(false);
  const [upiRefNumber, setUpiRefNumber] = useState('');

  // 2. Bank Transfer (IMPS/NEFT/RTGS) State
  const [senderBank, setSenderBank] = useState('State Bank of India');
  const [senderAccountName, setSenderAccountName] = useState(user?.name || '');
  const [senderAccountNumber, setSenderAccountNumber] = useState('');
  const [bankUtrNumber, setBankUtrNumber] = useState('');
  const [transferDate, setTransferDate] = useState(() => new Date().toISOString().split('T')[0]);

  // 3. Card State
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState((user?.name || '').toUpperCase());
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardType, setCardType] = useState<'Debit' | 'Credit'>('Debit');
  const [saveCard, setSaveCard] = useState(false);
  const [isAuthorizingCard, setIsAuthorizingCard] = useState(false);

  // 4. NetBanking State
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [netBankingUserName, setNetBankingUserName] = useState(user?.name || '');
  const [isAuthorizingNetBank, setIsAuthorizingNetBank] = useState(false);

  // Legacy transaction ref fallback
  const [transactionRef, setTransactionRef] = useState('');

  // Latest activation order
  const [latestOrder, setLatestOrder] = useState<any>(() => {
    if (typeof window !== 'undefined' && user?.id) {
      return activationService.getLatestOrder(user.id);
    }
    return null;
  });

  const statusMeta = getAccountStatusMeta(accountStatus);
  const isUnlocked = accountStatus === 'ACTIVE';

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`${key} copied to clipboard!`, 'success');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const getCardBrand = (num: string) => {
    const clean = num.replace(/\D/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (/^(5[1-5]|2[2-7])/.test(clean)) return 'Mastercard';
    if (/^(60|65|81|82)/.test(clean)) return 'RuPay';
    return 'Card';
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.match(/.{1,4}/g)?.join(' ') || raw;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 2) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setCardExpiry(raw);
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    setCardCvv(raw);
  };

  const handleVerifyUpi = () => {
    if (!upiIdInput.includes('@') || upiIdInput.trim().length < 5) {
      showToast('Please enter a valid UPI ID (e.g. name@okhdfcbank)', 'error');
      return;
    }
    setUpiVerified(true);
    showToast(`UPI ID verified for ${payerName || 'Associate'}!`, 'success');
  };

  const submitActivationPayment = async (
    method: 'UPI' | 'IMPS' | 'CARD' | 'NET_BANKING',
    refNumber: string,
    extraDetails?: any
  ) => {
    setSubmitting(true);
    try {
      const memberId = user?.id || '';
      const order = await createActivationOrder(memberId, method);
      await submitPaymentProof(order.orderId, refNumber.trim(), {
        payerName: payerName || user?.name || 'Associate',
        payerPhone: payerPhone || user?.phone || '',
        memberId,
        paymentMethod: method,
        ...extraDetails,
      });

      const updatedOrder = {
        ...order,
        paymentMethod: method,
        transactionRef: refNumber.trim(),
        status: 'PENDING_VERIFICATION',
        paymentDetails: extraDetails,
      };

      setLatestOrder(updatedOrder);
      setTransactionRef(refNumber.trim());

      // Transition to PENDING awaiting backend/admin approval
      updateAccountStatus('PENDING');
      showToast(`Activation order placed via ${method === 'IMPS' ? 'Bank Transfer' : method}! Awaiting verification.`, 'info');
      triggerConfetti();
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Failed to submit activation order.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // UPI Submit
  const handleUpiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (upiMode === 'ID' && (!upiIdInput.includes('@') || upiIdInput.length < 5)) {
      showToast('Please enter a valid UPI ID (e.g. name@okhdfcbank or mobile@paytm)', 'error');
      return;
    }
    if (!upiRefNumber.trim() || upiRefNumber.trim().length < 6) {
      showToast('Please enter your 12-digit UPI UTR / Transaction Reference number.', 'error');
      return;
    }
    await submitActivationPayment('UPI', upiRefNumber, {
      upiId: upiMode === 'ID' ? upiIdInput : 'fltrading@icici',
      payerName,
      payerPhone,
    });
  };

  // Bank Transfer Submit
  const handleBankTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankUtrNumber.trim() || bankUtrNumber.trim().length < 6) {
      showToast('Please enter your bank UTR / IMPS Reference number.', 'error');
      return;
    }
    if (!senderAccountName.trim()) {
      showToast('Please enter the remitter account holder name.', 'error');
      return;
    }
    await submitActivationPayment('IMPS', bankUtrNumber, {
      bankName: senderBank,
      accountName: senderAccountName,
      accountNumber: senderAccountNumber ? `•••• ${senderAccountNumber.slice(-4)}` : undefined,
      transferDate,
      payerName,
      payerPhone,
    });
  };

  // Card Submit
  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = cardNumber.replace(/\D/g, '');
    if (cleanNum.length !== 16) {
      showToast('Please enter a valid 16-digit debit/credit card number.', 'error');
      return;
    }
    if (!cardHolder.trim()) {
      showToast('Please enter the name on the card.', 'error');
      return;
    }
    if (!cardExpiry.includes('/') || cardExpiry.length < 5) {
      showToast('Please enter a valid card expiry date (MM/YY).', 'error');
      return;
    }
    const [month, year] = cardExpiry.split('/').map(Number);
    if (!month || month < 1 || month > 12) {
      showToast('Invalid expiry month. Must be between 01 and 12.', 'error');
      return;
    }
    if (cardCvv.length < 3) {
      showToast('Please enter a valid 3-digit CVV/CVC code.', 'error');
      return;
    }

    setIsAuthorizingCard(true);
    setTimeout(async () => {
      const authRef = `AUTH-CRD-${cleanNum.slice(-4)}-${Math.floor(1000 + Math.random() * 9000)}`;
      await submitActivationPayment('CARD', authRef, {
        cardBrand: getCardBrand(cleanNum),
        cardLast4: cleanNum.slice(-4),
        cardHolder: cardHolder.toUpperCase(),
        cardType,
        payerName,
        payerPhone,
      });
      setIsAuthorizingCard(false);
    }, 1200);
  };

  // NetBanking Submit
  const handleNetBankingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBank) {
      showToast('Please select your bank for NetBanking authorization.', 'error');
      return;
    }

    setIsAuthorizingNetBank(true);
    setTimeout(async () => {
      const bankCode = selectedBank.replace(/\s+/g, '').slice(0, 4).toUpperCase();
      const netbRef = `NETB-${bankCode}-${Math.floor(100000 + Math.random() * 900000)}`;
      await submitActivationPayment('NET_BANKING', netbRef, {
        bankName: selectedBank,
        userName: netBankingUserName,
        payerName,
        payerPhone,
      });
      setIsAuthorizingNetBank(false);
    }, 1200);
  };

  const handleInitiateActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'UPI') return handleUpiSubmit(e);
    if (paymentMethod === 'IMPS') return handleBankTransferSubmit(e);
    if (paymentMethod === 'CARD') return handleCardSubmit(e);
    if (paymentMethod === 'NET_BANKING') return handleNetBankingSubmit(e);
  };

  const [isProcessingRazorpay, setIsProcessingRazorpay] = useState(false);

  // 1. Razorpay Standard Checkout Integration
  const handleRazorpayCheckout = async () => {
    setIsProcessingRazorpay(true);
    try {
      // Step A: Request Order ID from backend via apiClient (uses NEXT_PUBLIC_API_BASE_URL + JWT)
      const orderData = await activationApiService.createRazorpayOrder(kitPrice, user?.id || '');
      if (!orderData.success || !orderData.data) {
        throw new Error(extractErrorMessage(orderData, 'Failed to initialize Razorpay checkout'));
      }

      const rzpOrderId = orderData.data.razorpayOrderId || orderData.data.orderId || orderData.data.id;
      const { amount, currency, keyId } = orderData.data;
      if (!rzpOrderId || !keyId) {
        throw new Error('Backend did not return a valid Razorpay order ID and key.');
      }

      // Step B: Load Razorpay script dynamically
      const loadScript = () =>
        new Promise<boolean>((resolve) => {
          if (typeof window !== 'undefined' && (window as any).Razorpay) return resolve(true);
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });

      const scriptLoaded = await loadScript();
      if (!scriptLoaded || typeof window === 'undefined' || !(window as any).Razorpay) {
        throw new Error('Unable to connect to Razorpay gateway. Please check your network connection.');
      }

      const options = {
        key: keyId,
        amount,
        currency: currency || 'INR',
        name: brandName,
        description: kitName,
        order_id: rzpOrderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone?.replace(/[^0-9]/g, '').slice(-10) || '',
        },
        theme: { color: '#0c4a6e' },
        handler: async function (response: any) {
          try {
            // Step C: Secure backend signature verification via apiClient (uses NEXT_PUBLIC_API_BASE_URL + JWT)
            const verifyData = await activationApiService.verifyPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              memberId: user?.id || '',
              memberName: user?.name || 'Associate',
              phone: user?.phone || '',
            });
            if (verifyData.success) {
              setLatestOrder({
                orderId: verifyData.data?.orderId || response.razorpay_order_id,
                transactionRef: response.razorpay_payment_id,
                status: 'VERIFIED',
                paymentMethod: 'Razorpay Standard Checkout',
              });
              updateAccountStatus('ACTIVE');
              triggerConfetti();
              showToast('Payment confirmed via Razorpay! Associate ID is now 100% Active.', 'success');
            } else {
              showToast(extractErrorMessage(verifyData, 'Razorpay signature verification failed.'), 'error');
            }
          } catch (err: any) {
            showToast(normalizeThrownError(err, 'Razorpay verification failed.'), 'error');
          } finally {
            setIsProcessingRazorpay(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessingRazorpay(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setIsProcessingRazorpay(false);
      showToast(normalizeThrownError(err, 'Razorpay checkout error'), 'error');
    }
  };

  // 2. Authorized Admin Approval Action
  const handleAdminApprove = async () => {
    try {
      const data = await activationApiService.approveRequest(
        latestOrder?.orderId || 'REQ-ACT-001',
        'ADMIN-SUPER-DESK'
      );
      if (data.success) {
        updateAccountStatus('ACTIVE');
        triggerConfetti();
        showToast('Authorized Admin Approved! Member portal unlocked.', 'success');
      } else {
        showToast(extractErrorMessage(data, 'Admin approval failed'), 'error');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Approval error'), 'error');
    }
  };

  return (
    <div className={`min-h-screen text-slate-900 pb-28 transition-colors duration-300 ${accountStatus !== 'ACTIVE' ? 'bg-rose-50/40' : 'bg-[#f8fafc]'}`}>

      {/* ========================================================================= */}
      {/* MAIN CONTENT AREA - DIRECT PRODUCT & BUYING OPTIONS                       */}
      {/* ========================================================================= */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

        {/* ======================================================================= */}
        {/* SCENARIO A: ACCOUNT IS "PENDING" (ORDER SUBMITTED, UNDER VERIFICATION)    */}
        {/* STRICT RULE: CARDS TO BUY THE KIT ARE HIDDEN! TRACKER SHOWN INSTEAD!     */}
        {/* ======================================================================= */}
        {accountStatus === 'PENDING' && (
          <div className="space-y-6 animate-fadeIn">

            {/* Top Pending Alert Card (Clean Solid Background, Premium Finish) */}
            <div className="bg-white rounded-3xl border-2 border-amber-400/80 p-6 sm:p-8 shadow-xl space-y-5">

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-amber-200">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                      Awaiting Authorized Admin Approval
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                      Payment Verified • Pending Administrative Sign-off
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto bg-amber-50 px-3.5 py-1.5 rounded-2xl border border-amber-200 text-xs font-mono font-bold text-amber-900">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>Queue Status: In Admin Review</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                Your ₹{formattedKitPrice} payment has been verified securely by the payment gateway. Per direct selling regulations, an authorized administrator must audit and approve the activation request before full portal access and referral links are unlocked.
              </p>

              {/* Authorized Admin Approval Action */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-emerald-50 border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <div>
                  <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Admin Desk Action: Authorize & Approve Activation
                  </span>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Authorized admin approval activates member status and distributes generation commissions:
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAdminApprove}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-[#0c4a6e] hover:from-emerald-500 hover:to-[#0c4a6e] text-white text-xs font-black uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Authorize & Approve Activation</span>
                </button>
              </div>

            </div>

            {/* Submitted Order Tracker Card (Replaces the Purchase Cards!) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              {/* Left Column: Order Summary & Receipt Details */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#0c4a6e]" />
                    <span>Submitted Activation Order Details</span>
                  </h4>
                  <span className="text-[10px] font-mono font-bold text-sky-800 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                    Order Ref: {latestOrder?.orderId || '—'}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">Package Ordered:</span>
                    <strong className="text-slate-900">Skyfee™ Fresher Activation Kit ({kitPacks} Packs • {kitPads} Pads)</strong>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Amount Paid</span>
                      <strong className="text-base font-black text-[#0c4a6e]">₹{formattedKitPrice}</strong>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Activation Status</span>
                      <strong className="text-base font-black text-amber-700">Pending Audit</strong>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">Payment Channel:</span>
                    <span className="text-slate-800 font-bold">
                      {latestOrder?.paymentMethod === 'CARD'
                        ? `Debit/Credit Card (${latestOrder?.paymentDetails?.cardBrand || 'Card'} •••• ${latestOrder?.paymentDetails?.cardLast4 || 'XXXX'})`
                        : latestOrder?.paymentMethod === 'IMPS'
                          ? `Bank Transfer (${latestOrder?.paymentDetails?.bankName || 'ICICI Bank'})`
                          : latestOrder?.paymentMethod === 'NET_BANKING'
                            ? `NetBanking (${latestOrder?.paymentDetails?.bankName || 'Selected Bank'})`
                            : latestOrder?.paymentMethod === 'Razorpay Standard Checkout'
                              ? 'Razorpay Standard Gateway'
                              : `UPI Payment (${latestOrder?.paymentDetails?.upiId || 'fltrading@icici'})`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 font-mono">
                    <span className="text-slate-500 font-sans text-xs">Transaction UTR / Ref:</span>
                    <strong className="text-amber-700 font-bold">{latestOrder?.transactionRef || transactionRef || '—'}</strong>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">Payer Name / Mobile:</span>
                    <span className="text-slate-800 font-bold">{payerName} • {payerPhone}</span>
                  </div>

                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-xs">
                    <Truck className="w-5 h-5 text-[#0c4a6e] shrink-0" />
                    <span>
                      <strong>Pan-India Express Dispatch:</strong> Packed and dispatched within 24 hours of backend verification with automated DTDC SMS tracking.
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: 4-Stage Reconciliation Timeline & Helpdesk */}
              <div className="lg:col-span-5 space-y-6">

                {/* 4-Stage Timeline Card */}
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-7 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Hourglass className="w-4 h-4 text-amber-600" />
                    <span>Reconciliation Audit Timeline</span>
                  </h4>

                  <div className="space-y-4 text-xs">

                    {/* Stage 1 */}
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-300">
                        <Check className="w-3.5 h-3.5 font-bold" />
                      </div>
                      <div className="space-y-0.5">
                        <strong className="text-slate-900 block">1. Order Lodged & Proof Submitted</strong>
                        <p className="text-[11px] text-slate-500">UTR reference captured in accounts ledger.</p>
                      </div>
                    </div>

                    {/* Stage 2 */}
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 mt-0.5 font-black text-xs animate-pulse shadow-sm">
                        2
                      </div>
                      <div className="space-y-0.5">
                        <strong className="text-amber-950 block">2. Bank UTR Statement Audit</strong>
                        <p className="text-[11px] text-slate-500">Matching with ICICI corporate bank credits (Current Step).</p>
                      </div>
                    </div>

                    {/* Stage 3 */}
                    <div className="flex items-start gap-3 opacity-60">
                      <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs border border-slate-300">
                        3
                      </div>
                      <div className="space-y-0.5">
                        <strong className="text-slate-700 block">3. Full Portal Unlock</strong>
                        <p className="text-[11px] text-slate-500">Directly assigned to Associate ID {user?.id || '—'}.</p>
                      </div>
                    </div>

                    {/* Stage 4 */}
                    <div className="flex items-start gap-3 opacity-60">
                      <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs border border-slate-300">
                        4
                      </div>
                      <div className="space-y-0.5">
                        <strong className="text-slate-700 block">4. Full Member Platform Unlock</strong>
                        <p className="text-[11px] text-slate-500">Dashboard, Team Matrix & Referral link go live.</p>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Direct Helpdesk Card */}
                <div className="p-5 rounded-3xl bg-slate-900 text-white shadow-lg space-y-3">
                  <div className="flex items-center gap-2.5 text-[#38bdf8]">
                    <Phone className="w-4 h-4" />
                    <span className="text-xs font-black uppercase tracking-wider">Associate Helpdesk</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Need expedited payment clearance? Contact the {brandName} accounts desk with your UTR:
                  </p>
                  <div className="text-xs font-mono space-y-1 text-sky-200">
                    <p>
                      WhatsApp: <strong className="text-white">{supportPhone}</strong>
                      {supportPhone2 && <> / <strong className="text-white">{supportPhone2}</strong></>}
                    </p>
                    <p>Email: <strong className="text-white">{supportEmail}</strong></p>
                  </div>
                </div>

              </div>

            </div>

            {/* Feature Unlock & Privilege Matrix (What will unlock once verified) */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#0c4a6e]" />
                    <span>Associate Features Unlocking After Verification</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    These tools will automatically unlock as soon as payment is confirmed
                  </p>
                </div>

                <span className="text-[10px] font-mono font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                  Status: Pending Approval
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { name: 'Member Business Dashboard', desc: 'KPI cards, recent generation entries, Sunday closing tracker', icon: Layers },
                  { name: 'Personal Referral Link & Code', desc: 'Unique invite URL to sponsor frontline associates into your matrix', icon: Sparkles },
                  { name: '5×5 Matrix Team Tree', desc: 'Live visual hierarchy of direct referrals and 8-generation team', icon: Users },
                  { name: 'Generation Wallet & Ledger', desc: '₹300 L1 to ₹51.20 L8 level bonuses and 8% repurchase BV weekly payouts', icon: Wallet },
                  { name: 'Rewards & Lifetime Tours', desc: 'Monthly cash pools, national and international lifetime tours', icon: Gift },
                  { name: 'Associate Wholesale Reordering', desc: 'Order additional packs at wholesale DP rates for personal or retail use', icon: ShoppingBag },
                ].map((feat, idx) => {
                  const FeatIcon = feat.icon;
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border bg-slate-50 border-slate-200/90 text-slate-600 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                          <FeatIcon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          Unlocks Next
                        </span>
                      </div>
                      <h5 className="text-xs font-bold text-slate-900">{feat.name}</h5>
                      <p className="text-[11px] text-slate-500 leading-snug">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ======================================================================= */}
        {/* SCENARIO B: ACCOUNT IS "ACTIVE" (VERIFIED & QUALIFIED)                    */}
        {/* STRICT RULE: CARDS TO BUY THE KIT ARE HIDDEN! FULL MEMBER SUITE SHOWN!    */}
        {/* ======================================================================= */}
        {accountStatus === 'ACTIVE' && (
          <div className="space-y-6 animate-fadeIn">

            {/* Active Celebration Banner */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white border-2 border-[#38bdf8]/70 shadow-2xl space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0c4a6e] to-[#0c4a6e] border border-[#38bdf8] flex items-center justify-center text-white shadow-lg shrink-0">
                    <CheckCircle2 className="w-8 h-8 text-[#7dd3fc]" />
                  </div>
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-400/40 mb-1.5">
                      Verified Active Associate
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black text-white">Full Member Privileges Unlocked!</h3>
                    <p className="text-xs sm:text-sm text-sky-100/80 max-w-xl leading-relaxed">
                      Your Starter Package has been verified. Your 8-level generation wallet, personal referral link, and downline matrix tree are live and ready to explore.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button
                    onClick={() => setCurrentPage('dashboard')}
                    className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-[#38bdf8] to-[#0c4a6e] hover:from-[#7dd3fc] hover:to-[#0c4a6e] text-[#0c4a6e] font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>Launch Member Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Links to Explore the Complete Website */}
              <div className="pt-5 border-t border-[#0c4a6e]/40 space-y-3">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-300/80 block">
                  Explore All Unlocked Member Features:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    onClick={() => setCurrentPage('my-team')}
                    className="p-3.5 rounded-2xl bg-[#082f49] hover:bg-[#0c4a6e] border border-[#0c4a6e]/40 text-left transition-all cursor-pointer group"
                  >
                    <Users className="w-5 h-5 text-[#7dd3fc] mb-1.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold block text-white">My Team</span>
                    <span className="text-[10px] text-sky-300/70 block">5×5 Downline Matrix</span>
                  </button>

                  <button
                    onClick={() => setCurrentPage('my-earnings')}
                    className="p-3.5 rounded-2xl bg-[#082f49] hover:bg-[#0c4a6e] border border-[#0c4a6e]/40 text-left transition-all cursor-pointer group"
                  >
                    <Wallet className="w-5 h-5 text-[#7dd3fc] mb-1.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold block text-white">Wallet & Earnings</span>
                    <span className="text-[10px] text-sky-300/70 block">8-Level Ledger & Payouts</span>
                  </button>

                  <button
                    onClick={() => setCurrentPage('ranks-rewards')}
                    className="p-3.5 rounded-2xl bg-[#082f49] hover:bg-[#0c4a6e] border border-[#0c4a6e]/40 text-left transition-all cursor-pointer group"
                  >
                    <Gift className="w-5 h-5 text-[#7dd3fc] mb-1.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold block text-white">Rewards & Tours</span>
                    <span className="text-[10px] text-sky-300/70 block">Rank Ladders & Rewards</span>
                  </button>

                  <button
                    onClick={() => setCurrentPage('products')}
                    className="p-3.5 rounded-2xl bg-[#082f49] hover:bg-[#0c4a6e] border border-[#0c4a6e]/40 text-left transition-all cursor-pointer group"
                  >
                    <ShoppingBag className="w-5 h-5 text-[#7dd3fc] mb-1.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold block text-white">Member Store</span>
                    <span className="text-[10px] text-sky-300/70 block">Wholesale Reorders</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Official Order Receipt & Invoice Summary */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-10 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1 shadow-xs shrink-0">
                    <img
                      src="/flt-logo.jpg"
                      alt="Future Live Trading Company"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <BadgeCheck className="w-4 h-4 text-emerald-600" />
                      <span>Official Kit Invoice &amp; Activation Receipt</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Official company record registered in Future Live Trading Company ({brandName}) accounts ledger
                    </p>
                  </div>
                </div>

                <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-300">
                  VERIFIED & ACTIVE
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Associate ID</span>
                  <strong className="text-sm font-mono text-slate-900">{user?.id || '—'}</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Starter Kit</span>
                  <strong className="text-xs font-bold text-slate-900">{kitPacks} Packs ({kitPads} Pads)</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Account Status</span>
                  <strong className="text-sm font-black text-emerald-700 font-mono">ACTIVE</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Amount Settled</span>
                  <strong className="text-sm font-black text-[#0c4a6e]">₹{formattedKitPrice}</strong>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ======================================================================= */}
        {/* SCENARIO C: ACCOUNT IS "INACTIVE" (NEW REGISTERED MEMBER NOT YET PAID)     */}
        {/* STRICT RULE: ONLY HERE ARE THE STARTER KIT PURCHASE CARDS VISIBLE!        */}
        {/* ======================================================================= */}
        {accountStatus === 'INACTIVE' && (
          <div className="space-y-6 animate-fadeIn">

            {/* Inactive Notice Banner */}
            <div className="p-5 sm:p-6 rounded-3xl bg-rose-50 border border-rose-300 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-rose-950">
                    Action Required: Complete Your Starter Kit Activation
                  </h4>
                  <p className="text-xs text-rose-800/90 mt-0.5">
                    Complete your ₹{formattedKitPrice} Starter Kit order below to activate your account and unlock your green active business desk.
                  </p>
                </div>
              </div>

              <span className="text-xs font-black text-red-700 bg-red-100 px-3 py-1 rounded-full border border-red-300 shrink-0">
                ₹{formattedKitPrice} • ID Activation
              </span>
            </div>

            {/* Split Grid: Kit Showcase (Left) + Payment Desk (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* LEFT COLUMN: OFFICIAL STARTER KIT SHOWCASE & SPECS */}
              <div className="lg:col-span-7 space-y-6">

                {/* Master Product Card */}
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden group">

                  {/* Product Header */}
                  <div className="p-6 sm:p-7 border-b border-slate-100 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#0c4a6e] bg-sky-50 px-3 py-1 rounded-full border border-sky-200 inline-block mb-2">
                        {kitBadge}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                        {kitName}
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">
                        {kitTagline}
                      </p>
                    </div>

                    {/* Price Display */}
                    <div className="text-right shrink-0">
                      <div className="text-3xl font-black text-[#0c4a6e]">
                        ₹{formattedKitPrice}
                      </div>
                      {kitMrp > kitPrice && (
                        <div className="text-xs text-slate-400 line-through">
                          MRP: ₹{kitMrp.toLocaleString('en-IN')}
                        </div>
                      )}
                      {kitSavings > 0 && (
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1 border border-emerald-200">
                          Save ₹{kitSavings.toLocaleString('en-IN')} Wholesale DP
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Product Visual Showcase Stage */}
                  <div className="relative p-6 sm:p-8 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/50 flex flex-col items-center justify-center border-b border-slate-100">

                    {/* Floating Highlights Badges */}
                    <div className="w-full flex items-center justify-between gap-2 mb-4">
                      <span className="text-[11px] font-black text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-300 flex items-center gap-1.5 shadow-2xs">
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        <span>Lifetime ID Activation</span>
                      </span>
                      <span className="text-[11px] font-black text-sky-800 bg-sky-50 px-3 py-1 rounded-full border border-sky-200 flex items-center gap-1.5 shadow-2xs">
                        <Truck className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        <span>Free Pan-India Delivery</span>
                      </span>
                    </div>

                    {/* Product Image */}
                    <div className="relative py-2 flex items-center justify-center group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={kitImage}
                        alt={kitName}
                        loading="lazy"
                        decoding="async"
                        className="w-full max-h-72 object-contain rounded-2xl drop-shadow-[0_15px_30px_rgba(0,0,0,0.15)]"
                      />
                    </div>

                    {/* 3 Value Pillars */}
                    <div className="w-full grid grid-cols-3 gap-1.5 sm:gap-2 mt-6 pt-4 border-t border-slate-200/80 text-center">
                      <div className="p-2 sm:p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        <span className="text-[9px] font-extrabold uppercase text-slate-500 block">Total Pads</span>
                        <strong className="text-sm sm:text-base font-black text-[#0c4a6e]">{kitPads} Pads</strong>
                      </div>
                      <div className="p-2 sm:p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        <span className="text-[9px] font-extrabold uppercase text-slate-500 block">Full Packs</span>
                        <strong className="text-sm sm:text-base font-black text-[#0c4a6e]">{kitPacks} Packs</strong>
                      </div>
                      <div className="p-2 sm:p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        <span className="text-[9px] font-extrabold uppercase text-slate-500 block">MRP Value</span>
                        <strong className="text-sm sm:text-base font-black text-slate-700">₹{kitMrp.toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                  </div>

                  {/* Specifications */}
                  <div className="p-6 sm:p-7 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#0c4a6e]" />
                      <span>Package Specifications & Highlights:</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {kitHighlights.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700"
                        >
                          <div className="w-4 h-4 rounded-full bg-sky-100 text-[#0c4a6e] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-2.5 h-2.5 font-bold" />
                          </div>
                          <span className="leading-snug">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* RIGHT COLUMN: PAYMENT DESK & TRANSACTION PROOF FORM */}
              <div className="lg:col-span-5 space-y-6">

                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-7 space-y-6 sticky top-24">

                  {/* Payment Desk Header */}
                  <div className="pb-4 border-b border-slate-100">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      Starter Kit Payment Desk
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-1">
                      Complete Kit Purchase
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pay securely via Razorpay Standard Checkout or submit bank UTR reference.
                    </p>
                  </div>

                  {/* Primary Option: Razorpay Standard Checkout */}
                  <div className="p-4.5 rounded-2xl bg-gradient-to-br from-sky-50 via-emerald-50 to-sky-50/60 border-2 border-[#0c4a6e]/40 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-white px-2.5 py-0.5 rounded-full border border-emerald-300">
                        Recommended • Fast Track
                      </span>
                      <strong className="text-sm font-black font-mono text-[#0c4a6e]">₹{formattedKitPrice}</strong>
                    </div>

                    <div>
                      <h4 className="text-xs font-black text-slate-900">
                        Razorpay Standard Checkout
                      </h4>
                      <p className="text-[11px] text-slate-600 leading-tight mt-0.5">
                        Instant gateway verification via UPI (GPay/PhonePe), Debit/Credit Cards, or NetBanking. Payment lodges your activation request for authorized admin sign-off.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleRazorpayCheckout}
                      disabled={isProcessingRazorpay}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isProcessingRazorpay ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Initializing Razorpay...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-[#38bdf8]" />
                          <span>Pay ₹{formattedKitPrice} via Razorpay</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="relative flex items-center justify-center my-1">
                    <div className="border-t border-slate-200 w-full" />
                    <span className="bg-white px-2.5 text-[9px] uppercase font-bold text-slate-400 absolute tracking-wider">
                      Or Submit Bank Transfer UTR
                    </span>
                  </div>

                  {/* Manual Payment Form */}
                  <form onSubmit={handleInitiateActivation} className="space-y-5">

                    {/* Select Payment Channel */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                        <span>Choose Payment Mode:</span>
                        <span className="text-[10px] text-[#0c4a6e] font-bold">₹{formattedKitPrice} Zero Surcharge</span>
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'UPI', label: 'UPI / QR', icon: QrCode, sub: 'GPay, PhonePe, Paytm' },
                          { id: 'IMPS', label: 'Bank Transfer', icon: Building2, sub: 'NEFT / IMPS / RTGS' },
                          { id: 'CARD', label: 'Debit / Card', icon: CreditCard, sub: 'Visa, Master, RuPay' },
                          { id: 'NET_BANKING', label: 'Net Banking', icon: Smartphone, sub: 'All Indian Banks' },
                        ].map((m) => {
                          const Icon = m.icon;
                          const isSelected = paymentMethod === m.id;
                          return (
                            <button
                              type="button"
                              key={m.id}
                              onClick={() => setPaymentMethod(m.id as any)}
                              className={`flex flex-col text-left p-3 rounded-2xl border transition-all cursor-pointer ${isSelected
                                ? 'bg-[#f0f9ff] border-[#0c4a6e] text-[#0c4a6e] shadow-sm ring-1 ring-[#0c4a6e]/30'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                              <div className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#0c4a6e]' : 'text-slate-400'}`} />
                                <span className="text-xs font-bold">{m.label}</span>
                              </div>
                              <span className="text-[9px] text-slate-400 mt-1 truncate">{m.sub}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Payment Details Container */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#0c4a6e] to-[#0c4a6e] text-white space-y-4 shadow-lg">

                      <div className="flex items-center justify-between pb-3 border-b border-sky-500/30">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-sky-300/80 block">Total Due</span>
                          <strong className="text-xl font-black text-[#7dd3fc]">₹{formattedKitPrice}</strong>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-[#082f49] px-2.5 py-1 rounded-full border border-sky-400/30 text-emerald-300">
                          ID Activation
                        </span>
                      </div>

                      {/* Mode 1: UPI Details */}
                      {paymentMethod === 'UPI' && (
                        <div className="space-y-4">
                          {/* Sub-mode switcher */}
                          <div className="flex items-center gap-2 bg-[#0c4a6e] p-1 rounded-xl border border-sky-500/30">
                            <button
                              type="button"
                              onClick={() => setUpiMode('QR')}
                              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${upiMode === 'QR'
                                ? 'bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] text-white shadow-sm'
                                : 'text-sky-300 hover:text-white'
                                }`}
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Dynamic QR Code</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setUpiMode('ID')}
                              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${upiMode === 'ID'
                                ? 'bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] text-white shadow-sm'
                                : 'text-sky-300 hover:text-white'
                                }`}
                            >
                              <Smartphone className="w-3.5 h-3.5" />
                              <span>Enter UPI ID / VPA</span>
                            </button>
                          </div>

                          {upiMode === 'QR' ? (
                            <div className="space-y-3">
                              {/* Dynamic QR Code box */}
                              <div className="p-4 bg-white rounded-2xl border border-sky-300 flex flex-col sm:flex-row items-center gap-4 text-slate-900">
                                <div className="w-28 h-28 bg-[#0c4a6e] p-2 rounded-xl flex flex-col items-center justify-center text-white shrink-0 shadow-md">
                                  <QrCode className="w-20 h-20 text-[#38bdf8]" />
                                  <span className="text-[9px] font-mono font-bold text-sky-200">SCAN TO PAY</span>
                                </div>
                                <div className="space-y-1 text-xs text-center sm:text-left">
                                  <div className="font-extrabold text-slate-900">{brandName} Merchant UPI</div>
                                  <div className="font-mono text-emerald-700 font-bold text-sm">fltrading@icici</div>
                                  <div className="text-[11px] text-slate-600">
                                    Amount: <strong className="text-slate-900">₹1,500</strong> (Instant Auto-Verify)
                                  </div>
                                  <p className="text-[10px] text-slate-400">
                                    Scan using Google Pay, PhonePe, Paytm, or BHIM UPI app.
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between bg-black/40 p-2.5 rounded-xl border border-sky-400/30 text-xs">
                                <span className="font-mono text-amber-300 font-bold truncate">fltrading@icici</span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard('fltrading@icici', 'UPI VPA')}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/30 hover:bg-sky-500/50 text-[#38bdf8] text-xs font-bold transition-colors cursor-pointer shrink-0"
                                >
                                  {copiedKey === 'UPI VPA' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  <span>{copiedKey === 'UPI VPA' ? 'Copied' : 'Copy VPA'}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <label className="text-[11px] font-bold text-sky-200 block">
                                Enter your Personal UPI ID / VPA: <span className="text-rose-400">*</span>
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="e.g. yourname@okhdfcbank or 6284834343@paytm"
                                  value={upiIdInput}
                                  onChange={(e) => {
                                    setUpiIdInput(e.target.value);
                                    setUpiVerified(false);
                                  }}
                                  className="flex-1 px-3 py-2 bg-black/40 border border-sky-400/40 rounded-xl text-xs text-white placeholder-sky-300/40 focus:outline-none focus:border-[#38bdf8] font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={handleVerifyUpi}
                                  className="px-3.5 py-2 rounded-xl bg-sky-500/40 hover:bg-sky-500/60 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                                >
                                  {upiVerified ? 'Verified' : 'Verify'}
                                </button>
                              </div>
                              {upiVerified && (
                                <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Valid UPI handle for {payerName || 'Associate'}</span>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Mode 2: Bank Transfer Details */}
                      {paymentMethod === 'IMPS' && (
                        <div className="space-y-3 text-xs">
                          <span className="text-sky-200 block text-[11px] font-bold">
                            Company Beneficiary Current Account Details:
                          </span>

                          <div className="bg-black/40 p-3.5 rounded-xl border border-sky-400/40 space-y-2 font-mono text-[11px]">
                            <div className="flex items-center justify-between">
                              <span className="text-sky-300/80 font-sans">Beneficiary Name:</span>
                              <span className="text-white font-sans font-bold">{brandName}</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-sky-300/80 font-sans">Bank & Branch:</span>
                              <span className="text-white font-sans">ICICI Bank, Connaught Place</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-sky-300/80 font-sans">Account No:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-amber-300 font-bold">000105001234</span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard('000105001234', 'A/C No')}
                                  className="p-1 text-sky-300 hover:text-white"
                                  title="Copy Account Number"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-sky-300/80 font-sans">IFSC Code:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-amber-300 font-bold">ICIC0000001</span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard('ICIC0000001', 'IFSC Code')}
                                  className="p-1 text-sky-300 hover:text-white"
                                  title="Copy IFSC Code"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Mode 3: Debit / Credit Card */}
                      {paymentMethod === 'CARD' && (
                        <div className="space-y-3">
                          {/* Mini Virtual Card Preview */}
                          <div className="p-4 rounded-2xl bg-gradient-to-tr from-[#082f49] via-[#0c4a6e] to-[#0c4a6e] border border-sky-400/40 shadow-md space-y-3 text-white">
                            <div className="flex items-center justify-between">
                              <div className="w-8 h-6 rounded bg-amber-400/80 border border-amber-300/60" />
                              <span className="text-[11px] font-black uppercase tracking-wider text-sky-200">
                                {getCardBrand(cardNumber)}
                              </span>
                            </div>
                            <div className="font-mono text-base tracking-widest text-[#7dd3fc] font-bold">
                              {cardNumber || '•••• •••• •••• ••••'}
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono text-sky-200/90 uppercase">
                              <span className="truncate max-w-[140px]">{cardHolder || 'CARDHOLDER NAME'}</span>
                              <span>EXP: {cardExpiry || 'MM/YY'}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Mode 4: Net Banking */}
                      {paymentMethod === 'NET_BANKING' && (
                        <div className="space-y-2.5">
                          <span className="text-[11px] font-bold text-sky-200 block">
                            Select Your Bank: <span className="text-rose-400">*</span>
                          </span>

                          {/* Popular 6 Indian Banks */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                            {[
                              'HDFC Bank',
                              'State Bank of India',
                              'ICICI Bank',
                              'Axis Bank',
                              'Kotak Mahindra Bank',
                              'Punjab National Bank'
                            ].map((bank) => {
                              const isSelected = selectedBank === bank;
                              return (
                                <button
                                  type="button"
                                  key={bank}
                                  onClick={() => setSelectedBank(bank)}
                                  className={`p-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer text-center leading-tight ${isSelected
                                    ? 'bg-sky-500/40 border-[#38bdf8] text-white ring-1 ring-[#38bdf8]'
                                    : 'bg-black/30 border-sky-500/20 text-sky-200 hover:bg-black/50'
                                    }`}
                                >
                                  {bank}
                                </button>
                              );
                            })}
                          </div>

                          <div className="space-y-1 pt-1">
                            <label className="text-[10px] text-sky-300 block">Or Choose Other Scheduled Commercial Bank:</label>
                            <select
                              value={selectedBank}
                              onChange={(e) => setSelectedBank(e.target.value)}
                              className="w-full px-3 py-2 bg-black/40 border border-sky-400/40 rounded-xl text-xs text-white focus:outline-none focus:border-[#38bdf8]"
                            >
                              <option value="HDFC Bank" className="bg-[#0c4a6e] text-white">HDFC Bank</option>
                              <option value="State Bank of India" className="bg-[#0c4a6e] text-white">State Bank of India (SBI)</option>
                              <option value="ICICI Bank" className="bg-[#0c4a6e] text-white">ICICI Bank</option>
                              <option value="Axis Bank" className="bg-[#0c4a6e] text-white">Axis Bank</option>
                              <option value="Kotak Mahindra Bank" className="bg-[#0c4a6e] text-white">Kotak Mahindra Bank</option>
                              <option value="Punjab National Bank" className="bg-[#0c4a6e] text-white">Punjab National Bank (PNB)</option>
                              <option value="Bank of Baroda" className="bg-[#0c4a6e] text-white">Bank of Baroda</option>
                              <option value="Canara Bank" className="bg-[#0c4a6e] text-white">Canara Bank</option>
                              <option value="Union Bank of India" className="bg-[#0c4a6e] text-white">Union Bank of India</option>
                              <option value="IndusInd Bank" className="bg-[#0c4a6e] text-white">IndusInd Bank</option>
                              <option value="Federal Bank" className="bg-[#0c4a6e] text-white">Federal Bank</option>
                              <option value="IDBI Bank" className="bg-[#0c4a6e] text-white">IDBI Bank</option>
                              <option value="Yes Bank" className="bg-[#0c4a6e] text-white">Yes Bank</option>
                            </select>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* DEDICATED INPUT FIELDS FOR EACH METHOD */}

                    {/* 1. UPI FORM FIELDS */}
                    {paymentMethod === 'UPI' && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                            <span>12-Digit UPI Transaction UTR / Ref No: <span className="text-rose-500">*</span></span>
                            <span className="text-[10px] text-slate-500 font-normal">Found on payment receipt</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 429184029102"
                            value={upiRefNumber}
                            onChange={(e) => setUpiRefNumber(e.target.value)}
                            className="w-full px-3.5 py-3 rounded-2xl border border-slate-300 text-xs font-mono font-bold focus:ring-2 focus:ring-[#0c4a6e] focus:border-[#0c4a6e] outline-none shadow-2xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Payer Full Name:</label>
                            <input
                              type="text"
                              value={payerName}
                              onChange={(e) => setPayerName(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-1 focus:ring-[#0c4a6e]"
                              placeholder="Your full name"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Payer Mobile:</label>
                            <input
                              type="tel"
                              value={payerPhone}
                              onChange={(e) => setPayerPhone(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-1 focus:ring-[#0c4a6e]"
                              placeholder="+91..."
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-sky-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                        >
                          {submitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Submitting UPI Payment...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-amber-300" />
                              <span>Verify & Submit UPI Payment (₹1,500)</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* 2. BANK TRANSFER (IMPS/NEFT) FORM FIELDS */}
                    {paymentMethod === 'IMPS' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Sender Bank Name: <span className="text-rose-500">*</span></label>
                            <select
                              value={senderBank}
                              onChange={(e) => setSenderBank(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            >
                              <option value="State Bank of India">State Bank of India (SBI)</option>
                              <option value="HDFC Bank">HDFC Bank</option>
                              <option value="ICICI Bank">ICICI Bank</option>
                              <option value="Axis Bank">Axis Bank</option>
                              <option value="Punjab National Bank">Punjab National Bank</option>
                              <option value="Bank of Baroda">Bank of Baroda</option>
                              <option value="Canara Bank">Canara Bank</option>
                              <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                              <option value="Union Bank of India">Union Bank of India</option>
                              <option value="Other Scheduled Commercial Bank">Other Scheduled Bank</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Remitter Account Name: <span className="text-rose-500">*</span></label>
                            <input
                              type="text"
                              required
                              value={senderAccountName}
                              onChange={(e) => setSenderAccountName(e.target.value)}
                              placeholder="Account holder name"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Remitter Account Number (Optional):</label>
                            <input
                              type="text"
                              value={senderAccountNumber}
                              onChange={(e) => setSenderAccountNumber(e.target.value)}
                              placeholder="Account No or last 4 digits"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Transfer Date: <span className="text-rose-500">*</span></label>
                            <input
                              type="date"
                              required
                              value={transferDate}
                              onChange={(e) => setTransferDate(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                            <span>Bank IMPS / NEFT UTR Number: <span className="text-rose-500">*</span></span>
                            <span className="text-[10px] text-slate-500 font-normal">Reference in bank transfer confirmation</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. CMS948102840192"
                            value={bankUtrNumber}
                            onChange={(e) => setBankUtrNumber(e.target.value)}
                            className="w-full px-3.5 py-3 rounded-2xl border border-slate-300 text-xs font-mono font-bold focus:ring-2 focus:ring-[#0c4a6e] focus:border-[#0c4a6e] outline-none shadow-2xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-700">Contact Mobile (for confirmation):</label>
                          <input
                            type="tel"
                            value={payerPhone}
                            onChange={(e) => setPayerPhone(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs outline-none focus:ring-1 focus:ring-[#0c4a6e]"
                            placeholder="+91..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-sky-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                        >
                          {submitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Submitting Bank Transfer Proof...</span>
                            </>
                          ) : (
                            <>
                              <Building2 className="w-4 h-4 text-amber-300" />
                              <span>Submit Bank Transfer Proof (₹1,500)</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* 3. CARD PAYMENT FORM FIELDS */}
                    {paymentMethod === 'CARD' && (
                      <div className="space-y-4">
                        {/* Card Type toggle */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCardType('Debit')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${cardType === 'Debit'
                              ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                          >
                            Debit Card
                          </button>
                          <button
                            type="button"
                            onClick={() => setCardType('Credit')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${cardType === 'Credit'
                              ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                          >
                            Credit Card
                          </button>
                          <span className="text-[10px] text-slate-400 ml-auto">Visa • Mastercard • RuPay</span>
                        </div>

                        {/* Card Number */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                            <span>Card Number: <span className="text-rose-500">*</span></span>
                            <span className="text-[10px] font-mono text-[#0c4a6e] font-bold">{getCardBrand(cardNumber)}</span>
                          </label>
                          <div className="relative">
                            <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                            <input
                              type="text"
                              required
                              placeholder="4532 8910 2341 5678"
                              value={cardNumber}
                              onChange={handleCardNumberChange}
                              maxLength={19}
                              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            />
                          </div>
                        </div>

                        {/* Cardholder Name */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-700">Cardholder Name: <span className="text-rose-500">*</span></label>
                          <input
                            type="text"
                            required
                            placeholder="Name as printed on card"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold uppercase focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                          />
                        </div>

                        {/* Expiry & CVV */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Expiry Date: <span className="text-rose-500">*</span></label>
                            <input
                              type="text"
                              required
                              placeholder="MM/YY"
                              value={cardExpiry}
                              onChange={handleExpiryChange}
                              maxLength={5}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-center focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                              <span>CVV / CVC: <span className="text-rose-500">*</span></span>
                              <Lock className="w-3 h-3 text-slate-400" />
                            </label>
                            <input
                              type="password"
                              required
                              placeholder="•••"
                              value={cardCvv}
                              onChange={handleCvvChange}
                              maxLength={4}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-center focus:ring-1 focus:ring-[#0c4a6e] outline-none"
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer text-slate-600 text-[11px]">
                          <input
                            type="checkbox"
                            checked={saveCard}
                            onChange={(e) => setSaveCard(e.target.checked)}
                            className="rounded text-[#0c4a6e] accent-[#0c4a6e]"
                          />
                          <span>Save card securely for future repurchases (RBI Tokenized)</span>
                        </label>

                        <button
                          type="submit"
                          disabled={submitting || isAuthorizingCard}
                          className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-sky-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                        >
                          {isAuthorizingCard || submitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Authorizing Card Payment...</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4 text-amber-300" />
                              <span>Pay ₹1,500 with Card</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* 4. NET BANKING FORM FIELDS */}
                    {paymentMethod === 'NET_BANKING' && (
                      <div className="space-y-4">
                        <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-xs flex items-center gap-2.5">
                          <Building2 className="w-5 h-5 text-[#0c4a6e] shrink-0" />
                          <span>
                            Selected Bank: <strong>{selectedBank}</strong>. You will be routed to your bank's secure portal for 256-bit encrypted authentication.
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Account Holder Name:</label>
                            <input
                              type="text"
                              value={netBankingUserName}
                              onChange={(e) => setNetBankingUserName(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-1 focus:ring-[#0c4a6e]"
                              placeholder="Name on bank account"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-700">Registered Mobile:</label>
                            <input
                              type="tel"
                              value={payerPhone}
                              onChange={(e) => setPayerPhone(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-1 focus:ring-[#0c4a6e]"
                              placeholder="+91..."
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={submitting || isAuthorizingNetBank}
                          className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-sky-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                        >
                          {isAuthorizingNetBank || submitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Connecting to {selectedBank}...</span>
                            </>
                          ) : (
                            <>
                              <Smartphone className="w-4 h-4 text-amber-300" />
                              <span>Proceed to NetBanking Payment (₹1,500)</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                      By submitting proof, an activation order is registered under your Associate ID. Bank reconciliation settles in 15–30 minutes during normal business hours.
                    </p>
                  </form>

                </div>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
