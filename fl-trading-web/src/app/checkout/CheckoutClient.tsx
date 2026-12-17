'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  CreditCard, 
  Wallet, 
  QrCode, 
  CheckCircle2, 
  Lock, 
  ArrowRight, 
  ArrowLeft, 
  Truck, 
  Sparkles, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  AlertCircle,
  Zap,
  RefreshCw
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { walletService } from '@/services/wallet';
import { orderService } from '@/services/orders';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

const CheckoutPage = () => {
  const router = useRouter();
  const { 
    cart, 
    products,
    cartGrandTotal, 
    cartTotalBV, 
    cartSubtotal, 
    shippingCharge, 
    wallet, 
    refreshWallet,
    user, 
    placeOrder, 
    setCurrentPage,
    isLoggedIn,
    authLoading,
    accountStatus,
    showToast,
    triggerConfetti,
    companyInfo
  } = useApp();
  const brandName = companyInfo.name || 'FL Trading.co';

  const hasActivationKit = cart.some(
    (item: any) =>
      item.id === 'skyfee-starter-kit' ||
      item.isStarterKit ||
      item.name?.toLowerCase().includes('starter') ||
      item.name?.toLowerCase().includes('activation')
  );

  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
    associateId: user?.id || ''
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi-qr' | 'wallet' | 'card' | 'cod'>('razorpay');
  const [useHybridWallet, setUseHybridWallet] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Live backend wallet balances (spendable available vs pending Sunday closing)
  const [liveAvailableBalance, setLiveAvailableBalance] = useState<number>(0);
  const [livePendingBalance, setLivePendingBalance] = useState<number>(0);
  const [walletSyncing, setWalletSyncing] = useState<boolean>(false);

  const syncLiveWallet = async () => {
    if (!isLoggedIn) return;
    setWalletSyncing(true);
    try {
      const res = await walletService.getWalletData();
      if (res.success && res.data?.walletOverview) {
        const ov: any = res.data.walletOverview;
        const available = Number(ov.availableBalance ?? ov.availableWithdrawal ?? 0) || 0;
        const pending = Number(ov.pendingPayout ?? ov.pendingBalance ?? res.data.currentWeek?.withdrawalAmount ?? 0) || 0;
        setLiveAvailableBalance(available);
        setLivePendingBalance(pending);
      }
    } catch (err) {
      console.warn('Failed to fetch live wallet balance on checkout:', err);
    } finally {
      setWalletSyncing(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      syncLiveWallet();
    }
  }, [authLoading, isLoggedIn]);

  // Pre-fill shipping details once user hydrates
  useEffect(() => {
    if (user?.id) {
      setShippingDetails((prev) => ({
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
        address: prev.address || user.address?.street || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        pincode: prev.pincode || user.address?.pincode || '',
        associateId: prev.associateId || user.id || '',
      }));
    }
  }, [user]);

  const isRazorpayFlow = paymentMethod === 'razorpay' || paymentMethod === 'card';
  const totalSpendableBalance = Number((liveAvailableBalance + livePendingBalance).toFixed(2));
  const canFullWallet = totalSpendableBalance >= cartGrandTotal && cartGrandTotal > 0;
  const canHybridWallet = totalSpendableBalance > 0 && totalSpendableBalance < cartGrandTotal;

  useEffect(() => {
    if (!canHybridWallet && useHybridWallet) {
      setUseHybridWallet(false);
    }
  }, [canHybridWallet, useHybridWallet]);

  const walletDeduction =
    paymentMethod === 'wallet'
      ? cartGrandTotal
      : isRazorpayFlow && useHybridWallet && canHybridWallet
      ? Number(Math.min(totalSpendableBalance, cartGrandTotal).toFixed(2))
      : 0;

  const currentWeekWalletDeduction = Number(Math.min(livePendingBalance, walletDeduction).toFixed(2));
  const availableWalletDeduction = Number(Math.max(0, walletDeduction - currentWeekWalletDeduction).toFixed(2));

  const razorpayPayable = Math.max(0, Number((cartGrandTotal - walletDeduction).toFixed(2)));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoggedIn && accountStatus !== 'ACTIVE' && !hasActivationKit) {
      showToast('Activation Required: Please purchase your ₹1,500 Starter Kit first.', 'warning');
      setCurrentPage('activation');
      router.push('/activation');
      return;
    }

    if (!shippingDetails.fullName || !shippingDetails.phone || !shippingDetails.address || !shippingDetails.pincode) {
      showToast('Please fill in complete delivery address details.', 'error');
      return;
    }

    const orderItemsPayload = cart.map((item: any) => {
      const catalogMatch = (products || []).find(
        (p: any) =>
          String(p.id) === String(item.id) ||
          (p.dbId !== undefined && item.dbId !== undefined && String(p.dbId) === String(item.dbId)) ||
          (p.sku && item.sku && String(p.sku) === String(item.sku)) ||
          (p.name && item.name && p.name.toLowerCase() === String(item.name).toLowerCase())
      );
      const resolvedProductId = item.dbId ?? catalogMatch?.dbId ?? item.productId ?? item.id;
      const resolvedSku = item.sku ?? catalogMatch?.sku;

      return {
        id: resolvedProductId,
        productId: resolvedProductId,
        ...(resolvedSku ? { sku: resolvedSku } : {}),
        name: item.name,
        price: item.price,
        bv: Math.max(0, Number(item.bv) || 0),
        quantity: item.quantity,
      };
    });
    const resolvedOrderType = hasActivationKit && accountStatus !== 'ACTIVE' ? 'ACTIVATION' : 'REPURCHASE';

    // 1. Full Wallet Payment Flow (Real Backend Deduction via apiClient + JWT)
    if (paymentMethod === 'wallet') {
      if (!canFullWallet) {
        showToast(
          totalSpendableBalance > 0
            ? `Withdrawal wallet balance (₹${totalSpendableBalance.toLocaleString('en-IN')}) is less than ₹${cartGrandTotal.toLocaleString('en-IN')}. Enable split payment with Razorpay instead.`
            : 'Insufficient withdrawal wallet balance. Please pay via Razorpay.',
          'error'
        );
        return;
      }

      setIsProcessing(true);
      try {
        const orderRes = await orderService.createOrder({
          paymentMethod: 'WALLET',
          paymentMode: 'WALLET',
          walletAmount: cartGrandTotal,
          useCurrentWeekBalance: true,
          currentWeekWalletAmount: currentWeekWalletDeduction,
          availableWalletAmount: availableWalletDeduction,
          totalAmount: cartGrandTotal,
          memberId: user?.id || '',
          orderType: resolvedOrderType,
          items: orderItemsPayload,
          shippingDetails,
        });

        if (!orderRes.success) {
          throw new Error(extractErrorMessage(orderRes, 'Wallet payment failed. Please check your available balance.'));
        }

        await Promise.all([syncLiveWallet(), refreshWallet()]);

        placeOrder({
          skipRemoteCreate: true,
          serverOrder: orderRes.data,
          shippingAddress: {
            name: shippingDetails.fullName,
            phone: shippingDetails.phone,
            address: shippingDetails.address,
            city: shippingDetails.city,
            state: shippingDetails.state,
            pincode: shippingDetails.pincode,
          },
          paymentMethod: `${brandName} Associate Wallet`,
        });

        showToast(`₹${cartGrandTotal.toLocaleString('en-IN')} debited from your Associate Wallet!`, 'success');
        triggerConfetti();
        setIsProcessing(false);
        router.push('/order-success');
        return;
      } catch (err: any) {
        setIsProcessing(false);
        showToast(normalizeThrownError(err, 'Unable to process wallet payment'), 'error');
        return;
      }
    }

    // 2. Razorpay Full or Hybrid (Wallet + Razorpay) Payment Gateway Flow
    if (isRazorpayFlow) {
      setIsProcessing(true);
      try {
        const isHybrid = walletDeduction > 0 && razorpayPayable > 0;

        // Step A: Request genuine Razorpay Order from backend via apiClient (uses NEXT_PUBLIC_API_BASE_URL + JWT)
        const orderData = await orderService.createRazorpayOrder({
          amount: razorpayPayable,
          totalOrderAmount: cartGrandTotal,
          walletAmount: walletDeduction,
          useCurrentWeekBalance: walletDeduction > 0,
          currentWeekWalletAmount: currentWeekWalletDeduction,
          availableWalletAmount: availableWalletDeduction,
          paymentMode: isHybrid ? 'HYBRID' : 'RAZORPAY',
          memberId: user?.id || '',
          orderType: resolvedOrderType,
          items: orderItemsPayload,
          shippingDetails,
        });

        if (!orderData.success || !orderData.data) {
          throw new Error(extractErrorMessage(orderData, 'Failed to initialize Razorpay checkout'));
        }

        const rzpOrderId = orderData.data.razorpayOrderId || orderData.data.orderId || orderData.data.id;
        const internalOrderId = orderData.data.internalOrderId;
        const amount = orderData.data.amount;
        const currency = orderData.data.currency;
        const keyId = orderData.data.keyId;

        if (!rzpOrderId || !keyId) {
          throw new Error('Backend did not return a valid Razorpay order ID and key.');
        }

        // Step B: Load Razorpay SDK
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

        // Step C: Open Razorpay modal for razorpayPayable
        const options = {
          key: keyId,
          amount,
          currency: currency || 'INR',
          name: brandName,
          description: isHybrid
            ? `Split Checkout: ₹${walletDeduction} Wallet + ₹${razorpayPayable} Online`
            : hasActivationKit
            ? 'Official Starter Package Activation Kit'
            : `Order Payment (${cart.length} item${cart.length > 1 ? 's' : ''})`,
          order_id: rzpOrderId,
          prefill: {
            name: shippingDetails.fullName || user?.name || '',
            email: shippingDetails.email || user?.email || '',
            contact: shippingDetails.phone?.replace(/[^0-9]/g, '').slice(-10) || '',
          },
          theme: { color: '#0c4a6e' },
          handler: async function (response: any) {
            try {
              // Step D: Cryptographic signature verification + hybrid wallet deduction on backend
              const verifyData = await orderService.verifyRazorpayOrder({
                orderId: internalOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                paymentMode: isHybrid ? 'HYBRID' : 'RAZORPAY',
                walletAmount: walletDeduction,
                useCurrentWeekBalance: walletDeduction > 0,
                currentWeekWalletAmount: currentWeekWalletDeduction,
                availableWalletAmount: availableWalletDeduction,
                amount: razorpayPayable,
                totalAmount: cartGrandTotal,
                memberId: user?.id || '',
                items: orderItemsPayload,
                shippingDetails,
              });

              if (verifyData.success) {
                await Promise.all([syncLiveWallet(), refreshWallet()]);

                placeOrder({
                  skipRemoteCreate: true,
                  serverOrder: verifyData.data,
                  shippingAddress: {
                    name: shippingDetails.fullName,
                    phone: shippingDetails.phone,
                    address: shippingDetails.address,
                    city: shippingDetails.city,
                    state: shippingDetails.state,
                    pincode: shippingDetails.pincode,
                  },
                  paymentMethod: isHybrid
                    ? `Hybrid (₹${walletDeduction.toLocaleString('en-IN')} Wallet + ₹${razorpayPayable.toLocaleString('en-IN')} Razorpay)`
                    : 'Razorpay Secure Checkout (UPI/Card/NetBanking)',
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpaySignature: response.razorpay_signature,
                });

                showToast(
                  isHybrid
                    ? `Order confirmed! ₹${walletDeduction.toLocaleString('en-IN')} Wallet + ₹${razorpayPayable.toLocaleString('en-IN')} Razorpay verified.`
                    : `Payment of ₹${razorpayPayable.toLocaleString('en-IN')} verified via Razorpay!`,
                  'success'
                );
                triggerConfetti();
                setIsProcessing(false);
                router.push('/order-success');
              } else {
                showToast(extractErrorMessage(verifyData, 'Payment signature verification failed.'), 'error');
                setIsProcessing(false);
              }
            } catch (err: any) {
              showToast(normalizeThrownError(err, 'Payment verification encountered an issue'), 'error');
              setIsProcessing(false);
            }
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        return;
      } catch (err: any) {
        setIsProcessing(false);
        showToast(normalizeThrownError(err, 'Failed to start Razorpay checkout'), 'error');
        return;
      }
    }

    // 3. Offline / Manual Methods (UPI QR, COD)
    setIsProcessing(true);
    try {
      const orderRes = await orderService.createOrder({
        paymentMethod: paymentMethod === 'upi-qr' ? 'UPI_QR' : 'COD',
        totalAmount: cartGrandTotal,
        memberId: user?.id || '',
        items: orderItemsPayload,
        shippingDetails,
      });
      if (!orderRes?.success) {
        throw new Error(extractErrorMessage(orderRes, 'Failed to place order'));
      }

      placeOrder({
        skipRemoteCreate: true,
        serverOrder: orderRes?.data,
        shippingAddress: {
          name: shippingDetails.fullName,
          phone: shippingDetails.phone,
          address: shippingDetails.address,
          city: shippingDetails.city,
          state: shippingDetails.state,
          pincode: shippingDetails.pincode
        },
        paymentMethod: paymentMethod === 'upi-qr'
          ? 'UPI Dynamic QR (PhonePe/GPay)'
          : 'Cash on Delivery (COD)'
      });

      setIsProcessing(false);
      triggerConfetti();
      router.push('/order-success');
    } catch (err: any) {
      setIsProcessing(false);
      showToast(normalizeThrownError(err, 'Failed to place order'), 'error');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-[#0c4a6e] border border-[#38bdf8]/40 flex items-center justify-center text-[#38bdf8] shadow-xl">
          <Lock className="w-10 h-10 text-[#38bdf8]" />
        </div>
        <div className="space-y-2">
          <span className="inline-block text-xs font-black uppercase tracking-widest text-[#0c4a6e] bg-sky-50 px-3.5 py-1 rounded-full border border-sky-200 mb-2 sm:mb-3">
            Registration Required
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Please Register or Log In to Checkout
          </h2>
        </div>
        <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
          Associate ID is required to credit Business Volume (BV) and process your order through the direct distribution network.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={() => setCurrentPage('register')}
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-sky-900/30 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#bae6fd]" />
            <span>Register Free Now (₹0 Fee)</span>
          </button>
          <button
            onClick={() => setCurrentPage('login')}
            className="px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Login to Existing Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Checkout Title */}
      <div className="pb-6 border-b border-slate-200 flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0c4a6e] uppercase tracking-wider mb-2 sm:mb-2.5">
            <Lock className="w-3.5 h-3.5" />
            256-Bit SSL Encrypted Checkout
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Complete Your Payment</h1>
        </div>
        <div className="flex items-center gap-3">
          {hasActivationKit && accountStatus !== 'ACTIVE' ? (
            <div className="hidden sm:flex items-center gap-2 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200 text-xs text-emerald-900">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Starter Kit Order • <strong>Instant Activation</strong></span>
            </div>
          ) : accountStatus !== 'ACTIVE' ? (
            <div className="hidden sm:flex items-center gap-2 bg-amber-50 px-3.5 py-1.5 rounded-xl border border-amber-200 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Unactivated Account • <strong>0 BV Credited</strong></span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 bg-sky-50 px-3.5 py-1.5 rounded-xl border border-sky-200 text-xs text-[#0c4a6e]">
              <Sparkles className="w-4 h-4 text-[#0c4a6e]" />
              <span>Qualifies <strong>{cartTotalBV} BV</strong> on Associate ID</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => router.push('/cart')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go to Cart</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Form: Delivery & Payment Details */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Step 1: Delivery Address Form */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#0c4a6e] text-white font-black flex items-center justify-center text-sm">
                1
              </div>
              <h2 className="text-lg font-black text-slate-900">Delivery Address &amp; Associate Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    name="fullName"
                    value={shippingDetails.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number (For Courier OTP)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    name="phone"
                    value={shippingDetails.phone}
                    onChange={handleInputChange}
                    placeholder="Enter 10-digit mobile number"
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (For Tax Invoice)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    name="email"
                    value={shippingDetails.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Shipping Street Address</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    name="address"
                    value={shippingDetails.address}
                    onChange={handleInputChange}
                    placeholder="House no., street, landmark"
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={shippingDetails.city}
                  onChange={handleInputChange}
                  placeholder="Enter city"
                  required
                  className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={shippingDetails.pincode}
                  onChange={handleInputChange}
                  placeholder="Enter 6-digit pincode"
                  required
                  className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e]"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Payment Method Selection */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#0c4a6e] text-white font-black flex items-center justify-center text-sm">
                2
              </div>
              <h2 className="text-lg font-black text-slate-900">Select Payment Method</h2>
            </div>

            <div className="space-y-3">
              
              {/* Option 1: Razorpay Payment Gateway (PRIMARY / RECOMMENDED) */}
              <label 
                className={`flex items-start gap-4 p-4.5 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'razorpay' 
                    ? 'border-[#0c4a6e] bg-gradient-to-br from-sky-50/90 via-emerald-50/40 to-sky-50/70 shadow-md ring-2 ring-[#0c4a6e]/30' 
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 accent-[#0c4a6e]"
                />
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#0c4a6e] text-white flex items-center justify-center shadow-xs">
                        <Zap className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-extrabold text-slate-900 text-sm">
                        Pay via Razorpay (UPI, Cards, NetBanking)
                      </span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-white px-2.5 py-0.5 rounded-full border border-emerald-300 shadow-xs">
                      Live Gateway • Instant
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Pay securely using <strong>Google Pay, PhonePe, Paytm, Any UPI</strong>, <strong>Credit/Debit Cards (Visa/Mastercard/RuPay)</strong>, or <strong>50+ NetBanking banks</strong>.
                  </p>

                  {/* Active Razorpay Preview Box */}
                  {paymentMethod === 'razorpay' && (
                    <div className="mt-2 p-3 bg-white rounded-xl border border-sky-200 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 font-medium">Gateway Service:</span>
                        <span className="font-bold text-[#0c4a6e] flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          Razorpay Standard Checkout (Active)
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 font-medium">Payable via Razorpay:</span>
                        <span className="text-sm font-black text-[#0c4a6e]">
                          ₹{razorpayPayable.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {canHybridWallet && (
                        <div className="pt-2 border-t border-slate-100">
                          <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg bg-sky-50 border border-sky-200">
                            <input
                              type="checkbox"
                              checked={useHybridWallet}
                              onChange={(e) => setUseHybridWallet(e.target.checked)}
                              className="mt-0.5 accent-[#0c4a6e]"
                            />
                            <span className="text-[11px] font-bold text-[#0c4a6e] leading-snug">
                              Use ₹{totalSpendableBalance.toLocaleString('en-IN')} from Withdrawal Wallet (Current Week: ₹{livePendingBalance.toLocaleString('en-IN')} + Available: ₹{liveAvailableBalance.toLocaleString('en-IN')}) and pay remaining ₹
                              {(cartGrandTotal - totalSpendableBalance).toLocaleString('en-IN')} via Razorpay
                            </span>
                          </label>
                        </div>
                      )}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1 items-center">
                        <span className="text-[10px] text-slate-400 mr-1 font-semibold">Supported:</span>
                        {['UPI QR', 'GPay', 'PhonePe', 'Paytm', 'Visa', 'Mastercard', 'RuPay', 'NetBanking'].map((badge) => (
                          <span key={badge} className="text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold border border-slate-200">
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </label>
              
              {/* Option 2: UPI QR Code (Manual Scan Simulation) */}
              <label 
                className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'upi-qr' 
                    ? 'border-[#0c4a6e] bg-sky-50/50 shadow-sm' 
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'upi-qr'}
                  onChange={() => setPaymentMethod('upi-qr')}
                  className="mt-1 accent-[#0c4a6e]"
                />
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-[#0c4a6e]" />
                      <span className="font-bold text-slate-900 text-sm">Instant UPI QR Code</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-xl">
                      Zero Fees
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Scan using Google Pay, PhonePe, Paytm, CRED or any BHIM UPI app.
                  </p>

                  {/* Interactive QR Simulation Box */}
                  {paymentMethod === 'upi-qr' && (
                    <div className="mt-3 p-4 bg-white rounded-xl border border-sky-200 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                      <div className="w-28 h-28 bg-[#0c4a6e] p-2 rounded-xl flex flex-col items-center justify-center text-white shrink-0 shadow">
                        <QrCode className="w-20 h-20 text-[#38bdf8]" />
                        <span className="text-[9px] font-mono text-sky-200">SCAN TO PAY</span>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="font-bold text-slate-900">{brandName} Official Merchant UPI</div>
                        <div className="font-mono text-slate-500 text-[11px]">fltrading@okhdfcbank</div>
                        <div className="text-[11px] text-sky-700 font-semibold">
                          Amount: <strong>₹{cartGrandTotal.toLocaleString('en-IN')}</strong> (Instant Auto-Verify)
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Click "Confirm &amp; Pay" below to simulate instant payment confirmation.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </label>

              {/* Option 3: Associate Wallet Balance */}
              <div
                className={`p-4 rounded-xl border transition-all ${
                  paymentMethod === 'wallet'
                    ? 'border-[#0c4a6e] bg-sky-50/50 shadow-sm'
                    : !canFullWallet
                    ? 'border-slate-200 bg-slate-50/60'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <label className={`flex items-start gap-4 ${canFullWallet ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'wallet'}
                    disabled={!canFullWallet}
                    onChange={() => {
                      if (canFullWallet) {
                        setPaymentMethod('wallet');
                        setUseHybridWallet(false);
                      }
                    }}
                    className="mt-1 accent-[#0c4a6e] disabled:opacity-50"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-[#0c4a6e]" />
                        <span className="font-bold text-slate-900 text-sm">{brandName} Withdrawal Wallet</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-[#0c4a6e]">
                          {walletSyncing
                            ? 'Syncing balance...'
                            : `Spendable: ₹${totalSpendableBalance.toLocaleString('en-IN')}`}
                        </span>
                        {livePendingBalance > 0 && (
                          <span className="text-[10px] font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                            Current Week: ₹{livePendingBalance.toLocaleString('en-IN')}
                          </span>
                        )}
                        {liveAvailableBalance > 0 && (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            Available: ₹{liveAvailableBalance.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      Spend directly from your current week&apos;s generated withdrawal amount and available wallet balance (deducted immediately from your withdrawal wallet).
                    </p>

                    {!walletSyncing && !canFullWallet && (
                      <div className="pt-1 space-y-2">
                        <p className="text-[11px] font-semibold text-rose-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {totalSpendableBalance <= 0
                              ? 'No withdrawal wallet balance available right now.'
                              : `Withdrawal wallet balance (₹${totalSpendableBalance.toLocaleString('en-IN')}) is below order total (₹${cartGrandTotal.toLocaleString('en-IN')}).`}
                          </span>
                        </p>
                        {canHybridWallet && (
                          <label className="flex items-start gap-2.5 cursor-pointer p-2.5 rounded-lg bg-sky-50 border border-sky-200">
                            <input
                              type="checkbox"
                              checked={isRazorpayFlow && useHybridWallet}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setUseHybridWallet(checked);
                                if (checked && !isRazorpayFlow) {
                                  setPaymentMethod('razorpay');
                                }
                              }}
                              className="mt-0.5 accent-[#0c4a6e]"
                            />
                            <span className="text-[11px] font-bold text-[#0c4a6e]">
                              Use ₹{totalSpendableBalance.toLocaleString('en-IN')} from Withdrawal Wallet (Current Week: ₹{livePendingBalance.toLocaleString('en-IN')} + Available: ₹{liveAvailableBalance.toLocaleString('en-IN')}) and pay remaining ₹
                              {(cartGrandTotal - totalSpendableBalance).toLocaleString('en-IN')} via Razorpay
                            </span>
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                </label>
              </div>

              {/* Option 4: Direct Credit/Debit Card via Razorpay */}
              <label 
                className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'card' 
                    ? 'border-[#0c4a6e] bg-sky-50/50 shadow-sm' 
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  className="mt-1 accent-[#0c4a6e]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#0c4a6e]" />
                    <span className="font-bold text-slate-900 text-sm">Credit / Debit Card (via Razorpay)</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Visa, Mastercard, RuPay &amp; American Express processed via 256-bit secure gateway.
                  </p>
                </div>
              </label>

              {/* Option 5: Cash on Delivery */}
              <label 
                className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'cod' 
                    ? 'border-[#0c4a6e] bg-sky-50/50 shadow-sm' 
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-[#0c4a6e]"
                />
                <div className="flex-1">
                  <span className="font-bold text-slate-900 text-sm">Cash on Delivery (COD)</span>
                  <p className="text-xs text-slate-500 mt-1">
                    Pay in cash upon courier delivery at your doorstep.
                  </p>
                </div>
              </label>

            </div>
          </div>

        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6 sticky top-28">
            <h3 className="text-lg font-black text-slate-900 pb-3 border-b border-slate-100">
              Order Review
            </h3>

            {/* Cart Items Miniature */}
            <div className="space-y-3 max-h-56 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs py-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{item.quantity}×</span>
                    <span className="text-slate-700 truncate max-w-[180px]">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="pt-4 border-t border-slate-200 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Taxable Product Value:</span>
                <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Goods &amp; Services Tax (GST 0%):</span>
                <span>₹0</span>
              </div>
              <div className="flex justify-between">
                <span>Courier Express Shipping:</span>
                <span className="font-bold text-emerald-600">FREE</span>
              </div>
              {accountStatus === 'ACTIVE' && !hasActivationKit && (
                <div className="flex justify-between p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-[#0c4a6e]">
                  <span className="font-bold">BV Points Allocated:</span>
                  <span className="font-black text-sm">{cartTotalBV} BV</span>
                </div>
              )}
              {hasActivationKit && accountStatus !== 'ACTIVE' ? (
                <div className="p-3 rounded-xl bg-gradient-to-r from-sky-50 to-emerald-50 border border-sky-200 text-xs text-sky-950 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#0c4a6e] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-[#0c4a6e]">Associate ID Activation Included:</span>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Completing payment for this Starter Kit will automatically activate your associate membership and unlock 8-level generation earnings.
                    </p>
                  </div>
                </div>
              ) : accountStatus !== 'ACTIVE' ? (
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                  Notice: Account pending ₹1,500 kit activation. Products purchased will not credit BV or matrix commissions until activated.
                </div>
              ) : null}
            </div>

            {/* Grand Total */}
            <div className="pt-4 border-t-2 border-slate-900 space-y-2">
              {walletDeduction > 0 && (isRazorpayFlow || paymentMethod === 'wallet') && (
                <>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Order Total:</span>
                    <span className="font-bold text-slate-900">₹{cartGrandTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-700 font-bold">
                    <span>Withdrawal Wallet Applied:</span>
                    <span>-₹{walletDeduction.toLocaleString('en-IN')}</span>
                  </div>
                  {currentWeekWalletDeduction > 0 && (
                    <div className="flex justify-between text-[11px] text-sky-700">
                      <span>From Current Week Withdrawal:</span>
                      <span>₹{currentWeekWalletDeduction.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {availableWalletDeduction > 0 && (
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>From Available Wallet:</span>
                      <span>₹{availableWalletDeduction.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">
                  {walletDeduction > 0 && isRazorpayFlow ? 'Remaining via Razorpay:' : 'Total Payable:'}
                </span>
                <div className="text-right">
                  <span className="text-2xl font-black text-[#0c4a6e]">
                    ₹{(isRazorpayFlow ? razorpayPayable : cartGrandTotal).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-slate-400 block">All Taxes Included</span>
                </div>
              </div>
            </div>

            {/* Submit Payment CTA */}
            <button
              onClick={handleCompleteOrder}
              disabled={isProcessing || (paymentMethod === 'wallet' && !canFullWallet)}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white font-extrabold text-xs uppercase tracking-wider hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] hover:text-white shadow-xl shadow-sky-950/40 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>
                    {paymentMethod === 'wallet'
                      ? 'Processing Wallet Payment...'
                      : isRazorpayFlow
                      ? 'Connecting to Razorpay...'
                      : 'Processing Order...'}
                  </span>
                </div>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#38bdf8]" />
                  <span>
                    {isRazorpayFlow && walletDeduction > 0
                      ? `Pay ₹${walletDeduction.toLocaleString('en-IN')} Wallet + ₹${razorpayPayable.toLocaleString('en-IN')} via Razorpay`
                      : isRazorpayFlow
                      ? `Pay ₹${razorpayPayable.toLocaleString('en-IN')} via Razorpay`
                      : paymentMethod === 'wallet'
                      ? `Pay ₹${cartGrandTotal.toLocaleString('en-IN')} via Wallet`
                      : hasActivationKit && accountStatus !== 'ACTIVE'
                      ? `Confirm Payment & Activate ID (₹${cartGrandTotal.toLocaleString('en-IN')})`
                      : `Confirm & Pay ₹${cartGrandTotal.toLocaleString('en-IN')}`}
                  </span>
                </>
              )}
            </button>

            <div className="text-center text-[10px] text-slate-400 space-y-1">
              <p>• Official GST Tax Invoice will be generated instantly upon confirmation.</p>
              <p>• Covered by {brandName} 100% Quality &amp; Replacement Guarantee.</p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default CheckoutPage;
