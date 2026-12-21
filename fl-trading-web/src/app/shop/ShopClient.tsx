'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { publicService } from '@/services/public';
import {
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Star,
  ArrowRight,
  Plus,
  Minus,
  X,
  Truck,
  Zap,
  Search,
  Layers,
  Award,
  Package,
  Check,
  Droplets,
  Feather,
  Shield,
  Wind,
  Phone,
  Mail,
  Send,
  Eye
} from 'lucide-react';
import { PRODUCTS } from '@/data/planData';
import { useApp } from '@/context/AppContext';
import { productService } from '@/services/products';
import { ProductItem } from '@/types/product';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

export default function ShopPage() {
  const router = useRouter();
  const { addToCart, buyNow, setCurrentPage, isLoggedIn, showToast, companyInfo } = useApp();

  // Products Data State
  const [productsList, setProductsList] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShopProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productService.getPublicProducts();
      if (res.success && res.data?.products) {
        setProductsList(res.data.products);
      } else {
        setError(extractErrorMessage(res, 'Failed to load products'));
        setProductsList([]);
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Unable to connect to product service'));
      setProductsList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShopProducts();
  }, []);

  // Filter & Search states
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Inspection states
  const [inspectProduct, setInspectProduct] = useState<ProductItem | null>(null);
  const [modalQty, setModalQty] = useState<number>(1);
  const [selectedDetailTab, setSelectedDetailTab] = useState<string>('starter-kit');

  // Enquiry modal state
  const [enquiryModalOpen, setEnquiryModalOpen] = useState<boolean>(false);
  const [enquirySubject, setEnquirySubject] = useState<string>('Product Information');
  const [enquirySubmitted, setEnquirySubmitted] = useState<boolean>(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    message: ''
  });

  // Category filter tabs (dynamic from server catalog)
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(productsList.map((p) => p.category).filter(Boolean))
    );
    return [
      { id: 'All', label: 'All Variants', count: productsList.length },
      ...unique.map((cat) => ({
        id: cat,
        label: cat,
        count: productsList.filter((p) => p.category === cat).length,
      })),
    ];
  }, [productsList]);

  const filteredProducts = productsList.filter(product => {
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (product.name || '').toLowerCase().includes(q) ||
      (product.tagline || '').toLowerCase().includes(q) ||
      (product.size || '').toLowerCase().includes(q) ||
      (product.description || '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  // Lock background scrolling when any modal is open
  useEffect(() => {
    if (inspectProduct || enquiryModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [inspectProduct, enquiryModalOpen]);

  const handleInspect = async (product: ProductItem) => {
    setInspectProduct(product);
    setModalQty(1);
    try {
      const detailRes = await productService.getPublicProductById(String(product.dbId ?? product.id));
      if (detailRes.success && detailRes.data) {
        setInspectProduct(detailRes.data);
      }
    } catch {
      // Keep list item if detail lookup fails
    }
  };

  const handleBuyNow = (product: ProductItem, qty = 1) => {
    if (!isLoggedIn) {
      showToast('Please register for free first to order products.', 'info');
      setCurrentPage('register');
      router.push('/register');
      return;
    }
    if (!buyNow(product, qty)) return;
    setCurrentPage('checkout');
    router.push('/checkout');
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const subjectPrefix = enquirySubject ? `[${enquirySubject}]\n` : '';
      const cityLine = enquiryForm.city.trim() ? `City/State: ${enquiryForm.city.trim()}\n\n` : '';
      const res = await publicService.submitContact({
        name: enquiryForm.name.trim(),
        email: enquiryForm.email.trim(),
        phone: enquiryForm.phone.trim(),
        message: `${subjectPrefix}${cityLine}${enquiryForm.message.trim()}`,
      });
      if (res.success) {
        setEnquirySubmitted(true);
        setTimeout(() => {
          setEnquirySubmitted(false);
          setEnquiryModalOpen(false);
          setEnquiryForm({ name: '', phone: '', email: '', city: '', message: '' });
        }, 2500);
      } else {
        showToast(res.error || 'Failed to submit enquiry. Please try again.', 'error');
      }
    } catch {
      showToast('Failed to submit enquiry. Please try again.', 'error');
    }
  };

  const starterKitProduct = productsList.find(p => p.isStarterKit) || productsList[0] || PRODUCTS[0];
  const singlePackProduct = productsList.find(p => p.id === 'skyfee-single-pack' || !p.isStarterKit) || productsList[1] || PRODUCTS[1];

  const starterPacks = Number(starterKitProduct?.packCount) || 6;
  const starterPads = Number(starterKitProduct?.padCount) || 120;
  const starterPrice = Number(starterKitProduct?.price) || 1500;
  const padsPerPack = Math.max(1, Math.round(starterPads / starterPacks));
  const starterSize = String(starterKitProduct?.size || 'XL with Wings (290mm)');
  const singleSize = String(singlePackProduct?.size || 'XL with Wings (290mm)');

  // Technical specifications for the Detail section
  const productSpecs = [
    {
      id: "starter-kit",
      label: `${starterPacks}-Pack Combo (${starterPads} Pads)`,
      product: starterKitProduct,
      padLength: starterSize,
      wings: "Soft Double-Sticky Wings",
      packContents: `${starterPacks} Sealed Packs × ${padsPerPack} Pads = ${starterPads} Pads`,
      coreTechnology: "Built-in Anti-Bacterial Green Anion Strip",
      absorbentCore: "High-Quality Japanese Gel Core (SAP)",
      topSheet: "Soft Cotton-Feel Top Layer",
      bottomFilm: "Breathable Leak-Proof Bottom Sheet",
      certification: "IS 5405:2019 Certified",
      bestFor: "Day & Night Heavy/Medium Flow, Full Month Home Use",
      shelfLife: "36 Months from Manufacturing Date"
    },
    {
      id: "single-pack",
      label: `Single Pack (${singlePackProduct?.padCount || 20} Pads)`,
      product: singlePackProduct,
      padLength: singleSize,
      wings: "Soft Double-Sticky Wings",
      packContents: `${singlePackProduct?.packCount || 1} Sealed Pack × ${singlePackProduct?.padCount || 20} Pads`,
      coreTechnology: "Built-in Anti-Bacterial Green Anion Strip",
      absorbentCore: "High-Quality Japanese Gel Core (SAP)",
      topSheet: "Soft Cotton-Feel Top Layer",
      bottomFilm: "Breathable Leak-Proof Bottom Sheet",
      certification: "IS 5405:2019 Certified",
      bestFor: "Monthly Reorders & Everyday Hygiene",
      shelfLife: "36 Months from Manufacturing Date"
    }
  ];

  const currentSpec = productSpecs.find(s => s.id === selectedDetailTab) || productSpecs[0];

  return (
    <div className="w-full pb-20 space-y-16 sm:space-y-24 bg-slate-50/50">

      {/* ========================================================= */}
      {/* 1. PRODUCT HERO BANNER                                    */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#082f49] via-[#0c4a6e] to-[#075985] text-white pt-10 sm:pt-14 lg:pt-16 pb-14 sm:pb-20 border-b border-[#0c4a6e]/30 shadow-2xl">
        {/* Subtle Ambient Lighting */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0c4a6e]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-96 h-96 bg-[#1e1b4b]/40 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">

            {/* Left Column: Branding, Tagline & Direct Actions */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#38bdf8] text-xs font-bold uppercase tracking-wider shadow-sm mb-2 sm:mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{companyInfo.name} • Skyfee™ Hygiene Care Range</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12]">
                Pure Comfort For Your{' '}
                <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#fef08a] bg-clip-text text-transparent">
                  Sensitive Days
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-sky-100/90 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Feel clean and comfortable every day with our safe <strong>anti-bacterial green anion strip</strong>, soft cotton top layer, and super-absorbent gel core for day-and-night leak protection.
              </p>

              {/* Action Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <a
                  href="#catalogue"
                  className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-2"
                >
                  <Award className="w-4 h-4 shrink-0" />
                  <span>View Starter Kit (₹{starterPrice.toLocaleString('en-IN')})</span>
                </a>

                <button
                  onClick={() => {
                    setEnquirySubject("Product Catalogue Inquiry");
                    setEnquiryModalOpen(true);
                  }}
                  className="w-full sm:w-auto justify-center px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-sky-100 hover:text-white font-bold text-xs uppercase tracking-wider border border-sky-500/30 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>Ask About Products</span>
                </button>
              </div>

            </div>

            {/* Right Column: Hero Visual Product Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md bg-gradient-to-b from-[#082f49]/95 via-[#06243a]/98 to-[#041828] border border-[#38bdf8]/45 rounded-2xl p-5 sm:p-6 shadow-[0_25px_60px_rgba(2,132,199,0.28)] relative overflow-hidden backdrop-blur-xl group">

                {/* Header Tag */}
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-sky-500/20">
                  <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 shrink-0" /> {starterKitProduct?.badge || 'Featured Pack • Skyfee™ Care'}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-mono font-bold bg-[#0c4a6e] text-[#7dd3fc] px-2.5 py-0.5 rounded-full border border-[#0c4a6e]/40 whitespace-nowrap shrink-0">
                    {starterKitProduct?.size || '290mm XL'} • {padsPerPack} Pads/Pack
                  </span>
                </div>

                {/* Primary Image Stage */}
                <div
                  onClick={() => handleInspect(starterKitProduct)}
                  className="relative rounded-xl overflow-hidden bg-gradient-to-b from-[#082f49] to-[#082f49] border border-sky-500/20 p-4 cursor-pointer"
                >
                  <img
                    src={starterKitProduct?.image || '/skyfee-product.jpg'}
                    alt={starterKitProduct?.name || 'Skyfee Sanitary Pads Pack'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-56 sm:h-64 object-contain rounded-lg transform group-hover:scale-105 transition-transform duration-500 drop-shadow-2xl"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <div className="text-white text-xs space-y-0.5">
                      <p className="font-extrabold text-sm text-white">{starterKitProduct?.name || 'Skyfee™ Anion Sanitary Pads'}</p>
                      <p className="text-[11px] text-sky-300">{starterKitProduct?.tagline || 'Cotton-Soft • Anti-Bacterial Strip • Day & Night Leak-Free'}</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Quick Feature Strip */}
                <div className="mt-4 pt-3 border-t border-sky-500/20 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-sky-200">Starter Kit Pack:</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-white">₹{(starterKitProduct?.price ?? 1500).toLocaleString('en-IN')}</span>
                      <span className="text-xs text-sky-300 font-bold">{starterPacks} Packs • {starterPads} Pads</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBuyNow(starterKitProduct, 1)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Instant Order</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. OUR PRODUCTS (Product Catalogue)                       */}
      {/* ========================================================= */}
      <section id="catalogue" className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8 scroll-mt-24">

        {/* Section Header */}
        <div className="relative flex flex-col items-center gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1.5 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0c4a6e] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3.5">
              <Package className="w-3.5 h-3.5" />
              <span>Verified Product Range</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Our Products Catalogue
            </h2>
            <p className="text-slate-600 text-sm max-w-2xl mx-auto leading-relaxed">
              Explore authentic Skyfee™ sanitary pad collections designed for everyday personal hygiene, household value bundles, and distributor stocks.
            </p>
          </div>

          <div className="text-xs text-slate-500 font-medium md:absolute md:right-0 md:bottom-6">
            Showing <span className="font-bold text-slate-900">{filteredProducts.length}</span> of {productsList.length} Variants
          </div>
        </div>

        {/* Filter and Search Controls */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${activeCategory === cat.id
                  ? 'bg-[#0c4a6e] text-white shadow-md border border-[#0c4a6e]'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeCategory === cat.id ? 'bg-[#0c4a6e] text-[#082f49] font-bold' : 'bg-slate-200 text-slate-600'
                  }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name, pack size, variant..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#0c4a6e] bg-slate-50"
            />
          </div>

        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="h-48 bg-slate-100 rounded-xl"></div>
                <div className="h-5 bg-slate-100 rounded-lg w-3/4"></div>
                <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
                <div className="h-10 bg-slate-100 rounded-xl"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error Alert with Retry */}
        {error && (
          <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-black text-rose-950">Unable to load shop catalogue</p>
              <p className="text-xs text-rose-700">{error}</p>
            </div>
            <button
              onClick={fetchShopProducts}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm shrink-0"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && !loading && !error && (
          <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Package className="w-7 h-7" />
            </div>
            <h3 className="text-base font-black text-slate-900">No matching products found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No product matched your filter or search query &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-[#0c4a6e] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group"
            >

              {/* Product Visual Stage */}
              <div
                onClick={() => handleInspect(product)}
                className="relative bg-gradient-to-b from-[#f0f9ff] via-[#e6f7f4] to-[#f8fafc] px-6 pt-10 pb-12 flex items-center justify-center cursor-pointer overflow-hidden border-b border-slate-100"
              >
                <div className="w-full h-52 sm:h-56 relative flex items-center justify-center">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full object-contain rounded-lg transform group-hover:scale-108 transition-transform duration-500 drop-shadow-md"
                  />
                </div>

                {/* Top Left Badge */}
                {Boolean(product.category) && (
                  <span className={`absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs text-white ${product.isStarterKit
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600'
                    : 'bg-[#0c4a6e] border border-[#38bdf8]/40'
                    }`}>
                    {product.category}
                  </span>
                )}

                {/* Bottom Spec Badge */}
                <span className="absolute bottom-3 left-3 text-[10px] font-bold bg-white/95 backdrop-blur-md text-slate-800 border border-slate-200 px-2.5 py-0.5 rounded-md shadow-xs">
                  {product.padCount} Pads • {product.size || 'XL with Wings (290mm)'}
                </span>

                {/* Quick Inspect Hover Button */}
                <div className="absolute inset-0 bg-slate-900/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="bg-white/95 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#0c4a6e]" /> Quick Inspect
                  </span>
                </div>
              </div>

              {/* Product Information Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">

                  {/* Title (Left) & Rating/Reviews (Right) */}
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      onClick={() => handleInspect(product)}
                      className="font-extrabold text-slate-900 text-base group-hover:text-white transition-colors cursor-pointer line-clamp-1 leading-snug"
                    >
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-amber-500 shrink-0 pt-0.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-slate-900 text-[11px]">{product.rating}</span>
                      <span className="text-slate-400 text-[11px]">({product.reviewsCount})</span>
                    </div>
                  </div>

                  {/* Tagline / Subtitle */}
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {product.tagline}
                  </p>

                  {/* Feature Checkpoints */}
                  <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-600 border-t border-slate-100">
                    {(product.features && product.features.length > 0
                      ? product.features.slice(0, 2)
                      : ['Cotton-Soft & Anti-Bacterial Anion', 'Rash-Free 24/7 Leak-Proof Protection']
                    ).map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>

                </div>

                {/* Price & Action Buttons */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-black text-[#0c4a6e]">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      {Number(product.mrp) > 0 && (
                        <span className="text-xs text-slate-400 line-through ml-2">
                          ₹{product.mrp.toLocaleString('en-IN')} MRP
                        </span>
                      )}
                    </div>
                    {Number(product.retailMargin) > 0 && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        Save ₹{product.retailMargin}
                      </span>
                    )}
                  </div>

                  {isLoggedIn ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => addToCart(product, 1)}
                        className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-[#0c4a6e]" />
                        <span>Add to Cart</span>
                      </button>

                      <button
                        onClick={() => handleBuyNow(product, 1)}
                        className="py-2.5 px-3 rounded-xl bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-sky-950/20"
                      >
                        <span>Buy Now</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#38bdf8]" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setCurrentPage('register')}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#bae6fd]" />
                      <span>Buy Now</span>
                    </button>
                  )}
                </div>

              </div>

            </div>
          ))}
        </div>

      </section>


      {/* ========================================================= */}
      {/* 5. ENQUIRY / GET STARTED                                  */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-8">

        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0c4a6e] text-xs font-bold uppercase tracking-wider mb-2.5 sm:mb-3.5">
            <Mail className="w-3.5 h-3.5" />
            <span>Connect &amp; Support</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Product Questions &amp; Bulk Orders
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Have questions about Skyfee™ sanitary pads, college drives, bulk orders, or delivery? Our support team is here to help.
          </p>
        </div>

        {/* 3 Call-To-Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1: Product Enquiry Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-200 text-[#0c4a6e] flex items-center justify-center">
                <Send className="w-6 h-6 text-[#0c4a6e]" />
              </div>
              <h4 className="text-lg font-black text-slate-900">Ask About Products</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Want to know more about our Anion Strip, materials, safety certifications, or anything else?
              </p>
            </div>
            <button
              onClick={() => {
                setEnquirySubject("General Product Enquiry");
                setEnquiryModalOpen(true);
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#0c4a6e] hover:bg-[#0284c7] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer text-center"
            >
              Open Enquiry Form
            </button>
          </div>

          {/* Card 2: Starter Kit Immediate Order */}
          <div className="bg-gradient-to-b from-[#082f49] to-[#082f49] text-white rounded-2xl border border-sky-500/30 p-6 sm:p-7 shadow-md flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#0c4a6e] border border-sky-400/40 text-[#38bdf8] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-black text-white">Order Starter Kit</h4>
              <p className="text-xs text-sky-100/80 leading-relaxed">
                Order your ₹{starterPrice.toLocaleString('en-IN')} kit ({starterPacks} packs / {starterPads} pads) now for fast courier delivery anywhere in India.
              </p>
            </div>
            <button
              onClick={() => handleBuyNow(starterKitProduct, 1)}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer text-center"
            >
              Order Kit Now (₹{starterPrice.toLocaleString('en-IN')})
            </button>
          </div>

          {/* Card 3: College Campus & Bulk Orders */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                <Truck className="w-6 h-6 text-amber-600" />
              </div>
              <h4 className="text-lg font-black text-slate-900">Bulk &amp; Institutional Orders</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Looking to order sanitary pads in bulk for your organization, NGO, women&apos;s group, or retail store?
              </p>
            </div>
            <button
              onClick={() => {
                setEnquirySubject("Campus & Bulk Supply Enquiry");
                setEnquiryModalOpen(true);
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#0c4a6e] hover:bg-[#0284c7] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer text-center"
            >
              Ask About Bulk Orders
            </button>
          </div>

        </div>

      </section>

      {/* ========================================================= */}
      {/* PRODUCT INSPECTION MODAL                                  */}
      {/* ========================================================= */}
      {inspectProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-8 relative flex flex-col md:flex-row border border-slate-200">

            {/* Modal Close Button */}
            <button
              onClick={() => setInspectProduct(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Product Image & Claims Visual */}
            <div className="md:w-1/2 bg-[#082f49] p-6 flex flex-col justify-between text-white">
              <div className="relative rounded-xl overflow-hidden border border-[#38bdf8]/40 p-3 sm:p-4 bg-slate-950 flex items-center justify-center">
                <img
                  src={inspectProduct.image}
                  alt={inspectProduct.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[16/9] object-contain rounded-lg drop-shadow-xl"
                />
                <span className="absolute bottom-3 left-3 bg-[#082f49]/90 text-[10px] font-bold text-[#7dd3fc] px-2.5 py-1 rounded-md border border-[#0c4a6e]/40">
                  IS 5405:2019 Certified Quality
                </span>
              </div>

              {/* Exact Features from Skyfee packaging */}
              <div className="mt-4 space-y-2 bg-[#082f49] p-3.5 rounded-xl border border-[#0c4a6e]/30 text-xs">
                <div className="font-bold text-[#38bdf8] uppercase text-[10px] tracking-wider">
                  Skyfee™ Pack Highlights
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-sky-100">
                  <span className="flex items-center gap-1">✔ Cotton-Soft Layer</span>
                  <span className="flex items-center gap-1">✔ Rash-Free Comfort</span>
                  <span className="flex items-center gap-1">✔ 24/7 Protection</span>
                  <span className="flex items-center gap-1">✔ Leak Proof XL</span>
                  <span className="flex items-center gap-1">✔ No Odor Worries</span>
                  <span className="flex items-center gap-1">✔ Anion Green Strip</span>
                </div>
              </div>
            </div>

            {/* Right Details & Purchase Box */}
            <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                  {inspectProduct.name}
                </h2>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-[#0c4a6e]">
                    ₹{inspectProduct.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    ₹{inspectProduct.mrp.toLocaleString('en-IN')} MRP
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Save ₹{inspectProduct.retailMargin}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {inspectProduct.description}
                </p>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Key Benefits:</h4>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {inspectProduct.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Quantity Selector & Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Quantity:</span>
                  <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-slate-50">
                    <button
                      onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                      className="px-3 py-1 hover:bg-slate-200 text-slate-700 font-bold"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 py-1 text-xs font-bold text-slate-900">{modalQty}</span>
                    <button
                      onClick={() => setModalQty(modalQty + 1)}
                      className="px-3 py-1 hover:bg-slate-200 text-slate-700 font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isLoggedIn ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        addToCart(inspectProduct, modalQty);
                        setInspectProduct(null);
                      }}
                      className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer text-center"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => {
                        handleBuyNow(inspectProduct, modalQty);
                        setInspectProduct(null);
                      }}
                      className="py-3 px-4 rounded-xl bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer text-center shadow-lg shadow-sky-900/30"
                    >
                      Buy Now
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setInspectProduct(null);
                        setCurrentPage('register');
                      }}
                      className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer text-center shadow-lg shadow-sky-900/30 flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-[#bae6fd]" />
                      <span>Register Free to Order</span>
                    </button>
                    <p className="text-[11px] text-slate-500 text-center">
                      Join as an associate (₹0 joining fee) to access the online cart & member benefits.
                    </p>
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PRODUCT ENQUIRY MODAL                                     */}
      {/* ========================================================= */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 overflow-hidden shadow-2xl relative my-8">
            <button
              onClick={() => setEnquiryModalOpen(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-sky-50 to-emerald-50">
              <span className="text-[10px] font-bold text-[#0c4a6e] uppercase tracking-wider">
                Official Product Support Desk
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1">
                {enquirySubject}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Fill out the form below and an {companyInfo.name} representative will get in touch shortly.
              </p>
            </div>

            {enquirySubmitted ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-black text-slate-900">Enquiry Received Successfully!</h4>
                <p className="text-xs text-slate-600">
                  Thank you for reaching out. Your request has been assigned reference ticket <strong>#FLT-{Math.floor(100000 + Math.random() * 900000)}</strong>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="p-6 space-y-4">

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={enquiryForm.name}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 6284834343"
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">City / State</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. New Delhi, Delhi"
                      value={enquiryForm.city}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, city: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={enquiryForm.email}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Message / Requirements</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tell us about your requirements (sample request, starter kit query, campus distribution)..."
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0c4a6e]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEnquiryModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Enquiry</span>
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
