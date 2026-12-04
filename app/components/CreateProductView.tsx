'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  PackagePlus,
  UploadCloud,
  Trash2,
  CheckCircle2,
  Sparkles,
  Package,
  Layers,
  Tag,
  Zap,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { productService } from '../services/productService';
import { validateProductFields } from '../utils/validation';

interface CreateProductViewProps {
  onBack: () => void;
}

export const CreateProductView: React.FC<CreateProductViewProps> = ({ onBack }) => {
  const { products, addProduct, showToast, t, tr } = useAdmin();

  const existingStarterKit = (products || []).find(
    (p) => p.isStarterKit || (p.category || '').trim().toLowerCase() === 'official starter kit'
  );

  // Form State
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Monthly Repurchase');
  const [price, setPrice] = useState<number | ''>('');
  const [mrp, setMrp] = useState<number | ''>('');
  const [packCount, setPackCount] = useState<number | ''>('');
  const [padCount, setPadCount] = useState<number | ''>('');
  const [size, setSize] = useState('');
  const [stockQuantity, setStockQuantity] = useState<number | ''>('');
  const [inStock, setInStock] = useState(true);
  const [isStarterKit, setIsStarterKit] = useState(false);
  const [badge, setBadge] = useState('');
  const [image, setImage] = useState<string>('');
  const [imageError, setImageError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Feature bullets
  const [features, setFeatures] = useState<string[]>([]);
  const [newFeatureText, setNewFeatureText] = useState('');

  // Handle Image File selection via POST /api/admin/upload?type=products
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
      showToast('Product image uploaded to server!', 'success');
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

  const handleAddFeature = () => {
    if (newFeatureText.trim()) {
      setFeatures([...features, newFeatureText.trim()]);
      setNewFeatureText('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const numMrp = Number(mrp) || 0;
  const numPrice = Number(price) || 0;
  const calculatedRetailMargin = Math.max(0, numMrp - numPrice);
  const profitPercentage = numMrp > 0 ? Math.round((calculatedRetailMargin / numMrp) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedPrice = price === '' ? 0 : Number(price);
    const parsedMrp = mrp === '' ? 0 : Number(mrp);
    const parsedPackCount = packCount === '' ? 1 : Number(packCount);
    const parsedPadCount = padCount === '' ? 20 : Number(padCount);
    const parsedStock = stockQuantity === '' ? 0 : Number(stockQuantity);

    const errors = validateProductFields(
      {
        name,
        price: parsedPrice,
        mrp: parsedMrp,
        bv: 0,
        packCount: parsedPackCount,
        padCount: parsedPadCount,
        stockQuantity: parsedStock,
      },
      t
    );
    if (!image.trim()) {
      setImageError(t('val.productImageReq'));
    } else {
      setImageError(null);
    }
    if (Object.keys(errors).length > 0 || !image.trim()) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    if (existingStarterKit && (isStarterKit || category === 'Official Starter Kit')) {
      showToast(
        `Only one Official Starter Kit is allowed ("${existingStarterKit.name}" already exists).`,
        'error'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await addProduct({
        name: name.trim(),
        tagline: tagline.trim() || 'Premium Hygiene Care',
        category,
        price: parsedPrice,
        mrp: parsedMrp,
        retailMargin: calculatedRetailMargin,
        bv: 0,
        packCount: parsedPackCount,
        padCount: parsedPadCount,
        size,
        stockQuantity: parsedStock,
        inStock,
        isStarterKit,
        badge: badge.trim() || 'Popular',
        image: image || '/skyfee-product.jpg',
        description: description.trim() || 'Skyfee™ sanitary care product engineered for advanced hygiene and comfort.',
        features
      });
      onBack();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create product';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb & Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 mb-1 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <PackagePlus className="w-6 h-6 text-[#0d9488]" />
            Create New Product
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure product catalog details, distributor DP pricing, MRP, and pack specifications.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer border border-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{isSubmitting ? 'Publishing to Server...' : 'Publish Product to Catalog'}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout: Form on Left, Live Preview on Right */}
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Input Cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Basic Information */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal-600" />
                1. General Product Details
              </h2>
              <p className="text-xs text-slate-500">Provide the title, brand category, and description</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Product Name / Title *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    clearFieldError('name');
                    setName(e.target.value);
                  }}
                  placeholder={tr('e.g. Skyfee™ Overnight Heavy Flow Sanitary Pads (10 Packs)')}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                    fieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                  required
                />
                {fieldErrors.name && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {tr('Category')} *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'Official Starter Kit' && existingStarterKit) {
                        showToast(
                          `Only one Official Starter Kit is allowed ("${existingStarterKit.name}" already exists).`,
                          'warning'
                        );
                        return;
                      }
                      setCategory(val);
                      if (val === 'Official Starter Kit') {
                        setIsStarterKit(true);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  >
                    <option value="Monthly Repurchase">Monthly Repurchase</option>
                    <option value="Official Starter Kit" disabled={Boolean(existingStarterKit)}>
                      {existingStarterKit
                        ? 'Official Starter Kit (Already Exists)'
                        : 'Official Starter Kit'}
                    </option>
                    <option value="Bulk Family Care">Bulk Family Care</option>
                    <option value="Retailer / Dealer Box">Retailer / Dealer Box</option>
                    <option value="Personal Hygiene Care">Personal Hygiene Care</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {tr('Badge / Promo Ribbon')}
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder={tr('e.g. Popular, Best Value, New Launch')}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {tr('Tagline / Brief Subtitle')}
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder={tr('e.g. 200 Total XL Pads • Anion Sub-layer')}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {tr('Full Product Description')}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={tr('Detailed benefits, technology specs, and usage instructions...')}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Image Upload Section */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-teal-600" />
                2. Product Image & Media <span className="text-rose-500">*</span>
              </h2>
              <p className="text-xs text-slate-500">Upload product photography for catalog, web store & invoices</p>
            </div>

            {image ? (
              /* Selected Image Preview */
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-teal-50/50 border border-teal-300 rounded-2xl">
                <div className="w-28 h-28 bg-white rounded-xl border border-teal-200 flex items-center justify-center p-2 overflow-hidden shadow-xs shrink-0">
                  <img
                    src={image}
                    alt="Uploaded Product"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <p className="text-sm font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Product photo uploaded successfully
                  </p>
                  <p className="text-xs text-slate-500">
                    Image stored and configured for catalog listings and member orders.
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
                    <label className="text-xs font-bold text-teal-700 bg-white px-3 py-1.5 rounded-xl border border-teal-300 hover:bg-teal-50 cursor-pointer shadow-2xs transition-colors">
                      Change Photo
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
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Drag & Drop Dropzone */
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-2xl p-8 text-center transition-all bg-slate-50/50 hover:bg-teal-50/20 group cursor-pointer"
              >
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs border border-teal-200">
                    <UploadCloud className="w-7 h-7" />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-teal-700 hover:underline cursor-pointer">
                      Click to browse image file
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-sm text-slate-500"> or drag and drop image here</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Supports high-resolution PNG, JPG, JPEG, WEBP up to 5MB
                  </p>
                </div>
              </div>
            )}

            {imageError && (
              <p className="text-xs text-rose-600 font-medium">{imageError}</p>
            )}
          </div>

          {/* Card 3: Pricing & Margin */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-600" />
                3. Pricing & Margin
              </h2>
              <p className="text-xs text-slate-500">Distributor DP, Customer MRP, and retail margin</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Distributor Price (DP ₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => {
                      clearFieldError('price');
                      clearFieldError('mrp');
                      setPrice(e.target.value === '' ? '' : Number(e.target.value));
                    }}
                    placeholder="250"
                    className={`w-full pl-7 pr-3 py-2.5 text-sm bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs font-bold ${
                      fieldErrors.price ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                    }`}
                    required
                  />
                </div>
                {fieldErrors.price ? (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.price}</p>
                ) : (
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Price paid by associates</span>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Customer MRP (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    value={mrp}
                    onChange={(e) => {
                      clearFieldError('mrp');
                      setMrp(e.target.value === '' ? '' : Number(e.target.value));
                    }}
                    placeholder="250"
                    className={`w-full pl-7 pr-3 py-2.5 text-sm bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs font-bold ${
                      fieldErrors.mrp ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                    }`}
                    required
                  />
                </div>
                {fieldErrors.mrp ? (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.mrp}</p>
                ) : (
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Printed box maximum retail price</span>
                )}
              </div>
            </div>

            {/* Calculated Profit Margin Banner */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-emerald-900">Retail Profit Margin per Unit:</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-emerald-800">₹{calculatedRetailMargin}</span>
                <span className="ml-1 text-[11px] font-bold text-emerald-700">({profitPercentage}%)</span>
              </div>
            </div>
          </div>

          {/* Card 4: Inventory & Packaging Specs */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-teal-600" />
                4. Packaging & Warehouse Inventory
              </h2>
              <p className="text-xs text-slate-500">Packs, sanitary pad dimensions, and stock control</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Pack Count</label>
                <input
                  type="number"
                  value={packCount}
                  onChange={(e) => {
                    clearFieldError('packCount');
                    setPackCount(e.target.value === '' ? '' : Number(e.target.value));
                  }}
                  placeholder="e.g. 1 or 8"
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                    fieldErrors.packCount ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {fieldErrors.packCount && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.packCount}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Total Pad Count</label>
                <input
                  type="number"
                  value={padCount}
                  onChange={(e) => {
                    clearFieldError('padCount');
                    setPadCount(e.target.value === '' ? '' : Number(e.target.value));
                  }}
                  placeholder="e.g. 20 or 160"
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                    fieldErrors.padCount ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {fieldErrors.padCount && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.padCount}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Sanitary Pad Size</label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                >
                  <option value="XL with Wings (290mm)">XL with Wings (290mm)</option>
                  <option value="XXL Overnight with Wings (320mm)">XXL Overnight with Wings (320mm)</option>
                  <option value="Ultra Heavy Flow (350mm)">Ultra Heavy Flow (350mm)</option>
                  <option value="Regular Day Flow (240mm)">Regular Day Flow (240mm)</option>
                  <option value="Panty Liners (155mm)">Panty Liners (155mm)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Initial Stock Quantity</label>
                <input
                  type="number"
                  value={stockQuantity}
                  onChange={(e) => {
                    clearFieldError('stockQuantity');
                    setStockQuantity(e.target.value === '' ? '' : Number(e.target.value));
                  }}
                  placeholder="e.g. 500"
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs ${
                    fieldErrors.stockQuantity ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {fieldErrors.stockQuantity && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.stockQuantity}</p>
                )}
              </div>
            </div>

            {/* Checkboxes */}
            <div className="pt-2 flex flex-col sm:flex-row gap-4 border-t border-slate-200">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
                />
                <span className="text-xs font-bold text-slate-700">Currently In Stock & Available for Order</span>
              </label>

              <label
                className={`flex items-center gap-2.5 select-none ${
                  existingStarterKit ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <input
                  type="checkbox"
                  checked={existingStarterKit ? false : isStarterKit}
                  disabled={Boolean(existingStarterKit)}
                  onChange={(e) => setIsStarterKit(e.target.checked)}
                  className="w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-500 disabled:cursor-not-allowed"
                />
                <span className="text-xs font-bold text-amber-800">
                  Mark as Official Starter Activation Kit
                  {existingStarterKit ? ` (Already exists: ${existingStarterKit.name})` : ''}
                </span>
              </label>
            </div>
          </div>

          {/* Card 5: Highlights & Feature Bullets */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-600" />
                5. Product Features & Technology Bullets
              </h2>
              <p className="text-xs text-slate-500">Key hygiene technology highlights displayed on product detail cards</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newFeatureText}
                onChange={(e) => setNewFeatureText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder="Add technology highlight (e.g. 100% Cotton Top Sheet)..."
                className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl cursor-pointer transition-colors border border-slate-200"
              >
                + Add
              </button>
            </div>

            <div className="space-y-2">
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span className="text-slate-700 font-medium">{feat}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Live Product Preview Card */}
        <div className="space-y-4">
          <div className="sticky top-20 space-y-4">
            <div className="bg-slate-900 text-white px-4 py-2.5 rounded-2xl flex items-center justify-between text-xs font-bold border border-slate-700">
              <span className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-teal-400" />
                Live Catalog Preview
              </span>
              <span className="text-[10px] text-teal-300">Updates in Real-Time</span>
            </div>

            {/* Exact Catalog Card Replica */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between relative overflow-hidden">
              {isStarterKit && (
                <div className="absolute top-0 right-0 bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-xs border-b border-l border-amber-500">
                  Official Activation Kit
                </div>
              )}

              <div>
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center p-2 shrink-0 overflow-hidden">
                    {image ? (
                      <img
                        src={image}
                        alt="Product Preview"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-[#0d9488]" />
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-300">
                      {category}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base leading-snug truncate">
                      {name || 'Product Title'}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {tagline || 'Essential Hygiene Care with Anion Tech'}
                    </p>
                  </div>
                </div>

                {/* Pricing Box */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 mt-4 text-center">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-bold">Distributor DP</span>
                    <p className="text-sm font-black text-slate-900">₹{price || 0}</p>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-bold">MRP</span>
                    <p className="text-sm font-bold text-slate-400 line-through">₹{mrp || 0}</p>
                  </div>
                </div>

                {/* Specs */}
                <div className="mt-3.5 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span>Retail Profit:</span>
                    <strong className="text-emerald-700">₹{calculatedRetailMargin} ({profitPercentage}%)</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span>Packs & Pads:</span>
                    <strong className="text-slate-800">{packCount} Pack ({padCount} Pads)</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span>Size:</span>
                    <strong className="text-slate-800">{size}</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Stock:</span>
                    <strong className={inStock ? 'text-emerald-600' : 'text-rose-600'}>
                      {inStock ? `${stockQuantity} Units In Stock` : 'Out of Stock'}
                    </strong>
                  </div>
                </div>

                {/* Features */}
                {features.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200 space-y-1">
                    {features.slice(0, 3).map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                        <Sparkles className="w-3 h-3 text-teal-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Actions inside Preview */}
              <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-teal-700">Status: {inStock ? 'Active' : 'Draft'}</span>
                <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono border border-slate-200">
                  Auto-ID
                </span>
              </div>
            </div>

            {/* Quick Publish Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || isUploadingImage}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white font-bold rounded-xl shadow-md transition-all cursor-pointer text-xs disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{isSubmitting ? 'Publishing to Server...' : 'Save & Publish Product'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
