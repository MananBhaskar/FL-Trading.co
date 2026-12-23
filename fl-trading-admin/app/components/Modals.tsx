'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  UserPlus,
  PackagePlus,
  CheckCircle2,
  UploadCloud,
  Trash2,
  Eye,
  EyeOff,
  KeyRound,
  AlertTriangle,
  Loader2,
  Check,
  QrCode,
  Banknote,
  ShoppingBag,
  Smartphone,
  User,
  Phone,
  Mail,
  Lock,
  CreditCard,
  ArrowRight
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate } from '../types';
import { productService } from '../services/productService';
import { validateAssociateFields, validateProductForm } from '../utils/validation';
import { CustomSelect } from './CustomSelect';

// ==================== REGISTER ASSOCIATE MODAL / PAGE ====================
export const RegisterAssociateModal: React.FC<{ isOpen: boolean; onClose: () => void; asPage?: boolean }> = ({
  isOpen,
  onClose,
  asPage = false
}) => {
  const { addAssociate, addOrder, getAssociateById, associates, products, t, tr } = useAdmin();
  const [formData, setFormData] = useState({
    sponsorId: '',
    sponsorName: 'FL Trading.co Company Desk (Direct Onboarding)',
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'Female',
    city: '',
    state: 'Delhi NCR',
    pan: ''
  });
  const [registrationStep, setRegistrationStep] = useState<1 | 2>(1);
  const [createdAssociate, setCreatedAssociate] = useState<Associate | null>(null);
  const [offlinePaymentMode, setOfflinePaymentMode] = useState<'CASH' | 'UPI'>('CASH');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [orderQty, setOrderQty] = useState<number>(1);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [upiRef, setUpiRef] = useState<string>('');
  const [qrImgFailed, setQrImgFailed] = useState<boolean>(false);
  const [isGeneratingScanner, setIsGeneratingScanner] = useState<boolean>(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState<boolean>(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [razorpayOrder, setRazorpayOrder] = useState<{
    orderId: string;
    amount: number;
    keyId: string;
    qrId: string | null;
    qrImageUrl: string | null;
    paid: boolean;
    paymentId?: string | null;
  } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const activationKits = useMemo(
    () =>
      products.filter(
        p => p.isStarterKit || (p.category || '').trim().toLowerCase().includes('starter kit')
      ),
    [products]
  );

  const resetForm = () => {
    setFormData({
      sponsorId: '',
      sponsorName: 'FL Trading.co Company Desk (Direct Onboarding)',
      name: '',
      phone: '',
      email: '',
      password: '',
      confirmPassword: '',
      gender: 'Female',
      city: '',
      state: 'Delhi NCR',
      pan: ''
    });
    setRegistrationStep(1);
    setCreatedAssociate(null);
    setOfflinePaymentMode('CASH');
    const defaultKit = activationKits[0] || null;
    setSelectedProductId(defaultKit?.id || '');
    setOrderQty(1);
    setCustomAmount(defaultKit ? String(Number(defaultKit.price || 0)) : '');
    setUpiRef('');
    setQrImgFailed(false);
    setRazorpayOrder(null);
    setScannerError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError(null);
    setFieldErrors({});
  };

  const selectedProduct = activationKits[0] || null;

  useEffect(() => {
    if (!isOpen) return;
    if (selectedProduct && selectedProductId !== selectedProduct.id) {
      setSelectedProductId(selectedProduct.id);
      setCustomAmount(String(Number(selectedProduct.price || 0)));
    } else if (selectedProduct && customAmount.trim() === '') {
      setCustomAmount(String(Number(selectedProduct.price || 0)));
    }
  }, [isOpen, selectedProduct, selectedProductId, customAmount]);
  const calculatedProductAmount = selectedProduct ? Number(selectedProduct.price || 0) * Math.max(1, orderQty) : 0;
  const parsedCustomAmount = Number(customAmount);
  const offlineOrderAmount =
    customAmount.trim() !== '' && Number.isFinite(parsedCustomAmount) && parsedCustomAmount > 0
      ? parsedCustomAmount
      : calculatedProductAmount;
  const offlineOrderBv = selectedProduct ? Number(selectedProduct.bv || 0) * Math.max(1, orderQty) : 0;

  const openRazorpayCheckout = async (orderData: {
    orderId: string;
    amount: number;
    keyId: string;
  }) => {
    if (typeof window !== 'undefined' && !(window as unknown as { Razorpay?: unknown }).Razorpay) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load Razorpay Checkout script'));
        document.body.appendChild(script);
      });
    }
    const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
    const rzp = new RazorpayCtor({
      key: orderData.keyId,
      amount: Math.round(orderData.amount * 100),
      currency: 'INR',
      name: 'FL Trading.co',
      description: selectedProduct?.name || 'Offline Order Payment',
      order_id: orderData.orderId,
      prefill: {
        name: (createdAssociate?.name || formData.name).trim(),
        email: (createdAssociate?.email || formData.email).trim(),
        contact: (createdAssociate?.phone || formData.phone).replace(/\D/g, '').slice(-10)
      },
      handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const vRes = await fetch('/api/razorpay/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(response)
        });
        const vJson = await vRes.json().catch(() => null);
        if (vRes.ok && vJson?.paid) {
          setRazorpayOrder(prev => prev ? { ...prev, paid: true, paymentId: response.razorpay_payment_id } : prev);
          setUpiRef(response.razorpay_payment_id);
          await completeActivationOrder({
            mode: 'UPI',
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
          });
        } else {
          setScannerError(vJson?.error || 'Payment verification failed');
        }
      }
    });
    rzp.open();
  };

  const handleGenerateRazorpayScanner = async () => {
    const amountToCharge = Number(customAmount);
    if (!Number.isFinite(amountToCharge) || amountToCharge <= 0) {
      setScannerError('Please enter a valid amount greater than ₹0.');
      return;
    }
    setScannerError(null);
    setQrImgFailed(false);
    setIsGeneratingScanner(true);
    try {
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountToCharge,
          productName: selectedProduct?.name || 'Offline Order',
          customerName: (createdAssociate?.name || formData.name).trim(),
          customerPhone: (createdAssociate?.phone || formData.phone).trim()
        })
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.data) {
        throw new Error(json?.error || 'Failed to create Razorpay order');
      }
      const orderData = {
        orderId: json.data.orderId,
        amount: json.data.amount,
        keyId: json.data.keyId,
        qrId: json.data.qrId || null,
        qrImageUrl: json.data.qrImageUrl || null,
        paid: false
      };
      setRazorpayOrder(orderData);
      await openRazorpayCheckout(orderData);
    } catch (err: unknown) {
      setScannerError(err instanceof Error ? err.message : 'Failed to open Razorpay');
    } finally {
      setIsGeneratingScanner(false);
    }
  };

  const handleOpenRazorpayCheckout = async () => {
    if (!razorpayOrder) return;
    setScannerError(null);
    try {
      await openRazorpayCheckout(razorpayOrder);
    } catch (err: unknown) {
      setScannerError(err instanceof Error ? err.message : 'Unable to open Razorpay Checkout');
    }
  };

  const handleVerifyQrPayment = async () => {
    if (!razorpayOrder) return;
    setScannerError(null);
    setIsVerifyingPayment(true);
    try {
      const res = await fetch('/api/razorpay/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: razorpayOrder.orderId,
          ...(razorpayOrder.qrId ? { qrId: razorpayOrder.qrId } : {})
        })
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.paid) {
        setRazorpayOrder(prev => prev ? { ...prev, paid: true, paymentId: json.paymentId || prev.paymentId } : prev);
        if (json.paymentId) setUpiRef(json.paymentId);
      } else {
        setScannerError(json?.error || 'Payment not received yet. Please ask customer to scan & pay.');
      }
    } catch (err: unknown) {
      setScannerError(err instanceof Error ? err.message : 'Failed to verify payment status');
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  useEffect(() => {
    if (isOpen) resetForm();
  }, [isOpen]);

  useEffect(() => {
    const rawCode = formData.sponsorId.trim().toUpperCase();
    if (!rawCode || rawCode === 'SSH-10001' || rawCode === 'FLT-10001' || rawCode === 'ADMIN@FLTRADING.IN') {
      setFormData(prev => ({
        ...prev,
        sponsorName: 'FL Trading.co Company Desk (Direct Onboarding)'
      }));
      setFieldErrors(prev => {
        if (!prev.sponsorId) return prev;
        const next = { ...prev };
        delete next.sponsorId;
        return next;
      });
      return;
    }

    const matched = associates.find(
      a =>
        a.id.toUpperCase() === rawCode ||
        (a.referralCode && a.referralCode.toUpperCase() === rawCode)
    );
    if (matched) {
      setFormData(prev => ({ ...prev, sponsorName: matched.name }));
      setFieldErrors(prev => {
        if (!prev.sponsorId) return prev;
        const next = { ...prev };
        delete next.sponsorId;
        return next;
      });
    } else {
      setFormData(prev => ({ ...prev, sponsorName: '' }));
    }
  }, [formData.sponsorId, associates]);

  const handleCloseModal = () => {
    if (isSubmitting) return;
    if (registrationStep === 2) {
      resetForm();
    }
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) handleCloseModal();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, registrationStep]);

  if (!isOpen) return null;

  const handleSubmitStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanPhoneRaw = formData.phone.replace(/\D/g, '');
    const phoneDigits =
      cleanPhoneRaw.length > 10 && cleanPhoneRaw.startsWith('91')
        ? cleanPhoneRaw.slice(-10)
        : cleanPhoneRaw;

    const errors = validateAssociateFields(
      {
        name: formData.name,
        phone: phoneDigits,
        email: formData.email,
        password: formData.password,
        pan: formData.pan,
        requireEmail: true,
        requirePassword: true,
      },
      t
    );

    if (formData.password && formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match.';
    } else if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please re-enter your password to confirm.';
    }

    if (!formData.pan.trim()) {
      errors.pan = 'PAN Card number is required.';
    }

    const rawSponsor = formData.sponsorId.trim().toUpperCase();
    if (rawSponsor && rawSponsor !== 'SSH-10001' && rawSponsor !== 'FLT-10001') {
      const matchedSponsor = associates.find(
        a =>
          a.id.toUpperCase() === rawSponsor ||
          (a.referralCode && a.referralCode.toUpperCase() === rawSponsor)
      );
      if (!matchedSponsor) {
        errors.sponsorId = 'Sponsor ID not found in active records.';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});
    setFormError(null);

    setIsSubmitting(true);
    try {
      const createdUser = await addAssociate({
        name: formData.name.trim(),
        phone: phoneDigits,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        gender: formData.gender,
        sponsorCode: rawSponsor && rawSponsor !== 'SSH-10001' && rawSponsor !== 'FLT-10001' ? rawSponsor : undefined,
        sponsorId: rawSponsor || 'FLT-10001',
        sponsorName: formData.sponsorName || 'FL Trading.co Company Desk',
        isActivated: false,
        status: 'INACTIVE',
        rank: 'Registered Associate',
        bvPoints: 0,
        city: formData.city.trim() || 'Delhi',
        state: formData.state.trim() || 'Delhi NCR',
        pan: formData.pan.trim().toUpperCase(),
        kycStatus: 'Pending'
      });
      if (!createdUser) {
        setFormError('Failed to register user. Please verify the details and try again.');
        return;
      }

      let resolvedUserId =
        typeof createdUser.dbId === 'number' && Number.isFinite(createdUser.dbId) && createdUser.dbId > 0
          ? createdUser.dbId
          : undefined;

      if (!resolvedUserId) {
        const lookupKey = createdUser.referralCode || createdUser.id;
        if (lookupKey) {
          const freshUser = await getAssociateById(lookupKey);
          if (freshUser && typeof freshUser.dbId === 'number' && Number.isFinite(freshUser.dbId) && freshUser.dbId > 0) {
            resolvedUserId = freshUser.dbId;
          }
        }
      }

      setCreatedAssociate({
        ...createdUser,
        ...(resolvedUserId ? { dbId: resolvedUserId } : {}),
      });
      setRazorpayOrder(null);
      setScannerError(null);
      setFormError(null);
      setFieldErrors({});
      setRegistrationStep(2);
    } finally {
      setIsSubmitting(false);
    }
  };

  const completeActivationOrder = async (rzpOverride?: {
    mode?: 'CASH' | 'UPI';
    orderId?: string;
    paymentId?: string | null;
  }) => {
    if (isSubmitting || !createdAssociate) return;

    if (!selectedProduct) {
      setFieldErrors({ offlineOrder: 'Please select an Activation Kit to complete product purchase.' });
      setFormError('Please select an Activation Kit to complete product purchase.');
      return;
    }
    if (!Number.isFinite(offlineOrderAmount) || offlineOrderAmount <= 0) {
      setFieldErrors({ offlineOrder: 'Please enter a valid activation kit amount greater than ₹0.' });
      setFormError('Please enter a valid activation kit amount greater than ₹0.');
      return;
    }

    let resolvedUserId =
      typeof createdAssociate.dbId === 'number' && Number.isFinite(createdAssociate.dbId) && createdAssociate.dbId > 0
        ? createdAssociate.dbId
        : undefined;

    if (!resolvedUserId) {
      const lookupKey = createdAssociate.referralCode || createdAssociate.id;
      if (lookupKey) {
        const freshUser = await getAssociateById(lookupKey);
        if (freshUser && typeof freshUser.dbId === 'number' && Number.isFinite(freshUser.dbId) && freshUser.dbId > 0) {
          resolvedUserId = freshUser.dbId;
        }
      }
    }

    if (!resolvedUserId) {
      setFormError('User registered, but numeric user ID was not returned by server. Please create the Starter Kit order from Orders.');
      return;
    }

    const effectiveMode = rzpOverride?.mode ?? offlinePaymentMode;
    const effectiveOrderId = rzpOverride?.orderId ?? razorpayOrder?.orderId;
    const effectivePaymentId = rzpOverride?.paymentId ?? razorpayOrder?.paymentId ?? (upiRef.trim() || undefined);

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);
    try {
      const qty = Math.max(1, orderQty);
      const refLabel =
        effectiveMode === 'UPI'
          ? [
            effectiveOrderId ? `RZP Order: ${effectiveOrderId}` : '',
            effectivePaymentId ? `Pay ID: ${effectivePaymentId}` : ''
          ]
            .filter(Boolean)
            .join(' • ') || 'Razorpay UPI Counter'
          : 'Offline Counter Pickup';

      const cleanPhoneRaw = (createdAssociate.phone || formData.phone).replace(/\D/g, '');
      const phoneDigits =
        cleanPhoneRaw.length > 10 && cleanPhoneRaw.startsWith('91')
          ? cleanPhoneRaw.slice(-10)
          : cleanPhoneRaw;

      const orderCreated = await addOrder({
        userId: resolvedUserId,
        orderType: 'ACTIVATION',
        amount: offlineOrderAmount,
        bv: offlineOrderBv,
        paymentMethod: effectiveMode === 'CASH' ? 'Cash (Offline)' : 'Razorpay UPI',
        courierName: refLabel,
        items: [
          {
            id: selectedProduct.id,
            name: selectedProduct.name,
            price: Number(selectedProduct.price || 0),
            quantity: qty,
            bv: Number(selectedProduct.bv || 0),
            packCount: selectedProduct.packCount
          }
        ],
        shippingAddress: {
          name: createdAssociate.name,
          phone: createdAssociate.phone || phoneDigits,
          address: 'Offline Counter Registration',
          city: createdAssociate.city || formData.city.trim() || 'Delhi',
          state: createdAssociate.state || formData.state.trim() || 'Delhi NCR',
          pincode: '110001'
        }
      });

      if (!orderCreated) {
        setFormError('User is registered as Inactive, but starter kit order creation failed. You can retry activation now without paying again.');
        return;
      }

      resetForm();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleActivateStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isGeneratingScanner || !createdAssociate) return;

    if (!selectedProduct) {
      setFieldErrors({ offlineOrder: 'Please select an Activation Kit to complete product purchase.' });
      setFormError('Please select an Activation Kit to complete product purchase.');
      return;
    }
    if (!Number.isFinite(offlineOrderAmount) || offlineOrderAmount <= 0) {
      setFieldErrors({ offlineOrder: 'Please enter a valid activation kit amount greater than ₹0.' });
      setFormError('Please enter a valid activation kit amount greater than ₹0.');
      return;
    }

    if (offlinePaymentMode === 'CASH') {
      await completeActivationOrder({ mode: 'CASH' });
      return;
    }

    // Razorpay UPI selected:
    // If already paid & verified (e.g. retrying after an order API error), complete activation directly.
    if (razorpayOrder?.paid) {
      await completeActivationOrder({ mode: 'UPI' });
      return;
    }

    // Otherwise open Razorpay Checkout immediately; handler auto-completes activation once paid.
    if (razorpayOrder) {
      await handleOpenRazorpayCheckout();
    } else {
      await handleGenerateRazorpayScanner();
    }
  };

  const handleSkipActivation = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const innerCard = (
      <div
        className={`w-full flex flex-col overflow-hidden ${
          asPage
            ? 'neu-card bg-white rounded-2xl border border-slate-200/90 shadow-sm'
            : 'bg-gradient-to-br from-[#082f49] via-[#0c4a6e] to-[#082f49] rounded-3xl shadow-2xl border border-[#0c4a6e]/30 max-w-5xl max-h-[92vh] animate-in fade-in-50 zoom-in-95'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {asPage ? (
          <div className="shrink-0 px-5 sm:px-7 py-4 bg-gradient-to-r from-[#082f49] via-[#0c4a6e] to-[#082f49] text-white flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-white text-base sm:text-lg tracking-tight">
                {tr('Associate Portal')}{' '}
                <span className="text-[#38bdf8]">{tr('Registration')}</span>
              </h3>
              <p className="text-[11px] text-sky-100/80 font-medium">
                FL TRADING.CO • SKYFEE™
              </p>
            </div>
          </div>
        ) : (
          <div className="shrink-0 relative px-5 sm:px-8 pt-5 pb-4 text-center">
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute right-4 top-4 p-2 text-sky-200/80 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-[#38bdf8]/30 text-[10px] font-extrabold tracking-widest uppercase text-sky-200 mb-1.5">
              FL TRADING.CO • SKYFEE™
            </span>
            <h3 className="font-black text-white text-xl sm:text-2xl tracking-tight">
              {tr('Associate Portal')}{' '}
              <span className="text-[#38bdf8]">{tr('Registration')}</span>
            </h3>
          </div>
        )}

        {/* Form Body */}
        <form
          onSubmit={registrationStep === 1 ? handleSubmitStep1 : handleActivateStep2}
          noValidate
          autoComplete="off"
          className={
            asPage
              ? 'bg-white p-6 sm:p-8 space-y-6 flex-1'
              : 'mx-3 sm:mx-6 mb-5 bg-white rounded-2xl sm:rounded-3xl border-t-4 border-[#0c4a6e] shadow-xl p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto'
          }
        >
          {/* 2-Step Progress Header */}
          <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-slate-200">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                registrationStep === 1
                  ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-black">
                {registrationStep === 2 ? <Check className="w-3.5 h-3.5" /> : '1'}
              </span>
              <span>{tr('Step 1: Register & Generate ID')}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                registrationStep === 2
                  ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                  : 'bg-slate-50 text-slate-500 border-slate-200'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-black">
                2
              </span>
              <span>{tr('Step 2: Activation Kit (Optional)')}</span>
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {registrationStep === 1 ? (
          <>
          {/* Two-Column Layout: Left (1 + 3 + 4), Right (2) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5 items-start">
            {/* LEFT COLUMN: 1. Sponsor Details + 3. Account Security */}
            <div className="space-y-5">
              {/* 1. SPONSOR DETAILS */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    {tr('Sponsor Details')}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  {tr('Leave blank for Direct Company')}
                </span>
              </div>

              <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Sponsor Associate ID')}</label>
                  <input
                    type="text"
                    name="sponsor_associate_code"
                    autoComplete="off"
                    value={formData.sponsorId}
                    onChange={e => {
                      setFieldErrors(prev => ({ ...prev, sponsorId: '' }));
                      setFormData({ ...formData, sponsorId: e.target.value.toUpperCase() });
                    }}
                    placeholder={tr('e.g. FLT-10001')}
                    className={`w-full px-3.5 py-2.5 text-xs font-mono bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none uppercase ${fieldErrors.sponsorId ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                      }`}
                  />
                  {fieldErrors.sponsorId && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.sponsorId}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Sponsor Name (Auto-verified)')}</label>
                  <div className="relative">
                    {(() => {
                      const hasEnteredSponsor = Boolean(formData.sponsorId.trim());
                      const isSponsorVerified = hasEnteredSponsor && Boolean(formData.sponsorName);
                      const isSponsorMissing = hasEnteredSponsor && !formData.sponsorName;
                      return (
                        <>
                          <User
                            className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                              isSponsorVerified
                                ? 'text-emerald-600'
                                : isSponsorMissing
                                  ? 'text-rose-500'
                                  : 'text-slate-400'
                            }`}
                          />
                          <input
                            type="text"
                            readOnly
                            value={formData.sponsorName || (hasEnteredSponsor ? tr('Sponsor ID not found') : '')}
                            className={`w-full pl-8 pr-3 py-2.5 text-xs border rounded-xl focus:outline-none cursor-default transition-colors ${
                              isSponsorVerified
                                ? 'bg-emerald-50 text-emerald-800 font-semibold border-emerald-300'
                                : isSponsorMissing
                                  ? 'bg-rose-50 text-rose-700 font-semibold border-rose-300'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          />
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. ACCOUNT SECURITY (CREATE PASSWORD) */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                  3
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  {tr('Account Security (Create Password)')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Enter Password *')}</label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="associate_new_password"
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={e => {
                        setFieldErrors(prev => ({ ...prev, password: '' }));
                        setFormData({ ...formData, password: e.target.value });
                      }}
                      placeholder={tr('Minimum 6 characters')}
                      className={`w-full pl-8 pr-9 py-2.5 text-xs bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${fieldErrors.password ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                        }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {fieldErrors.password ? (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.password}</p>
                  ) : (
                    <p className="text-[10px] text-slate-400 mt-1">{tr('Must be at least 6 characters long')}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Confirm Password *')}</label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="associate_confirm_password"
                      autoComplete="new-password"
                      value={formData.confirmPassword}
                      onChange={e => {
                        setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
                        setFormData({ ...formData, confirmPassword: e.target.value });
                      }}
                      placeholder={tr('Re-enter your password')}
                      className={`w-full pl-8 pr-9 py-2.5 text-xs bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${fieldErrors.confirmPassword ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                        }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(p => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword ? (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.confirmPassword}</p>
                  ) : formData.confirmPassword && formData.confirmPassword === formData.password ? (
                    <p className="text-[11px] font-semibold text-emerald-600 mt-1 flex items-center gap-1">
                      <Check className="w-3 h-3" /> {tr('Passwords match')}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* 4. PAN CARD DETAILS */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                  4
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  {tr('PAN Card Details *')}
                </span>
              </div>

              <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                    <CreditCard className="w-4 h-4 text-[#0c4a6e]" />
                    <span>{tr('PAN Card Number *')}</span>
                  </label>
                  <input
                    type="text"
                    name="associate_pan_number"
                    autoComplete="off"
                    maxLength={10}
                    value={formData.pan}
                    onChange={e => {
                      setFieldErrors(prev => ({ ...prev, pan: '' }));
                      setFormData({ ...formData, pan: e.target.value.toUpperCase() });
                    }}
                    placeholder={tr('E.G. ABCDE1234F')}
                    className={`flex-1 px-3.5 py-2.5 text-xs font-mono bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none uppercase ${fieldErrors.pan ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                      }`}
                    required
                  />
                </div>
                {fieldErrors.pan ? (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1.5">{fieldErrors.pan}</p>
                ) : (
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    {tr('10-character alphanumeric PAN issued by Income Tax Dept.')}
                  </p>
                )}
              </div>
            </div>
            </div>

            {/* RIGHT COLUMN: 2. Fresher Personal Details + 5. Offline Order */}
            <div className="space-y-5">
            {/* 2. FRESHER PERSONAL DETAILS */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  {tr('Fresher Personal Details')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Full Legal Name *')}</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="associate_full_name"
                      autoComplete="off"
                      value={formData.name}
                      onChange={e => {
                        setFieldErrors(prev => ({ ...prev, name: '' }));
                        setFormData({ ...formData, name: e.target.value });
                      }}
                      placeholder={tr('e.g. Ananya Sen')}
                      className={`w-full pl-8 pr-3 py-2.5 text-xs bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${fieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                        }`}
                      required
                    />
                  </div>
                  {fieldErrors.name && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.name}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Mobile Phone Number *')}</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.phone}
                      onChange={e => {
                        setFieldErrors(prev => ({ ...prev, phone: '' }));
                        setFormData({ ...formData, phone: e.target.value });
                      }}
                      placeholder={tr('e.g. 9876543210')}
                      className={`w-full pl-8 pr-3 py-2.5 text-xs bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${fieldErrors.phone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                        }`}
                      required
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Email Address *')}</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={e => {
                        setFieldErrors(prev => ({ ...prev, email: '' }));
                        setFormData({ ...formData, email: e.target.value });
                      }}
                      placeholder={tr('associate@example.com')}
                      className={`w-full pl-8 pr-3 py-2.5 text-xs bg-white border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${fieldErrors.email ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                        }`}
                      required
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.email}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('Gender')}</label>
                  <CustomSelect
                    value={formData.gender}
                    onChange={(val) => setFormData({ ...formData, gender: val })}
                    buttonClassName="rounded-xl py-2.5 text-xs bg-white font-semibold"
                    options={[
                      { value: 'Female', label: tr('Female') },
                      { value: 'Male', label: tr('Male') },
                      { value: 'Other', label: tr('Other') }
                    ]}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('City / Town')}</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    placeholder={tr('e.g. Pune, Jaipur, Lucknow')}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">{tr('State / Province')}</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={e => setFormData({ ...formData, state: e.target.value })}
                    placeholder={tr('Delhi NCR')}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                  />
                </div>
              </div>
            </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
            >
              <span>{tr('Cancel')}</span>
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-bold bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? tr('Registering...') : tr('Register & Generate ID')}</span>
              {!isSubmitting && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
          </>
          ) : (
          <>
            {/* Step 2: Created User Summary + Optional Activation Kit */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-black text-slate-900">
                      {createdAssociate?.name || formData.name}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
                      INACTIVE
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Member ID:{' '}
                    <strong className="font-mono text-[#0c4a6e]">
                      {createdAssociate?.referralCode || createdAssociate?.id}
                    </strong>{' '}
                    • Phone: <span className="font-mono">{createdAssociate?.phone || formData.phone}</span>
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-emerald-800 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-auto">
                User ID created! Choose whether to activate now or keep Inactive.
              </span>
            </div>

            <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#0c4a6e]" />
                  <span>{tr('Buy Activation Kit & Activate Account')}</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-500">{tr('Optional')}</span>
              </div>

              {/* Single Activation Kit Summary */}
              <div className="p-3 bg-white rounded-xl border border-sky-200/80 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {selectedProduct ? selectedProduct.name : tr('No activation kit available')}
                    </p>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-sky-50 text-[#0c4a6e] border border-sky-200 shrink-0">
                      ACTIVATION KIT
                    </span>
                  </div>
                </div>
                {selectedProduct && (
                  <strong className="text-sm font-black text-slate-900 font-mono shrink-0">
                    ₹{offlineOrderAmount.toLocaleString('en-IN')}
                  </strong>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={Boolean(razorpayOrder?.paid)}
                  onClick={() => {
                    setOfflinePaymentMode('CASH');
                    setFieldErrors(prev => ({ ...prev, offlineOrder: '' }));
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed ${offlinePaymentMode === 'CASH'
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'
                    }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>{tr('Cash')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOfflinePaymentMode('UPI');
                    setQrImgFailed(false);
                    setScannerError(null);
                    setFieldErrors(prev => ({ ...prev, offlineOrder: '' }));
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${offlinePaymentMode === 'UPI'
                      ? 'bg-[#0c4a6e] text-white border-[#0c4a6e] shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-sky-50'
                    }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{tr('Razorpay UPI')}</span>
                </button>
              </div>

              {offlinePaymentMode === 'UPI' && !razorpayOrder?.paid && (
                <p className="text-[11px] text-slate-500 font-medium">
                  Click <strong>Buy Kit &amp; Activate Account</strong> below to open Razorpay Checkout and automatically activate this ID once paid.
                </p>
              )}

              {scannerError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{scannerError}</span>
                </div>
              )}

              {offlinePaymentMode === 'UPI' && razorpayOrder && (
                <div className="p-3 bg-white rounded-xl border border-sky-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-800 flex items-center gap-2">
                      <span>{tr('Razorpay Order:')} <span className="font-mono">{razorpayOrder.orderId}</span></span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${razorpayOrder.paid
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                          }`}
                      >
                        {razorpayOrder.paid ? tr('Paid & Verified') : tr('Awaiting Payment')}
                      </span>
                    </div>
                    {razorpayOrder.paymentId && (
                      <div className="text-[11px] font-mono text-emerald-700">
                        {tr('Payment ID:')} {razorpayOrder.paymentId}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {fieldErrors.offlineOrder && (
                <p className="text-[11px] font-semibold text-rose-600">{fieldErrors.offlineOrder}</p>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleSkipActivation}
                disabled={isSubmitting || isGeneratingScanner || Boolean(razorpayOrder?.paid)}
                className="px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Skip &amp; Keep Inactive</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isGeneratingScanner || !selectedProduct}
                className="px-6 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
              >
                {(isSubmitting || isGeneratingScanner) && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {isSubmitting
                    ? 'Activating...'
                    : isGeneratingScanner
                      ? tr('Opening Razorpay...')
                      : razorpayOrder?.paid
                        ? 'Activate Account (Payment Verified)'
                        : 'Buy Kit & Activate Account'}
                </span>
              </button>
            </div>
          </>
          )}
        </form>
      </div>
  );

  if (asPage) {
    return <div className="w-full min-w-0 max-w-full">{innerCard}</div>;
  }

  return (
    <div
      className="fixed inset-0 bg-[#082f49]/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) handleCloseModal();
      }}
    >
      {innerCard}
    </div>
  );
};

// ==================== ADD PRODUCT MODAL ====================
export const AddProductModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { addProduct } = useAdmin();
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const category = 'Monthly Repurchase';
  const [price, setPrice] = useState(250);
  const [mrp, setMrp] = useState(250);
  const [packCount, setPackCount] = useState(1);
  const [padCount, setPadCount] = useState(20);
  const stockQuantity = 1000;
  const [image, setImage] = useState<string>('');
  const [imageError, setImageError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('File size should be less than 5MB.');
      return;
    }
    setImageError(null);
    setIsUploadingImage(true);
    const uploadRes = await productService.uploadProductImage(file);
    setIsUploadingImage(false);
    if (uploadRes.success && uploadRes.url) {
      setImage(uploadRes.url);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingImage) return;
    const errors: Record<string, string> = {};
    if (!name.trim()) {
      errors.name = 'Product Name is required.';
    }
    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      errors.price = 'DP Price must be greater than 0.';
    }
    if (!Number.isFinite(Number(mrp)) || Number(mrp) <= 0) {
      errors.mrp = 'MRP must be greater than 0.';
    } else if (Number(mrp) < Number(price)) {
      errors.mrp = 'MRP cannot be less than DP Price.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    const validationError = validateProductForm({
      name,
      price: Number(price),
      mrp: Number(mrp),
      bv: 0,
      packCount: Number(packCount),
      padCount: Number(padCount),
      stockQuantity,
    });
    if (validationError) {
      setImageError(validationError);
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await addProduct({
        name,
        tagline,
        category,
        price,
        mrp,
        bv: 0,
        packCount,
        padCount,
        stockQuantity,
        image: image || '/skyfee-product.jpg',
        inStock: true
      });
      if (ok) {
        setName('');
        setTagline('');
        setImage('');
        setImageError(null);
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-[#0c4a6e]" />
            <h3 className="font-bold text-slate-900 text-lg">Add New Skyfee Product</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Product Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setFieldErrors(prev => ({ ...prev, name: '' })); }}
              placeholder="e.g. Skyfee™ Overnight Heavy Flow (10 Packs)"
              className={`w-full px-3.5 py-2 text-xs border rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-slate-50'}`}
            />
            {fieldErrors.name && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.name}</p>}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Tagline / Brief</label>
            <input
              type="text"
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              placeholder="e.g. 200 Total XL Pads"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs"
            />
          </div>

          {/* Product Image Upload Section */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Product Image
            </label>

            {image ? (
              <div className="relative flex items-center gap-4 p-3 bg-sky-50/50 border border-sky-200 rounded-xl">
                <div className="w-16 h-16 bg-white rounded-lg border border-sky-100 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-xs">
                  <img
                    src={image}
                    alt="Product Preview"
                    className="w-full h-full object-contain rounded"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Image uploaded successfully
                  </p>
                  <p className="text-[11px] text-sky-600 font-medium">Ready for catalog and invoice display</p>
                  <div className="flex items-center gap-2 mt-2">
                    <label className="text-[11px] font-bold text-sky-700 bg-white px-2.5 py-1 rounded-lg border border-sky-300 hover:bg-sky-50 cursor-pointer shadow-2xs transition-colors">
                      Change Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setImage('')}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-xl p-4 text-center transition-colors bg-slate-50/60 hover:bg-sky-50/20 group"
              >
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-sky-700 hover:underline cursor-pointer">
                      Click to upload product image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-xs text-slate-500"> or drag and drop</span>
                  </div>
                  <p className="text-[10px] text-slate-400">PNG, JPG, WEBP up to 5MB</p>
                </div>
              </div>
            )}

            {imageError && (
              <p className="text-[11px] text-rose-600 font-medium mt-1">{imageError}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">DP Price (₹) *</label>
              <input
                type="number"
                min={1}
                value={price}
                onChange={e => { setPrice(Number(e.target.value)); setFieldErrors(prev => ({ ...prev, price: '' })); }}
                className={`w-full px-3.5 py-2 text-xs border rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.price ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-slate-50'}`}
              />
              {fieldErrors.price && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.price}</p>}
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">MRP (₹) *</label>
              <input
                type="number"
                min={1}
                value={mrp}
                onChange={e => { setMrp(Number(e.target.value)); setFieldErrors(prev => ({ ...prev, mrp: '' })); }}
                className={`w-full px-3.5 py-2 text-xs border rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs ${fieldErrors.mrp ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-slate-50'}`}
              />
              {fieldErrors.mrp && <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.mrp}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pack Count:</label>
              <input
                type="number"
                value={packCount}
                onChange={e => setPackCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pad Count:</label>
              <input
                type="number"
                value={padCount}
                onChange={e => setPadCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploadingImage || isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {(isUploadingImage || isSubmitting) && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {isUploadingImage
                  ? 'Uploading Image...'
                  : isSubmitting
                    ? 'Saving Product...'
                    : 'Save Product to Catalog'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== ASSOCIATE DETAIL MODAL ====================
export const AssociateDetailModal: React.FC<{
  associate: Associate | null;
  onClose: () => void;
}> = ({ associate, onClose }) => {
  const {
    getAssociateById,
    updateAssociate,
    updateAssociateStatus,
    toggleAssociateActivation,
    isAssociateEditMode,
    setIsAssociateEditMode,
    t
  } = useAdmin();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const [pendingStatusAction, setPendingStatusAction] = useState<'ACTIVATE' | 'DEACTIVATE' | null>(null);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({});

  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    city: '',
    state: '',
    gender: 'Female',
    pan: '',
    bankName: '',
    account: '',
    ifsc: '',
    upi: ''
  });

  useEffect(() => {
    setIsEditing(isAssociateEditMode);
    setShowEditPassword(true);
    setPendingStatusAction(null);
    setEditFieldErrors({});
    setEditError(null);
    if (!associate) return;

    const cleanAcc = (val?: string) => {
      const s = String(val || '').trim();
      if (!s || s.toUpperCase() === 'MASKED' || s.toLowerCase() === 'not registered') return '';
      return s;
    };

    const initialAccount = cleanAcc(associate.bankDetails?.account);
    setEditForm({
      name: associate.name || '',
      phone: associate.phone || '',
      email: associate.email || '',
      password: associate.password || '',
      city: associate.city || '',
      state: associate.state || '',
      gender: associate.gender || 'Female',
      pan: associate.pan || '',
      bankName: initialAccount ? (associate.bankDetails?.bankName || '') : (associate.bankDetails?.ifsc ? (associate.bankDetails?.bankName || '') : ''),
      account: initialAccount,
      ifsc: initialAccount || associate.bankDetails?.ifsc ? (associate.bankDetails?.ifsc || '') : '',
      upi: associate.bankDetails?.upi || ''
    });

    // Hydrate single user profile from GET /api/admin/members/:id
    let cancelled = false;
    setIsFetchingProfile(true);
    getAssociateById(associate.dbId ?? associate.referralCode ?? associate.id)
      .then(fresh => {
        if (!cancelled && fresh) {
          const freshAccount = cleanAcc(fresh.bankDetails?.account);
          setEditForm({
            name: fresh.name || '',
            phone: fresh.phone || '',
            email: fresh.email || '',
            password: fresh.password || associate.password || '',
            city: fresh.city || '',
            state: fresh.state || '',
            gender: fresh.gender || 'Female',
            pan: fresh.pan || '',
            bankName: freshAccount || fresh.bankDetails?.ifsc ? (fresh.bankDetails?.bankName || '') : '',
            account: freshAccount,
            ifsc: freshAccount || fresh.bankDetails?.ifsc ? (fresh.bankDetails?.ifsc || '') : '',
            upi: fresh.bankDetails?.upi || ''
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsFetchingProfile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [associate?.id, isAssociateEditMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    if (associate) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [associate, onClose, isSaving]);

  if (!associate) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const validationError = validateAssociateFields(
      {
        name: editForm.name,
        phone: editForm.phone,
        email: editForm.email,
        password: editForm.password,
        pan: editForm.pan,
        ifsc: editForm.ifsc,
        requireEmail: false,
        requirePassword: false,
      },
      t
    );
    const firstErr = Object.values(validationError)[0];
    if (firstErr) {
      setEditFieldErrors(validationError);
      setEditError(null);
      return;
    }
    setEditFieldErrors({});
    setEditError(null);
    setIsSaving(true);
    try {
      const trimmedBankName = editForm.bankName.trim();
      const trimmedAccount = editForm.account.trim();
      const trimmedIfsc = editForm.ifsc.trim().toUpperCase();
      const trimmedUpi = editForm.upi.trim();
      const hasBankInputs = Boolean(trimmedBankName || trimmedAccount || trimmedIfsc || trimmedUpi);

      const ok = await updateAssociate(associate.id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
        ...(editForm.password.trim() ? { password: editForm.password.trim() } : {}),
        city: editForm.city.trim(),
        state: editForm.state.trim(),
        gender: editForm.gender,
        pan: editForm.pan.trim().toUpperCase(),
        ...(hasBankInputs
          ? {
              bankDetails: {
                bankName: trimmedBankName,
                account: trimmedAccount,
                ifsc: trimmedIfsc,
                holderName: editForm.name.trim(),
                ...(trimmedUpi ? { upi: trimmedUpi } : {})
              }
            }
          : {})
      });
      if (ok) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const currentAccountStatus =
    (associate.status || (associate.isActivated ? 'ACTIVE' : 'INACTIVE')).toUpperCase();

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-5 sm:px-7 py-4 bg-gradient-to-r from-[#082f49] via-[#0c4a6e] to-[#082f49] text-white flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-black text-white text-base sm:text-lg tracking-tight">
                {associate.name}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white/15 text-sky-100 border border-white/25">
                {((associate.directCount || 0) === 0 && (associate.teamSize || 0) === 0) ||
                !associate.rank ||
                associate.rank === 'Registered Associate'
                  ? 'Unranked'
                  : associate.rank}
              </span>
              {isFetchingProfile && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-200">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Syncing...
                </span>
              )}
            </div>
            <p className="text-[11px] text-sky-100/80 font-medium mt-0.5">
              {isEditing ? 'Edit Associate Profile' : 'Associate Information'} • FL TRADING.CO • SKYFEE™
            </p>
          </div>
          <button
            type="button"
            onClick={() => !isSaving && onClose()}
            className="p-2 text-sky-200/80 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {isEditing ? (
            <form onSubmit={handleSaveProfile} noValidate className="bg-white p-6 sm:p-8 space-y-6">
              {editError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5 items-start">
                {/* LEFT COLUMN: 1. Personal Details + 2. Account Security */}
                <div className="space-y-5">
                  {/* 1. PERSONAL DETAILS */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        1
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Personal Details
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Full Name *</label>
                        <div className="relative">
                          <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={e => { setEditForm({ ...editForm, name: e.target.value }); setEditFieldErrors(prev => ({ ...prev, name: '' })); }}
                            placeholder="e.g. Ananya Sen"
                            className={`w-full pl-8 pr-3 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${editFieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                          />
                        </div>
                        {editFieldErrors.name && <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Phone *</label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={editForm.phone}
                            onChange={e => { setEditForm({ ...editForm, phone: e.target.value }); setEditFieldErrors(prev => ({ ...prev, phone: '' })); }}
                            placeholder="e.g. 9876543210"
                            className={`w-full pl-8 pr-3 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${editFieldErrors.phone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                          />
                        </div>
                        {editFieldErrors.phone && <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.phone}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Email</label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="email"
                            value={editForm.email}
                            onChange={e => { setEditForm({ ...editForm, email: e.target.value }); setEditFieldErrors(prev => ({ ...prev, email: '' })); }}
                            placeholder="e.g. associate@example.com"
                            className={`w-full pl-8 pr-3 py-2.5 text-xs border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none ${editFieldErrors.email ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                          />
                        </div>
                        {editFieldErrors.email && <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.email}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Gender</label>
                        <select
                          value={editForm.gender}
                          onChange={e => setEditForm({ ...editForm, gender: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none cursor-pointer"
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">City</label>
                        <input
                          type="text"
                          value={editForm.city}
                          onChange={e => setEditForm({ ...editForm, city: e.target.value })}
                          placeholder="e.g. New Delhi"
                          className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">State</label>
                        <input
                          type="text"
                          value={editForm.state}
                          onChange={e => setEditForm({ ...editForm, state: e.target.value })}
                          placeholder="e.g. Delhi NCR"
                          className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. ACCOUNT SECURITY (PASSWORD) */}
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                          2
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                          Account Security (Update Password)
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-[#0c4a6e] bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                        ID: {associate.id}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-2">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        <span>Password</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type={showEditPassword ? 'text' : 'password'}
                          value={editForm.password}
                          onChange={e => { setEditForm({ ...editForm, password: e.target.value }); setEditFieldErrors(prev => ({ ...prev, password: '' })); }}
                          placeholder="Enter new password to change (leave blank to keep current)"
                          className={`w-full pl-8 pr-9 py-2.5 text-xs border rounded-xl focus:outline-none focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 ${editFieldErrors.password ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowEditPassword(prev => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                          title={showEditPassword ? 'Hide password' : 'Show password'}
                        >
                          {showEditPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      {editFieldErrors.password && <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.password}</p>}
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: 3. PAN Card Details + 4. Bank & Payout Details */}
                <div className="space-y-5">
                  {/* 3. PAN CARD DETAILS */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        3
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        PAN Card Details
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                          <CreditCard className="w-4 h-4 text-[#0c4a6e]" />
                          <span>PAN Number</span>
                        </label>
                        <input
                          type="text"
                          value={editForm.pan}
                          onChange={e => { setEditForm({ ...editForm, pan: e.target.value.toUpperCase() }); setEditFieldErrors(prev => ({ ...prev, pan: '' })); }}
                          placeholder="e.g. ABCDE1234F"
                          className={`flex-1 px-3.5 py-2.5 text-xs font-mono border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none uppercase ${editFieldErrors.pan ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                        />
                      </div>
                      {editFieldErrors.pan && <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.pan}</p>}
                    </div>
                  </div>

                  {/* 4. BANK & PAYOUT DETAILS */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        4
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Bank &amp; Payout Details
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Bank Name</label>
                        <input
                          type="text"
                          value={editForm.bankName}
                          onChange={e => setEditForm({ ...editForm, bankName: e.target.value })}
                          placeholder="e.g. State Bank of India"
                          className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Account Number</label>
                        <input
                          type="text"
                          value={editForm.account}
                          onChange={e => setEditForm({ ...editForm, account: e.target.value })}
                          placeholder="e.g. 123456789012"
                          className="w-full px-3.5 py-2.5 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">IFSC Code</label>
                        <input
                          type="text"
                          value={editForm.ifsc}
                          onChange={e => { setEditForm({ ...editForm, ifsc: e.target.value.toUpperCase() }); setEditFieldErrors(prev => ({ ...prev, ifsc: '' })); }}
                          placeholder="e.g. SBIN0001234"
                          className={`w-full px-3.5 py-2.5 text-xs font-mono border rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none uppercase ${editFieldErrors.ifsc ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-white'}`}
                        />
                        {editFieldErrors.ifsc && <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.ifsc}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">UPI ID</label>
                        <input
                          type="text"
                          value={editForm.upi}
                          onChange={e => setEditForm({ ...editForm, upi: e.target.value })}
                          placeholder="e.g. name@upi"
                          className="w-full px-3.5 py-2.5 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0c4a6e] focus:ring-2 focus:ring-[#0c4a6e]/20 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 5. ACCOUNT STATUS */}
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        5
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Account Status
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-bold text-slate-700 block">Account Status:</span>
                          <span className="text-[11px] text-slate-500">
                            Requires a paid Starter Kit (ACTIVATION) order to credit upline commissions.
                          </span>
                        </div>
                        {(() => {
                          const isActive = Boolean(associate.isActivated || currentAccountStatus === 'ACTIVE');
                          return (
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isActive}
                              disabled={isTogglingStatus}
                              onClick={() => setPendingStatusAction(isActive ? 'DEACTIVATE' : 'ACTIVATE')}
                              className="inline-flex items-center gap-2.5 cursor-pointer group shrink-0 disabled:opacity-50"
                            >
                              <span
                                className={`text-xs font-extrabold ${
                                  isActive ? 'text-emerald-700' : 'text-rose-600'
                                }`}
                              >
                                {isActive ? 'Active' : 'Inactive'}
                              </span>
                              <span
                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                                  isActive ? 'bg-emerald-600' : 'bg-slate-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                                    isActive ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </span>
                            </button>
                          );
                        })()}
                      </div>

                      {pendingStatusAction && (
                        <div
                          className={`p-3 rounded-xl border text-xs space-y-2.5 ${
                            pendingStatusAction === 'ACTIVATE'
                              ? 'bg-amber-50 border-amber-200 text-amber-900'
                              : 'bg-rose-50 border-rose-200 text-rose-900'
                          }`}
                        >
                          <p className="font-semibold leading-relaxed">
                            {pendingStatusAction === 'ACTIVATE'
                              ? 'Activating an Inactive associate should correspond to a paid ₹1,500 Starter Kit (ACTIVATION) order. Direct status change without an activation order will mark the account Active with ₹0 upline contribution unless handled on the backend.'
                              : 'Confirm setting this associate to Inactive? Existing paid commissions will remain in the ledger, but future upline/payout eligibility will pause.'}
                          </p>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isTogglingStatus}
                              onClick={() => setPendingStatusAction(null)}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-[11px] font-bold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={isTogglingStatus}
                              onClick={async () => {
                                setIsTogglingStatus(true);
                                try {
                                  await toggleAssociateActivation(associate.id);
                                  setPendingStatusAction(null);
                                } finally {
                                  setIsTogglingStatus(false);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 ${
                                pendingStatusAction === 'ACTIVATE'
                                  ? 'bg-amber-600 hover:bg-amber-700'
                                  : 'bg-rose-600 hover:bg-rose-700'
                              }`}
                            >
                              {isTogglingStatus && <Loader2 className="w-3 h-3 animate-spin" />}
                              <span>
                                {pendingStatusAction === 'ACTIVATE'
                                  ? 'Confirm Activate'
                                  : 'Confirm Deactivate'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => !isSaving && onClose()}
                  disabled={isSaving}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 text-xs font-bold bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white p-6 sm:p-8 text-xs">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5 items-start">
                {/* LEFT COLUMN: 1. Personal Details + 2. Account Security */}
                <div className="space-y-5">
                  {/* 1. Personal Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        1
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Personal Details
                      </span>
                    </div>
                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Full Name:</span>
                        <strong className="text-slate-800">{associate.name || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Phone:</span>
                        <strong className="text-slate-800 font-mono">{associate.phone || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Email:</span>
                        <strong className="text-slate-800">{associate.email || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Gender:</span>
                        <strong className="text-slate-800">{associate.gender || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">City:</span>
                        <strong className="text-slate-800">{associate.city || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">State:</span>
                        <strong className="text-slate-800">{associate.state || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Joined Date:</span>
                        <strong className="text-slate-800">{associate.joinedDate || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Sponsor:</span>
                        <strong className="text-slate-800">
                          {associate.sponsorName || 'N/A'}{associate.sponsorId ? ` (${associate.sponsorId})` : ''}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* 2. Account Security */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        2
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Account Security
                      </span>
                    </div>
                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">User ID:</span>
                        <strong className="font-mono text-[#0c4a6e]">{associate.id}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Password:</span>
                        <strong className="font-mono text-slate-800">{associate.password || '••••••••'}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: 3. PAN Card Details + 4. Bank & Payout Details + 5. Account Status */}
                <div className="space-y-5">
                  {/* 3. PAN Card Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        3
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        PAN Card Details
                      </span>
                    </div>
                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
                      <div className="flex justify-between">
                        <span className="text-slate-500">PAN Number:</span>
                        <strong className="font-mono text-slate-800">{associate.pan || 'N/A'}</strong>
                      </div>
                    </div>
                  </div>

                  {/* 4. Bank & Payout Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        4
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Bank &amp; Payout Details
                      </span>
                    </div>
                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Bank Name:</span>
                        <strong className="text-slate-800">{associate.bankDetails?.bankName || 'Not Registered'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Account Number:</span>
                        <strong className="font-mono text-slate-800">
                          {associate.bankDetails?.account &&
                          associate.bankDetails.account.toUpperCase() !== 'MASKED'
                            ? associate.bankDetails.account
                            : 'Not Registered'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">IFSC Code:</span>
                        <strong className="font-mono text-slate-800">{associate.bankDetails?.ifsc || 'Not Registered'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">UPI ID:</span>
                        <strong className="font-mono text-sky-700">{associate.bankDetails?.upi || 'N/A'}</strong>
                      </div>
                    </div>
                  </div>

                  {/* 5. Account Status */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0c4a6e] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        5
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Account Status
                      </span>
                    </div>
                    <div className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                      <span className="text-slate-500">Account Status:</span>
                      {Boolean(associate.isActivated || currentAccountStatus === 'ACTIVE') ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isEditing && (
          <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-slate-200 bg-white flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
