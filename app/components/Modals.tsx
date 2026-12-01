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
  Loader2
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
  const { addAssociate, t } = useAdmin();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    gender: 'Female',
    sponsorId: '',
    isActivated: true,
    city: '',
    state: '',
    pan: '',
    account: '',
    ifsc: '',
    bankName: '',
    upi: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      password: '',
      gender: 'Female',
      sponsorId: '',
      isActivated: true,
      city: '',
      state: '',
      pan: '',
      account: '',
      ifsc: '',
      bankName: '',
      upi: ''
    });
  };

  useEffect(() => {
    if (isOpen) resetForm();
  }, [isOpen]);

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

    const errors = validateAssociateFields(
      {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        pan: formData.pan,
        ifsc: formData.ifsc,
        requireEmail: false,
        requirePassword: false,
      },
      t
    );
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      return;
    }
    setFieldErrors({});
    setFormError(null);

    setIsSubmitting(true);
    try {
      const ok = await addAssociate({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        ...(formData.password ? { password: formData.password } : {}),
        gender: formData.gender,
        sponsorCode: formData.sponsorId.trim() || undefined,
        sponsorId: formData.sponsorId.trim() || 'SSH-10001',
        sponsorName: 'Founder Desk',
        isActivated: formData.isActivated,
        status: formData.isActivated ? 'ACTIVE' : 'INACTIVE',
        rank: formData.isActivated ? 'Star' : 'Registered Associate',
        bvPoints: formData.isActivated ? 100 : 0,
        city: formData.city.trim(),
        state: formData.state.trim(),
        pan: formData.pan.trim().toUpperCase(),
        kycStatus: formData.pan.trim() ? 'Verified' : 'Pending',
        bankDetails: {
          account: formData.account.trim(),
          ifsc: formData.ifsc.trim().toUpperCase(),
          bankName: formData.bankName.trim(),
          holderName: formData.name.trim(),
          ...(formData.upi.trim() ? { upi: formData.upi.trim() } : {})
        }
      });
      if (ok) {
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
            <h3 className="font-bold text-slate-900 text-lg">Register New User</h3>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => {
                  setFieldErrors(prev => ({ ...prev, name: '' }));
                  setFormData({ ...formData, name: e.target.value });
                }}
                placeholder="Enter full name"
                className={`w-full px-3.5 py-2 text-xs bg-slate-50 border rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                  fieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                }`}
                required
              />
              {fieldErrors.name && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.name}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Mobile / Phone Number *</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => {
                  setFieldErrors(prev => ({ ...prev, phone: '' }));
                  setFormData({ ...formData, phone: e.target.value });
                }}
                placeholder="+91 98765 00000"
                className={`w-full px-3.5 py-2 text-xs bg-slate-50 border rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                  fieldErrors.phone ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                }`}
                required
              />
              {fieldErrors.phone && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.phone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => {
                  setFieldErrors(prev => ({ ...prev, email: '' }));
                  setFormData({ ...formData, email: e.target.value });
                }}
                placeholder="user@example.com"
                className={`w-full px-3.5 py-2 text-xs bg-slate-50 border rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                  fieldErrors.email ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                }`}
              />
              {fieldErrors.email && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Password (Optional)</label>
              <input
                type="password"
                value={formData.password}
                onChange={e => {
                  setFieldErrors(prev => ({ ...prev, password: '' }));
                  setFormData({ ...formData, password: e.target.value });
                }}
                placeholder="Leave blank for auto"
                className={`w-full px-3.5 py-2 text-xs bg-slate-50 border rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                  fieldErrors.password ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                }`}
              />
              {fieldErrors.password && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.password}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={e => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs cursor-pointer"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Sponsor Code (Optional)</label>
              <input
                type="text"
                value={formData.sponsorId}
                onChange={e => setFormData({ ...formData, sponsorId: e.target.value })}
                placeholder="e.g. SSH1001"
                className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">PAN Card (Optional)</label>
              <input
                type="text"
                value={formData.pan}
                onChange={e => {
                  setFieldErrors(prev => ({ ...prev, pan: '' }));
                  setFormData({ ...formData, pan: e.target.value.toUpperCase() });
                }}
                placeholder="ABCPS1234F"
                className={`w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs uppercase ${
                  fieldErrors.pan ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                }`}
              />
              {fieldErrors.pan && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.pan}</p>
              )}
            </div>
          </div>

          <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-teal-900 block">ID Activation (₹1,500 Starter Kit)</span>
              <p className="text-[11px] text-teal-700">Qualify immediately as Active Star Leader with 100 BV</p>
            </div>
            <input
              type="checkbox"
              checked={formData.isActivated}
              onChange={e => setFormData({ ...formData, isActivated: e.target.checked })}
              className="w-5 h-5 accent-[#0d9488] rounded cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
                placeholder="Enter city"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={e => setFormData({ ...formData, state: e.target.value })}
                placeholder="Enter state"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Bank Details (Optional)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={formData.bankName}
                onChange={e => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="Bank Name (e.g. HDFC Bank)"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
              />
              <input
                type="text"
                value={formData.account}
                onChange={e => setFormData({ ...formData, account: e.target.value })}
                placeholder="Account Number"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
              />
              <input
                type="text"
                value={formData.ifsc}
                onChange={e => setFormData({ ...formData, ifsc: e.target.value.toUpperCase() })}
                placeholder="IFSC Code"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none uppercase"
              />
              <input
                type="text"
                value={formData.upi}
                onChange={e => setFormData({ ...formData, upi: e.target.value })}
                placeholder="UPI ID (optional)"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Registering...' : 'Complete Registration'}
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

  const [editError, setEditError] = useState<string | null>(null);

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
