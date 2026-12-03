'use client';

import React, { useState, useEffect } from 'react';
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
  Smartphone
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate } from '../types';
import { productService } from '../services/productService';
import { validateAssociateFields, validateProductForm } from '../utils/validation';

// ==================== REGISTER ASSOCIATE MODAL ====================
export const RegisterAssociateModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { addAssociate, addOrder, associates, products, t, tr } = useAdmin();
  const [formData, setFormData] = useState({
    sponsorId: '',
    sponsorName: 'SS Healthcare Company Desk (Direct Onboarding)',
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
  const [offlinePaymentMode, setOfflinePaymentMode] = useState<'NONE' | 'CASH' | 'UPI'>('NONE');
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

  const resetForm = () => {
    setFormData({
      sponsorId: '',
      sponsorName: 'SS Healthcare Company Desk (Direct Onboarding)',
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
    setOfflinePaymentMode('NONE');
    setSelectedProductId(products[0]?.id || '');
    setOrderQty(1);
    setCustomAmount(products[0] ? String(Number(products[0].price || 0)) : '');
    setUpiRef('');
    setQrImgFailed(false);
    setRazorpayOrder(null);
    setScannerError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError(null);
    setFieldErrors({});
  };

  const selectedProduct = products.find(p => p.id === selectedProductId) || products[0] || null;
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
      name: 'SS Healthcare',
      description: selectedProduct?.name || 'Offline Order Payment',
      order_id: orderData.orderId,
      prefill: {
        name: formData.name.trim(),
        email: formData.email.trim(),
        contact: formData.phone.replace(/\D/g, '').slice(-10)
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
          customerName: formData.name.trim(),
          customerPhone: formData.phone.trim()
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
    if (!rawCode || rawCode === 'SSH-10001') {
      setFormData(prev => ({
        ...prev,
        sponsorName: 'SS Healthcare Company Desk (Direct Onboarding)'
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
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
    if (rawSponsor && rawSponsor !== 'SSH-10001') {
      const matchedSponsor = associates.find(
        a =>
          a.id.toUpperCase() === rawSponsor ||
          (a.referralCode && a.referralCode.toUpperCase() === rawSponsor)
      );
      if (!matchedSponsor) {
        errors.sponsorId = 'Sponsor ID not found in active records.';
      }
    }

    if (offlinePaymentMode !== 'NONE' && !selectedProduct) {
      errors.offlineOrder = 'Please select a product for the offline order.';
    }
    if (offlinePaymentMode !== 'NONE' && (!Number.isFinite(offlineOrderAmount) || offlineOrderAmount <= 0)) {
      errors.offlineOrder = 'Please enter a valid order amount greater than ₹0.';
    }
    if (offlinePaymentMode === 'UPI' && !razorpayOrder) {
      errors.offlineOrder = 'Please enter the amount and click "Generate Razorpay Scanner" first.';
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
        sponsorCode: rawSponsor && rawSponsor !== 'SSH-10001' ? rawSponsor : undefined,
        sponsorId: rawSponsor || 'SSH-10001',
        sponsorName: formData.sponsorName || 'SS Healthcare Company Desk',
        isActivated: false,
        status: 'INACTIVE',
        rank: 'Registered Associate',
        bvPoints: 0,
        city: formData.city.trim() || 'Delhi',
        state: formData.state.trim() || 'Delhi NCR',
        pan: formData.pan.trim().toUpperCase(),
        kycStatus: 'Pending'
      });
      if (createdUser) {
        if (offlinePaymentMode !== 'NONE' && selectedProduct) {
          const qty = Math.max(1, orderQty);
          const refLabel =
            offlinePaymentMode === 'UPI'
              ? [
                  razorpayOrder?.orderId ? `RZP Order: ${razorpayOrder.orderId}` : '',
                  razorpayOrder?.paymentId || upiRef.trim() ? `Pay ID: ${razorpayOrder?.paymentId || upiRef.trim()}` : ''
                ]
                  .filter(Boolean)
                  .join(' • ') || 'Razorpay UPI Counter'
              : 'Offline Counter Pickup';
          await addOrder({
            userId: createdUser.dbId,
            orderType: selectedProduct.isStarterKit ? 'ACTIVATION' : 'REPURCHASE',
            amount: offlineOrderAmount,
            bv: offlineOrderBv,
            paymentMethod: offlinePaymentMode === 'CASH' ? 'Cash (Offline)' : 'Razorpay UPI',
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
              name: createdUser.name,
              phone: createdUser.phone || phoneDigits,
              address: 'Offline Counter Registration',
              city: createdUser.city || formData.city.trim() || 'Delhi',
              state: createdUser.state || formData.state.trim() || 'Delhi NCR',
              pincode: '110001'
            }
          });
        }
        resetForm();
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
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#04433d]" />
            <h3 className="font-bold text-slate-900 text-lg">{tr('Register New User')}</h3>
          </div>
          <button
            type="button"
            onClick={() => !isSubmitting && onClose()}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          {/* 1. SPONSOR DETAILS */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#04433d] uppercase tracking-wider">{tr('1. Sponsor Details')}</span>
              <span className="text-[10px] font-semibold text-slate-500">{tr('Leave blank for Direct Company')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Sponsor Associate ID')}</label>
                <input
                  type="text"
                  value={formData.sponsorId}
                  onChange={e => {
                    setFieldErrors(prev => ({ ...prev, sponsorId: '' }));
                    setFormData({ ...formData, sponsorId: e.target.value.toUpperCase() });
                  }}
                  placeholder={tr('e.g. SSH-10001')}
                  className={`w-full px-3.5 py-2 text-xs font-mono bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none uppercase ${
                    fieldErrors.sponsorId ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {fieldErrors.sponsorId && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.sponsorId}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Sponsor Name (Auto-verified)')}</label>
                <input
                  type="text"
                  readOnly
                  value={formData.sponsorName || (formData.sponsorId.trim() ? tr('Sponsor ID not found') : '')}
                  className="w-full px-3.5 py-2 text-xs bg-slate-100 text-slate-700 border border-slate-200 rounded-xl focus:outline-none cursor-default"
                />
              </div>
            </div>
          </div>

          {/* 2. FRESHER PERSONAL DETAILS */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <span className="text-[11px] font-extrabold text-[#04433d] uppercase tracking-wider block">{tr('2. Fresher Personal Details')}</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Full Legal Name *')}</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => {
                    setFieldErrors(prev => ({ ...prev, name: '' }));
                    setFormData({ ...formData, name: e.target.value });
                  }}
                  placeholder={tr('e.g. Ananya Sen')}
                  className={`w-full px-3.5 py-2 text-xs bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none ${
                    fieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                  required
                />
                {fieldErrors.name && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.name}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Mobile Phone Number *')}</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formData.phone}
                  onChange={e => {
                    setFieldErrors(prev => ({ ...prev, phone: '' }));
                    setFormData({ ...formData, phone: e.target.value });
                  }}
                  placeholder={tr('e.g. 9876543210')}
                  className={`w-full px-3.5 py-2 text-xs bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none ${
                    fieldErrors.phone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                  required
                />
                {fieldErrors.phone && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.phone}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Email Address *')}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => {
                    setFieldErrors(prev => ({ ...prev, email: '' }));
                    setFormData({ ...formData, email: e.target.value });
                  }}
                  placeholder={tr('associate@example.com')}
                  className={`w-full px-3.5 py-2 text-xs bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none ${
                    fieldErrors.email ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                  required
                />
                {fieldErrors.email && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.email}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Gender')}</label>
                <select
                  value={formData.gender}
                  onChange={e => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none cursor-pointer"
                >
                  <option value="Female">{tr('Female')}</option>
                  <option value="Male">{tr('Male')}</option>
                  <option value="Other">{tr('Other')}</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('City / Town')}</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                  placeholder={tr('e.g. Pune, Jaipur, Lucknow')}
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('State / Province')}</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={e => setFormData({ ...formData, state: e.target.value })}
                  placeholder={tr('Delhi NCR')}
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 3. ACCOUNT SECURITY (CREATE PASSWORD) */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
            <span className="text-[11px] font-extrabold text-[#04433d] uppercase tracking-wider block">{tr('3. Account Security (Create Password)')}</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Enter Password *')}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={e => {
                      setFieldErrors(prev => ({ ...prev, password: '' }));
                      setFormData({ ...formData, password: e.target.value });
                    }}
                    placeholder={tr('Minimum 6 characters')}
                    className={`w-full pl-3.5 pr-9 py-2 text-xs bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none ${
                      fieldErrors.password ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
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
                {fieldErrors.password && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.password}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Confirm Password *')}</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={e => {
                      setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
                      setFormData({ ...formData, confirmPassword: e.target.value });
                    }}
                    placeholder={tr('Re-enter your password')}
                    className={`w-full pl-3.5 pr-9 py-2 text-xs bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none ${
                      fieldErrors.confirmPassword ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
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
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
            <span className="text-[11px] font-extrabold text-[#04433d] uppercase tracking-wider block">{tr('4. PAN Card Details *')}</span>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">{tr('PAN Card Number *')}</label>
              <input
                type="text"
                maxLength={10}
                value={formData.pan}
                onChange={e => {
                  setFieldErrors(prev => ({ ...prev, pan: '' }));
                  setFormData({ ...formData, pan: e.target.value.toUpperCase() });
                }}
                placeholder={tr('E.G. ABCDE1234F')}
                className={`w-full px-3.5 py-2 text-xs font-mono bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none uppercase ${
                  fieldErrors.pan ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                }`}
                required
              />
              {fieldErrors.pan && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.pan}</p>
              )}
            </div>
          </div>

          {/* 5. OFFLINE ORDER (CASH / UPI) */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[#04433d] uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#0d9488]" />
                {tr('5. Offline Order')}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">{tr('Cash or UPI Scan & Pay')}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOfflinePaymentMode(prev => (prev === 'CASH' ? 'NONE' : 'CASH'))}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  offlinePaymentMode === 'CASH'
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
                  setOfflinePaymentMode(prev => (prev === 'UPI' ? 'NONE' : 'UPI'));
                  setQrImgFailed(false);
                  setRazorpayOrder(null);
                  setScannerError(null);
                }}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  offlinePaymentMode === 'UPI'
                    ? 'bg-[#0d9488] text-white border-[#0d9488] shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-teal-50'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{tr('UPI Scanner')}</span>
              </button>
            </div>

            {offlinePaymentMode !== 'NONE' && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Select Product / Kit *')}</label>
                    <select
                      value={selectedProduct?.id || ''}
                      onChange={e => {
                        const nextId = e.target.value;
                        setSelectedProductId(nextId);
                        const nextProd = products.find(p => p.id === nextId);
                        if (nextProd) {
                          setCustomAmount(String(Number(nextProd.price || 0) * Math.max(1, orderQty)));
                        }
                        setRazorpayOrder(null);
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none cursor-pointer"
                    >
                      {products.length === 0 ? (
                        <option value="">{tr('No products available')}</option>
                      ) : (
                        products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} — ₹{p.price} ({p.bv} BV){p.isStarterKit ? ' [Kit]' : ''}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Quantity')}</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={orderQty}
                      onChange={e => {
                        const q = Math.max(1, Number(e.target.value) || 1);
                        setOrderQty(q);
                        if (selectedProduct) {
                          setCustomAmount(String(Number(selectedProduct.price || 0) * q));
                        }
                        setRazorpayOrder(null);
                      }}
                      className="w-full px-3 py-2 text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Amount Input (Admin enters/confirms amount; for UPI, generates Razorpay scanner of this exact amount) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Payable Amount (₹) *')}</label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      value={customAmount}
                      onChange={e => {
                        setCustomAmount(e.target.value);
                        setRazorpayOrder(null);
                        setScannerError(null);
                      }}
                      placeholder={tr('Enter amount (₹)')}
                      className="w-full px-3 py-2 text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
                    />
                  </div>
                  {offlinePaymentMode === 'UPI' && (
                    <button
                      type="button"
                      onClick={handleGenerateRazorpayScanner}
                      disabled={isGeneratingScanner}
                      className="py-2 px-3.5 rounded-xl text-xs font-bold bg-[#04433d] hover:bg-[#065f56] text-white shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                    >
                      {isGeneratingScanner ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <QrCode className="w-3.5 h-3.5" />
                      )}
                      <span>{isGeneratingScanner ? tr('Opening Razorpay...') : tr('Pay via Razorpay')}</span>
                    </button>
                  )}
                </div>

                {selectedProduct && (
                  <div className="p-3 bg-white rounded-xl border border-teal-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-slate-500">{tr('Order Total:')} </span>
                      <strong className="text-slate-900 text-sm">₹{offlineOrderAmount.toLocaleString('en-IN')}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">{tr('BV Credited:')} </span>
                      <strong className="text-[#0d9488]">{offlineOrderBv} BV</strong>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#04433d] border border-teal-200">
                      {selectedProduct.isStarterKit ? 'ACTIVATION' : 'REPURCHASE'}
                    </span>
                  </div>
                )}

                {scannerError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{scannerError}</span>
                  </div>
                )}

                {offlinePaymentMode === 'UPI' && razorpayOrder && (
                  <div className="p-3 bg-white rounded-xl border border-teal-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-800 flex items-center gap-2">
                        <span>{tr('Razorpay Order:')} <span className="font-mono">{razorpayOrder.orderId}</span></span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            razorpayOrder.paid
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
                    {!razorpayOrder.paid && (
                      <button
                        type="button"
                        onClick={handleOpenRazorpayCheckout}
                        className="px-3 py-1.5 rounded-lg bg-[#04433d] hover:bg-[#065f56] text-white text-[11px] font-bold cursor-pointer"
                      >
                        {tr('Re-open Razorpay')}
                      </button>
                    )}
                  </div>
                )}

                {fieldErrors.offlineOrder && (
                  <p className="text-[11px] font-semibold text-rose-600">{fieldErrors.offlineOrder}</p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
            >
              <span>{tr('Cancel')}</span>
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? tr('Registering...') : tr('Complete Registration')}
            </button>
          </div>
        </form>
      </div>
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
      await addProduct({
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
      setName('');
      setTagline('');
      setImage('');
      setImageError(null);
      onClose();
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
            <PackagePlus className="w-5 h-5 text-[#04433d]" />
            <h3 className="font-bold text-slate-900 text-lg">Add New Skyfee Product</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Product Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Skyfee™ Overnight Heavy Flow (10 Packs)"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Tagline / Brief</label>
            <input
              type="text"
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              placeholder="e.g. 200 Total XL Pads"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
            />
          </div>

          {/* Product Image Upload Section */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Product Image
            </label>

            {image ? (
              <div className="relative flex items-center gap-4 p-3 bg-teal-50/50 border border-teal-200 rounded-xl">
                <div className="w-16 h-16 bg-white rounded-lg border border-teal-100 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-xs">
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
                  <p className="text-[11px] text-teal-600 font-medium">Ready for catalog and invoice display</p>
                  <div className="flex items-center gap-2 mt-2">
                    <label className="text-[11px] font-bold text-teal-700 bg-white px-2.5 py-1 rounded-lg border border-teal-300 hover:bg-teal-50 cursor-pointer shadow-2xs transition-colors">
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
                className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-xl p-4 text-center transition-colors bg-slate-50/60 hover:bg-teal-50/20 group"
              >
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-teal-700 hover:underline cursor-pointer">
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
                onChange={e => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">MRP (₹) *</label>
              <input
                type="number"
                min={1}
                value={mrp}
                onChange={e => setMrp(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pack Count:</label>
              <input
                type="number"
                value={packCount}
                onChange={e => setPackCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pad Count:</label>
              <input
                type="number"
                value={padCount}
                onChange={e => setPadCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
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
  const [showEditPassword, setShowEditPassword] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);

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
    if (!associate) return;

    setEditForm({
      name: associate.name || '',
      phone: associate.phone || '',
      email: associate.email || '',
      password: associate.password || '',
      city: associate.city || '',
      state: associate.state || '',
      gender: associate.gender || 'Female',
      pan: associate.pan || '',
      bankName: associate.bankDetails?.bankName || '',
      account: associate.bankDetails?.account || '',
      ifsc: associate.bankDetails?.ifsc || '',
      upi: associate.bankDetails?.upi || ''
    });

    // Hydrate single user profile from GET /api/admin/members/:id
    let cancelled = false;
    setIsFetchingProfile(true);
    getAssociateById(associate.dbId ?? associate.referralCode ?? associate.id)
      .then(fresh => {
        if (!cancelled && fresh) {
          setEditForm({
            name: fresh.name || '',
            phone: fresh.phone || '',
            email: fresh.email || '',
            password: fresh.password || associate.password || '',
            city: fresh.city || '',
            state: fresh.state || '',
            gender: fresh.gender || 'Female',
            pan: fresh.pan || '',
            bankName: fresh.bankDetails?.bankName || '',
            account: fresh.bankDetails?.account || '',
            ifsc: fresh.bankDetails?.ifsc || '',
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
      setEditError(firstErr);
      return;
    }
    setEditError(null);
    setIsSaving(true);
    try {
      const ok = await updateAssociate(associate.id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
        ...(editForm.password.trim() ? { password: editForm.password.trim() } : {}),
        city: editForm.city.trim(),
        state: editForm.state.trim(),
        gender: editForm.gender,
        pan: editForm.pan.trim().toUpperCase(),
        bankDetails: {
          bankName: editForm.bankName.trim(),
          account: editForm.account.trim(),
          ifsc: editForm.ifsc.trim().toUpperCase(),
          holderName: editForm.name.trim(),
          ...(editForm.upi.trim() ? { upi: editForm.upi.trim() } : {})
        }
      });
      if (ok) {
        setIsEditing(false);
        setIsAssociateEditMode(false);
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
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#04433d] to-[#0d9488] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {associate.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">{associate.name}</h3>
                {isFetchingProfile && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-600">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Syncing...
                  </span>
                )}
              </div>
              <p className="font-mono text-xs text-teal-600">{associate.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditing(prev => !prev)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {isEditing ? 'View Info' : 'Edit Profile'}
            </button>
            <button
              type="button"
              onClick={() => !isSaving && onClose()}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-4 text-xs overflow-y-auto flex-1 pr-1">
          {isEditing ? (
            <form onSubmit={handleSaveProfile} noValidate className="space-y-3">
              {editError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Phone</label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Gender</label>
                  <select
                    value={editForm.gender}
                    onChange={e => setEditForm({ ...editForm, gender: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">City</label>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={e => setEditForm({ ...editForm, city: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">State</label>
                  <input
                    type="text"
                    value={editForm.state}
                    onChange={e => setEditForm({ ...editForm, state: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">PAN Number</label>
                  <input
                    type="text"
                    value={editForm.pan}
                    onChange={e => setEditForm({ ...editForm, pan: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={editForm.bankName}
                    onChange={e => setEditForm({ ...editForm, bankName: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Account Number</label>
                  <input
                    type="text"
                    value={editForm.account}
                    onChange={e => setEditForm({ ...editForm, account: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">IFSC Code</label>
                  <input
                    type="text"
                    value={editForm.ifsc}
                    onChange={e => setEditForm({ ...editForm, ifsc: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl uppercase"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">UPI ID</label>
                  <input
                    type="text"
                    value={editForm.upi}
                    onChange={e => setEditForm({ ...editForm, upi: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#04433d] flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#0d9488]" />
                    User Credentials &amp; Manual Password Update
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#04433d] bg-white px-2 py-0.5 rounded border border-teal-200">
                    ID: {associate.id}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showEditPassword ? 'text' : 'password'}
                    value={editForm.password}
                    onChange={e => setEditForm({ ...editForm, password: e.target.value })}
                    placeholder="Enter new password to change (leave blank to keep current)"
                    minLength={editForm.password ? 6 : undefined}
                    className="w-full px-3 py-2 pr-9 text-xs bg-white border border-teal-200 rounded-xl focus:outline-none focus:border-[#0d9488]"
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
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Quick Status Bar */}
              <div className="grid grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">Leadership Rank</span>
                  <p className="font-bold text-slate-900 mt-0.5">{associate.rank}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">Accumulated BV</span>
                  <p className="font-black text-purple-700 mt-0.5">{associate.bvPoints} BV</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">Downline Team</span>
                  <p className="font-bold text-teal-700 mt-0.5">{associate.teamSize} Pax</p>
                </div>
              </div>

              {/* Contact Details */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">User ID:</span>
                  <strong className="font-mono text-[#04433d]">{associate.id}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Password:</span>
                  <strong className="font-mono text-slate-800">{associate.password || '••••••••'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <strong className="text-slate-800">{associate.phone}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email:</span>
                  <strong className="text-slate-800">{associate.email || 'N/A'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <strong className="text-slate-800">{[associate.city, associate.state].filter(Boolean).join(', ') || 'Not Specified'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Joined Date:</span>
                  <strong className="text-slate-800">{associate.joinedDate}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sponsor:</span>
                  <strong className="text-slate-800">
                    {associate.sponsorName}{associate.sponsorId ? ` (${associate.sponsorId})` : ''}
                  </strong>
                </div>
              </div>

              {/* Bank & Settlement */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Bank & Settlement Account</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">Bank Name:</span>
                  <strong className="text-slate-800">{associate.bankDetails?.bankName || 'N/A'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">A/c Number:</span>
                  <strong className="font-mono text-slate-800">{associate.bankDetails?.account || 'N/A'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">IFSC Code:</span>
                  <strong className="font-mono text-slate-800">{associate.bankDetails?.ifsc || 'N/A'}</strong>
                </div>
                {associate.bankDetails?.upi && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">UPI ID:</span>
                    <strong className="font-mono text-teal-700">{associate.bankDetails.upi}</strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">PAN Number:</span>
                  <strong className="font-mono text-slate-800">{associate.pan}</strong>
                </div>
              </div>

              {/* Quick Management Actions */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between pt-1">
                  <span className="font-semibold text-slate-700">Account Status:</span>
                  <div className="flex items-center gap-2">
                    <select
                      value={currentAccountStatus}
                      onChange={e => {
                        const next = e.target.value as 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
                        updateAssociateStatus(associate.id, { status: next });
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-50 border border-slate-300 cursor-pointer"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => toggleAssociateActivation(associate.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs shadow-2xs transition-all cursor-pointer ${associate.isActivated
                        ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        }`}
                    >
                      {associate.isActivated ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="shrink-0 mt-5 pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
