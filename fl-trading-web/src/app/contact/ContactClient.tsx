'use client';

import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  MessageSquare, 
  Sparkles, 
  Send, 
  CheckCircle2, 
  HelpCircle,
  Headphones,
  Award,
  X
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { publicService } from '@/services/public';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

const ContactPage = () => {
  const { showToast, companyInfo } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    associateId: '',
    category: 'General Inquiry',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof typeof formData, boolean>>>({});
  const [confirmation, setConfirmation] = useState<{
    message: string;
    ticketId?: string;
    submittedAt?: string;
  } | null>(null);

  const validateField = (field: keyof typeof formData, value: string): string => {
    const trimmed = value.trim();
    switch (field) {
      case 'name':
        if (!trimmed) return 'Full name is required.';
        if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
        if (trimmed.length > 100) return 'Full name must not exceed 100 characters.';
        if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) return 'Full name can only contain letters, spaces, dots, hyphens, or apostrophes.';
        return '';
      case 'phone': {
        if (!trimmed) return 'Phone number is required.';
        const cleaned = trimmed.replace(/[\s()-]/g, '');
        if (!/^\+?[0-9]+$/.test(cleaned)) return 'Phone number can only contain digits, spaces, hyphens, and an optional + prefix.';
        const digits = cleaned.replace(/^\+?91/, '').replace(/^0/, '');
        if (cleaned.startsWith('+91') || cleaned.startsWith('91') || !cleaned.startsWith('+')) {
          if (!/^[6-9]\d{9}$/.test(digits)) {
            return 'Enter a valid 10-digit mobile number (e.g. +91 62848 34343).';
          }
        } else if (cleaned.length < 10 || cleaned.length > 15) {
          return 'Enter a valid phone number (10 to 15 digits).';
        }
        return '';
      }
      case 'email':
        if (!trimmed) return 'Email address is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return 'Enter a valid email address (e.g. you@example.com).';
        return '';
      case 'associateId':
        if (trimmed && !/^[A-Za-z0-9-]{3,30}$/.test(trimmed)) {
          return 'Associate ID must be 3–30 characters (letters, numbers, or hyphens, e.g. FLT-123456).';
        }
        return '';
      case 'category':
        if (!trimmed) return 'Please select a subject or category.';
        return '';
      case 'message':
        if (!trimmed) return 'Message is required.';
        if (trimmed.length < 10) return 'Message must be at least 10 characters.';
        if (trimmed.length > 2000) return 'Message must not exceed 2000 characters.';
        return '';
      default:
        return '';
    }
  };

  const validateAll = (): boolean => {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {};
    const allTouched: Partial<Record<keyof typeof formData, boolean>> = {};
    (Object.keys(formData) as Array<keyof typeof formData>).forEach((field) => {
      allTouched[field] = true;
      const err = validateField(field, formData[field]);
      if (err) newErrors[field] = err;
    });
    setTouched(allTouched);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field] || errors[field]) {
      const err = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err || undefined }));
    }
  };

  const handleFieldBlur = (field: keyof typeof formData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, formData[field]);
    setErrors((prev) => ({ ...prev, [field]: err || undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) {
      showToast('Please fix the highlighted form errors before submitting.', 'error');
      return;
    }
    setSubmitting(true);
    setConfirmation(null);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        associateId: formData.associateId.trim(),
        category: formData.category,
        message: formData.message.trim(),
      };
      const res = await publicService.submitContact(payload);
      if (res.success) {
        const ticketId = res.data?.ticketId || res.ticketId;
        const message = res.message || 'Thank you! Your inquiry has been dispatched to our Support Desk.';
        showToast(ticketId ? `${message} (Ticket: ${ticketId})` : message, 'success');
        setConfirmation({
          message,
          ticketId,
          submittedAt: res.data?.submittedAt,
        });
        setFormData({
          name: '',
          phone: '',
          email: '',
          associateId: '',
          category: 'General Inquiry',
          message: ''
        });
        setErrors({});
        setTouched({});
      } else {
        showToast(extractErrorMessage(res, 'Failed to submit inquiry'), 'error');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Error submitting inquiry'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full pb-20 space-y-16">
      
      {/* 1. Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#082f49] via-[#082f49] to-[#0c4a6e] text-white pt-6 sm:pt-8 pb-12 sm:pb-14 border-b border-[#0c4a6e]/40 shadow-2xl">
        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-[#0c4a6e]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-2.5">
          <Badge variant="teal" className="mb-1" icon={<Headphones className="w-3.5 h-3.5" />}>
            Official Support & Associate Desk
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Connect With{' '}
            <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#bae6fd] bg-clip-text text-transparent">
              {companyInfo.name}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
            Have questions about the ₹0 Fresher Registration, ₹1,500 Starter Kit, or 5×5 Matrix Payouts? Our dedicated associate helpdesk is here to assist you.
          </p>
        </div>
      </section>

      {/* 2. Main Content Grid: Info Cards + Form */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 -mt-10 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Contact Channels & Operating Schedule */}
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            
            <Card variant="dark" className="p-6 sm:p-8 space-y-6 rounded-3xl shadow-2xl">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <Headphones className="w-5 h-5 text-[#38bdf8]" />
                Direct Support Channels
              </h3>

              <div className="space-y-4 text-xs text-sky-100">
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#082f49] border border-[#0c4a6e]/30">
                  <div className="p-2.5 rounded-xl bg-[#0c4a6e]/20 text-[#38bdf8] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-sky-300 block">Phone & WhatsApp Helpline</span>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      {companyInfo.supportPhone?.trim() && (
                        <a
                          href={`tel:${companyInfo.supportPhone.replace(/\s+/g, '')}`}
                          className="text-sm font-black text-white hover:text-[#7dd3fc] transition-colors"
                        >
                          {companyInfo.supportPhone}
                        </a>
                      )}
                      {companyInfo.supportPhone2?.trim() && (
                        <>
                          {companyInfo.supportPhone?.trim() && <span className="text-sky-400/50 text-xs">•</span>}
                          <a
                            href={`tel:${companyInfo.supportPhone2.replace(/\s+/g, '')}`}
                            className="text-sm font-black text-white hover:text-[#7dd3fc] transition-colors"
                          >
                            {companyInfo.supportPhone2}
                          </a>
                        </>
                      )}
                    </div>
                    <p className="text-[10px] text-sky-200/60 mt-0.5">Mon–Sat (10:00 AM – 06:30 PM IST)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#082f49] border border-[#0c4a6e]/30">
                  <div className="p-2.5 rounded-xl bg-[#0c4a6e]/20 text-[#38bdf8] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-sky-300 block">Official Support Email</span>
                    <a
                      href={`mailto:${companyInfo.supportEmail}`}
                      className="text-sm font-black text-white hover:text-[#7dd3fc] transition-colors"
                    >
                      {companyInfo.supportEmail}
                    </a>
                    <p className="text-[10px] text-sky-200/60 mt-0.5">Replies dispatched within 2 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#082f49] border border-[#0c4a6e]/30">
                  <div className="p-2.5 rounded-xl bg-[#0c4a6e]/20 text-[#38bdf8] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-sky-300 block">Corporate Office & Fulfillment</span>
                    <p className="text-xs font-bold text-white mt-0.5 leading-snug">
                      {companyInfo.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sunday Closing Operational Notice */}
              <div className="p-4 rounded-2xl bg-[#082f49] border border-[#0c4a6e]/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7dd3fc]">
                  <Clock className="w-4 h-4 text-[#38bdf8]" />
                  <span>Sunday Midnight Closing Window</span>
                </div>
                <p className="text-[11px] text-sky-200/70 leading-relaxed">
                  Our network settlement closes automatically at <strong>Sunday 11:59 PM Midnight</strong>. The Associate Portal support desk remains active till 12:30 AM to assist with last-minute rank entry completions.
                </p>
              </div>

              {/* Compliance Note */}
              <div className="text-[11px] text-sky-300/80 flex items-center gap-2 pt-2 border-t border-[#0c4a6e]/30">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  {companyInfo.gstNumber?.trim() ? (
                    <>
                      GSTIN: <strong className="text-white font-mono">{companyInfo.gstNumber.trim()}</strong> •{' '}
                    </>
                  ) : null}
                  Consumer Direct Selling Compliant
                </span>
              </div>
            </Card>

          </div>

          {/* Right Column: Interactive Support & Inquiry Form */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <Card variant="white" className="p-6 sm:p-10 space-y-6 rounded-3xl shadow-xl">
              <div>
                <Badge variant="teal">Online Inquiry</Badge>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                  Send A Message to Our Associate Helpdesk
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Fill out the details below and an {companyInfo.name} senior coordinator will connect with you.
                </p>
              </div>

              {confirmation && (
                <div
                  role="status"
                  className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-1 text-xs">
                    <p className="font-bold text-emerald-950">{confirmation.message}</p>
                    {confirmation.ticketId && (
                      <p className="text-emerald-800">
                        Reference Ticket ID:{' '}
                        <span className="inline-block font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                          {confirmation.ticketId}
                        </span>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    aria-label="Dismiss confirmation"
                    className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-100 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      onBlur={() => handleFieldBlur('name')}
                      aria-invalid={!!errors.name}
                      placeholder="e.g. Full Legal Name"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-xs focus:outline-none bg-slate-50 ${
                        errors.name
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-slate-300 focus:border-[#0c4a6e]'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      onBlur={() => handleFieldBlur('phone')}
                      aria-invalid={!!errors.phone}
                      placeholder="+91 62848 34343"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-xs focus:outline-none bg-slate-50 ${
                        errors.phone
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-slate-300 focus:border-[#0c4a6e]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={!!errors.email}
                      placeholder="you@example.com"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-xs focus:outline-none bg-slate-50 ${
                        errors.email
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-slate-300 focus:border-[#0c4a6e]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Associate ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.associateId}
                      onChange={(e) => handleFieldChange('associateId', e.target.value)}
                      onBlur={() => handleFieldBlur('associateId')}
                      aria-invalid={!!errors.associateId}
                      placeholder="e.g. FLT-123456"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-xs focus:outline-none bg-slate-50 ${
                        errors.associateId
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-slate-300 focus:border-[#0c4a6e]'
                      }`}
                    />
                    {errors.associateId && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{errors.associateId}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Subject / Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleFieldChange('category', e.target.value)}
                    onBlur={() => handleFieldBlur('category')}
                    aria-invalid={!!errors.category}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-xs focus:outline-none bg-slate-50 ${
                      errors.category
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    }`}
                  >
                    <option value="General Inquiry">General Business Inquiry</option>
                    <option value="Free Registration">₹0 Free Registration Assistance</option>
                    <option value="Starter Kit & Delivery">Starter Kit Order & DTDC Tracking</option>
                    <option value="5x5 Matrix & Generation Plan">5×5 Matrix Plan & Payout Calculations</option>
                    <option value="Withdrawals & KYC">Payout Withdrawal & Bank Details</option>
                    <option value="Tours & Fast-Track Rewards">Tour Bonanza & Reward Qualifications</option>
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{errors.category}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    onBlur={() => handleFieldBlur('message')}
                    aria-invalid={!!errors.message}
                    placeholder="Describe your query or team onboarding questions..."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-xs focus:outline-none bg-slate-50 resize-none ${
                      errors.message
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-300 focus:border-[#0c4a6e]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{errors.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={submitting}
                  icon={<Send className="w-4 h-4" />}
                  iconPosition="right"
                >
                  Send Inquiry Now
                </Button>
              </form>
            </Card>
          </div>

        </div>
      </div>

    </div>
  );
};

export default ContactPage;
