'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Plus,
  Minus,
  Droplets,
  Feather,
  RefreshCw,
  AlertCircle,
  Eye,
  X,
  Search,
  Award,
  Lock,
  Wallet
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useApp } from '@/context/AppContext';
import { productService } from '@/services/products';
import { walletService } from '@/services/wallet';
import { ProductItem } from '@/types/product';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

export default function MemberProductsPage() {
  const router = useRouter();
  const {
    user,
    accountStatus,
    isLoggedIn,
    authLoading,
    cart,
    cartCount,
    cartGrandTotal,
    cartTotalBV,
    addToCart,
    setCurrentPage,
    showToast
  } = useApp();

  const isInactive = accountStatus !== 'ACTIVE';

  // Catalogue Data State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productsList, setProductsList] = useState<ProductItem[]>([]);

  // Search & Category Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Quantities for Catalogue Cards (key: productId -> qty)
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});

  // Product Details Modal
  const [detailProduct, setDetailProduct] = useState<any | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  // Spendable Withdrawal Wallet state (Current Week Generated + Closed Available Balance)
  const [spendableWallet, setSpendableWallet] = useState<{
    currentWeek: number;
    available: number;
    total: number;
  }>({ currentWeek: 0, available: 0, total: 0 });

  // Fetch Products via Product Service
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, walletRes] = await Promise.all([
        isLoggedIn ? productService.getProducts() : productService.getPublicProducts(),
        isLoggedIn && !isInactive ? walletService.getWalletData().catch(() => null) : Promise.resolve(null),
      ]);
      if (res.success && res.data?.products && Array.isArray(res.data.products)) {
        setProductsList(res.data.products);
      } else {
        setError(extractErrorMessage(res, 'Failed to load products from server.'));
        setProductsList([]);
      }
      if (walletRes?.success && walletRes.data?.walletOverview) {
        const ov: any = walletRes.data.walletOverview;
        const currentWeek =
          Number(ov.pendingPayout ?? ov.pendingBalance ?? walletRes.data.currentWeek?.withdrawalAmount ?? 0) || 0;
        const available = Number(ov.availableBalance ?? ov.availableWithdrawal ?? 0) || 0;
        setSpendableWallet({
          currentWeek,
          available,
          total: Number((currentWeek + available).toFixed(2)),
        });
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Unable to connect to product service.'));
      setProductsList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      fetchProducts();
    }
  }, [authLoading, isLoggedIn, isInactive]);

  // Adapt products from Admin/Server catalog based on activation status:
  // - All active products from admin/backend are shown.
  // - When user is activated: the starter 4-pack acts as a normal repurchase pack.
  // - When user is NOT activated: the starter 4-pack acts as the official Activation Starter Kit.
  const displayProducts = useMemo(() => {
    return productsList.map((p) => {
      const isKit =
        Boolean(p.isStarterKit) ||
        p.id === 'skyfee-starter-kit' ||
        p.sku === 'SS-KIT-001' ||
        p.productType === 'ACTIVATION_KIT' ||
        p.category === 'Starter Activation Kit' ||
        p.category === 'Starter Kit';

      if (isKit) {
        if (!isInactive) {
          return {
            ...p,
            name: p.name || 'Skyfee™ Anion Sanitary Pad (4-Pack Combo)',
            category: p.category || 'Monthly Repurchase',
            badge: p.badge || 'Best Value 4-Pack',
            isStarterKit: false,
            description:
              p.description ||
              'Wholesale 4-pack of Skyfee™ Anion Sanitary Pads (20 pads per pack = 80 total pads) with 100 Business Volume (BV) included at distributor pricing.',
          };
        }
        return {
          ...p,
          name: p.name || 'Skyfee™ Fresher Activation Starter Kit',
          category: p.category || 'Starter Activation Kit',
          badge: p.badge || 'Official Activation Kit',
          isStarterKit: true,
        };
      }
      return p;
    });
  }, [productsList, isInactive]);

  // Initialize card quantities
  useEffect(() => {
    const initial: Record<string, number> = {};
    displayProducts.forEach((p) => {
      initial[p.id] = 1;
    });
    setCardQuantities(initial);
  }, [displayProducts]);

  // Categories derived dynamically from displayed products
  const categories = useMemo(() => {
    const set = new Set<string>();
    displayProducts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [displayProducts]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return displayProducts.filter((product) => {
      const matchesCategory = selectedCategory === 'ALL' || product.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.tagline && product.tagline.toLowerCase().includes(q)) ||
        (product.description && product.description.toLowerCase().includes(q)) ||
        (product.category && product.category.toLowerCase().includes(q)) ||
        (product.size && product.size.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [displayProducts, selectedCategory, searchQuery]);

  // Quantity handlers for cards: Count increase is disabled for Activation Kit when user is inactive
  const handleCardQtyChange = (productId: string, delta: number) => {
    const target = displayProducts.find((p) => p.id === productId);
    const isActivationPack = Boolean(target?.isStarterKit);
    if (isInactive && isActivationPack && delta > 0) {
      showToast('Activation Kit count is fixed to 1 pack for unactivated associates.', 'info');
      return;
    }
    setCardQuantities((prev) => ({
      ...prev,
      [productId]: isInactive && isActivationPack ? 1 : Math.max(1, (prev[productId] || 1) + delta),
    }));
  };

  // Add to Cart action
  const handleAddToCart = (product: any) => {
    const isActivationPack = Boolean(product.isStarterKit);
    const qty = isInactive && isActivationPack ? 1 : (cardQuantities[product.id] || 1);
    addToCart(product, qty);
  };

  // Buy Now action: adds to cart and navigates to checkout or cart
  const handleBuyNow = (product: any) => {
    const isActivationPack = Boolean(product.isStarterKit);
    const qty = isInactive && isActivationPack ? 1 : (cardQuantities[product.id] || 1);
    addToCart(product, qty);
    if (isActivationPack) {
      setCurrentPage('checkout');
      router.push('/checkout');
    } else {
      setCurrentPage('cart');
      router.push('/cart');
    }
  };

  // Open Details Modal (hydrates latest item from GET /api/member/products/:id)
  const handleOpenDetails = async (product: any) => {
    setDetailProduct(product);
    const isActivationPack = Boolean(product.isStarterKit);
    setDetailQty(isInactive && isActivationPack ? 1 : (cardQuantities[product.id] || 1));
    try {
      const detailRes = await productService.getProductById(String(product.dbId ?? product.id));
      if (detailRes.success && detailRes.data) {
        setDetailProduct({
          ...detailRes.data,
          isStarterKit: product.isStarterKit,
          badge: product.badge || detailRes.data.badge,
          category: product.category || detailRes.data.category,
          name: product.name || detailRes.data.name,
        });
      }
    } catch {
      // Keep card product if detail fetch fails
    }
  };

  // Add to Cart from Details Modal
  const handleAddFromDetails = () => {
    if (!detailProduct) return;
    const isActivationPack = Boolean(detailProduct.isStarterKit);
    const qty = (isInactive && isActivationPack) ? 1 : detailQty;
    addToCart(detailProduct, qty);
    setDetailProduct(null);
  };

  // Buy Now from Details Modal
  const handleBuyNowFromDetails = () => {
    if (!detailProduct) return;
    const isActivationPack = Boolean(detailProduct.isStarterKit);
    const qty = (isInactive && isActivationPack) ? 1 : detailQty;
    addToCart(detailProduct, qty);
    setDetailProduct(null);
    if (isActivationPack) {
      setCurrentPage('checkout');
      router.push('/checkout');
    } else {
      setCurrentPage('cart');
      router.push('/cart');
    }
  };

  return (
    <MemberLayout
      title="Products"
      allowInactive={true}
    >
      <div className="-mt-4 space-y-4 animate-fadeIn">

        {/* ========================================================================= */}
        {/* 1. PAGE HEADER: SEARCH & CATEGORY FILTERS (MINIMAL)                       */}
        {/* ========================================================================= */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3.5 sm:p-4 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">

            {/* Title */}
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Skyfee™ Products
            </h2>

            {/* Product Live Search Input */}
            <div className="w-full sm:w-72 relative">
              <label htmlFor="product-search" className="sr-only">Search products</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="product-search"
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 bg-slate-50/50 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Dynamic Category Tabs */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const count = cat === 'ALL'
                  ? displayProducts.length
                  : displayProducts.filter(p => p.category === cat).length;
                const isSelected = selectedCategory === cat;

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${isSelected
                      ? 'bg-[#04433d] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    <span>
                      {cat === 'ALL'
                        ? 'All'
                        : cat === 'Starter Activation Kit'
                        ? 'Starter Kit'
                        : cat === 'Monthly Repurchase'
                        ? 'Regular Packs'
                        : cat}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Pills: Wallet Balance + Cart Preview Link */}
            <div className="flex flex-wrap items-center gap-2">
              {isLoggedIn && !isInactive && (
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold"
                  title={`Available: ₹${spendableWallet.available.toLocaleString('en-IN')} • Total Usable at Checkout: ₹${spendableWallet.total.toLocaleString('en-IN')}`}
                >
                  <Wallet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Wallet Balance: <strong className="font-mono">₹{spendableWallet.total.toLocaleString('en-IN')}</strong>
                  </span>
                </div>
              )}

              {cartCount > 0 && (
                <button
                  onClick={() => {
                    setCurrentPage('cart');
                    router.push('/cart');
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-[#0d9488] text-xs font-bold hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{cartCount} in Cart (₹{cartGrandTotal.toLocaleString('en-IN')})</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. LOADING & ERROR STATES                                                 */}
        {/* ========================================================================= */}
        {loading && (
          <div className="p-12 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center gap-3 text-slate-600">
            <RefreshCw className="w-8 h-8 text-[#0d9488] animate-spin" />
            <span className="text-sm font-semibold">Loading Official Skyfee™ Catalogue...</span>
          </div>
        )}

        {error && (
          <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchProducts}
              className="px-4 py-2 bg-white border border-rose-300 rounded-xl text-rose-900 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Empty Catalog / Search Results */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Search className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-900">
                {displayProducts.length === 0 ? 'No products available yet' : 'No packages found'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {displayProducts.length === 0
                  ? 'Products added from the admin catalog will appear here automatically.'
                  : `No packages matched your search criteria "${searchQuery}". Try clearing your search query or selecting "All Packages".`}
              </p>
            </div>
            {displayProducts.length > 0 && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('ALL');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer hover:bg-slate-800"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. PRODUCT CATALOGUE GRID                                                 */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const qty = cardQuantities[product.id] || 1;
            const isActivationPack = product.id === 'skyfee-starter-kit' || product.isStarterKit;
            const disableCountIncrease = isInactive && isActivationPack;

            return (
              <div
                key={product.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between overflow-hidden group border-t-4 hover:border-t-[#0d9488]"
              >
                <div>

                  {/* Product Visual Area */}
                  <div
                    onClick={() => handleOpenDetails(product)}
                    className="relative h-52 bg-gradient-to-b from-slate-50 to-white px-4 pt-12 pb-5 flex items-center justify-center cursor-pointer border-b border-slate-100 group/image"
                  >
                    <img
                      src={product.image || '/skyfee-product.jpg'}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full object-contain drop-shadow-md group-hover/image:scale-105 transition-transform duration-300"
                    />

                    {/* Top Badges */}
                    <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5">
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#04433d] text-white shadow-xs">
                        {product.packCount ? `${product.packCount} Packs • ${product.padCount} Pads` : product.size}
                      </span>
                      {product.badge && product.badge.toLowerCase() !== 'monthly repurchase' && (
                        <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs ${product.isStarterKit
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-teal-50 text-teal-800 border border-teal-200'
                          }`}>
                          {product.badge}
                        </span>
                      )}
                    </div>

                    {/* Hover Quick View Overlay */}
                    <div className="absolute inset-0 bg-[#022421]/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[1px]">
                      <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold flex items-center gap-1.5 shadow-lg">
                        <Eye className="w-3.5 h-3.5 text-[#0d9488]" />
                        <span>View Details</span>
                      </span>
                    </div>
                  </div>

                  {/* Product Details Area */}
                  <div className="p-5 space-y-3">
                    <div>
                      {product.category && product.category.toLowerCase() !== 'monthly repurchase' && (
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                          {product.category}
                        </span>
                      )}
                      <h3
                        onClick={() => handleOpenDetails(product)}
                        className="text-lg font-black text-slate-900 hover:text-[#0d9488] transition-colors cursor-pointer mt-0.5"
                        title={product.name}
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    {/* Feature Bullets */}
                    <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
                      {(product.features && product.features.length > 0
                        ? product.features.slice(0, 2)
                        : ['Anti-Bacterial Green Anion Strip', 'Cotton Top Layer & SAP Absorbent Core']
                      ).map((feat, idx) => {
                        const IconComp = idx % 2 === 0 ? Droplets : Feather;
                        return (
                          <div key={idx} className="flex items-center gap-2">
                            <IconComp className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                            <span className="text-[11px] truncate">{feat}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pricing, Quantity & Actions Footer */}
                <div className="p-5 pt-0 space-y-3">

                  {/* Price Row */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Your Price</span>
                      <div className="flex items-baseline gap-2">
                        <strong className="text-xl font-black text-[#04433d]">
                          ₹{product.price.toLocaleString('en-IN')}
                        </strong>
                        {Number(product.mrp) > 0 && (
                          <span className="text-xs text-slate-400 line-through">
                            ₹{product.mrp.toLocaleString('en-IN')} MRP
                          </span>
                        )}
                      </div>
                    </div>

                    {Number(product.retailMargin) > 0 && (
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Save ₹{product.retailMargin}
                      </span>
                    )}
                  </div>

                  {isLoggedIn && !isInactive && spendableWallet.total > 0 && (
                    <div className="px-3 py-1.5 rounded-xl bg-teal-50/70 border border-teal-200 text-[11px] font-bold text-[#04433d] flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                        <span>
                          {spendableWallet.total >= product.price * (disableCountIncrease ? 1 : qty)
                            ? 'Pay full amount with Wallet'
                            : `Use ₹${spendableWallet.total.toLocaleString('en-IN')} Wallet + pay rest online`}
                        </span>
                      </span>
                    </div>
                  )}

                  {/* Quantity Stepper */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-600">Select Quantity:</span>
                      <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs overflow-hidden">
                        <button
                          type="button"
                          disabled={disableCountIncrease}
                          onClick={() => handleCardQtyChange(product.id, -1)}
                          className={`px-2.5 py-1 text-slate-600 transition-colors ${disableCountIncrease ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400' : 'hover:bg-slate-100 cursor-pointer'
                            }`}
                          title={disableCountIncrease ? 'Count fixed to 1 pack for activation' : 'Decrease quantity'}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-bold text-slate-900 select-none">
                          {disableCountIncrease ? 1 : qty}
                        </span>
                        <button
                          type="button"
                          disabled={disableCountIncrease}
                          onClick={() => handleCardQtyChange(product.id, 1)}
                          className={`px-2.5 py-1 transition-colors ${disableCountIncrease
                            ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                            : 'text-slate-600 hover:bg-slate-100 cursor-pointer'
                            }`}
                          title={disableCountIncrease ? 'Count increase is disabled for Activation Kit' : 'Increase quantity'}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {disableCountIncrease && (
                      <span className="text-[10px] font-bold text-amber-700 flex items-center justify-end gap-1">
                        <Lock className="w-3 h-3 text-amber-600" />
                        <span>Fixed to 1 pack for account activation</span>
                      </span>
                    )}
                  </div>

                  {/* 2 Primary Actions: Add to Cart and Buy Now */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="py-2.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      title="Add to shopping cart"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#04433d] shrink-0" />
                      <span>Add to Cart</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBuyNow(product)}
                      className="py-2.5 px-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer shadow-md transition-all whitespace-nowrap"
                      title="Buy now and proceed to checkout"
                    >
                      <span>Buy Now</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2dd4bf] shrink-0" />
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* 4. PRODUCT DETAILS POPUP MODAL                                            */}
        {/* ========================================================================= */}
        {detailProduct && (
          <div className="fixed inset-0 z-50 bg-[#022421]/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Product Specifications
                </span>
                <button
                  onClick={() => setDetailProduct(null)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">

                {/* Product Visual */}
                <div className="h-56 rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-center relative">
                  <img
                    src={detailProduct.image || '/skyfee-product.jpg'}
                    alt={detailProduct.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full object-contain"
                  />
                </div>

                <div>
                  <h4 className="text-lg font-black text-slate-900">{detailProduct.name}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{detailProduct.description}</p>
                </div>

                {/* Technical Specifications Table */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-medium">Pack Count & Volume:</span>
                    <strong className="text-slate-900 font-bold">
                      {detailProduct.packCount ? `${detailProduct.packCount} Packs • ${detailProduct.padCount} Total Pads` : '1 Pack • 20 Pads'}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-medium">Pad Length & Wings:</span>
                    <strong className="text-slate-900 font-bold">{detailProduct.size}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-medium">Anti-Bacterial Strip:</span>
                    <strong className="text-teal-800 font-bold">Green Anion Chip Technology</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-medium">Absorption Core:</span>
                    <strong className="text-slate-900 font-bold">SAP Super Absorbent Polymer Core</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-medium">Quality Certification:</span>
                    <strong className="text-emerald-700 font-bold">IS 5405:2019 Certified</strong>
                  </div>
                  {detailProduct.retailMargin && (
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500 font-medium">Wholesale Associate Margin:</span>
                      <strong className="text-emerald-700 font-bold">₹{detailProduct.retailMargin} Margin</strong>
                    </div>
                  )}
                </div>

                {/* Modal Quantity & Action Controls */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Distributor Price</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#04433d]">
                        ₹{detailProduct.price?.toLocaleString('en-IN')}
                      </span>
                      {detailProduct.mrp && (
                        <span className="text-xs text-slate-400 line-through">
                          ₹{detailProduct.mrp?.toLocaleString('en-IN')} MRP
                        </span>
                      )}
                    </div>
                  </div>

                  {(() => {
                    const isModalActivationPack = detailProduct.id === 'skyfee-starter-kit' || detailProduct.isStarterKit;
                    const disableModalCount = isInactive && isModalActivationPack;

                    return (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden">
                          <button
                            type="button"
                            disabled={disableModalCount}
                            onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                            className={`px-2 py-2 text-slate-600 transition-colors ${disableModalCount ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400' : 'hover:bg-slate-100 cursor-pointer'
                              }`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-slate-900 select-none">
                            {disableModalCount ? 1 : detailQty}
                          </span>
                          <button
                            type="button"
                            disabled={disableModalCount}
                            onClick={() => setDetailQty(detailQty + 1)}
                            className={`px-2 py-2 transition-colors ${disableModalCount ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400' : 'text-slate-600 hover:bg-slate-100 cursor-pointer'
                              }`}
                            title={disableModalCount ? 'Count increase is disabled for Activation Kit' : 'Increase quantity'}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleAddFromDetails}
                          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition-colors flex items-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleBuyNowFromDetails}
                          className="px-5 py-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-md transition-all flex items-center gap-1.5"
                        >
                          <span>Buy Now</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#2dd4bf]" />
                        </button>
                      </div>
                    );
                  })()}

                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </MemberLayout>
  );
}
