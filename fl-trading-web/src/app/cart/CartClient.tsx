'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Tag,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PRODUCTS } from '@/data/planData';

const CartPage = () => {
  const router = useRouter();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartSubtotal,
    cartMRP,
    cartTotalSavings,
    cartGrandTotal,
    setCurrentPage,
    addToCart,
    isLoggedIn,
    accountStatus,
    starterProduct,
    companyInfo,
  } = useApp();

  const hasStarterKit = cart.some(
    (item: any) =>
      item.id === 'skyfee-starter-kit' ||
      item.isStarterKit ||
      item.name?.toLowerCase().includes('starter') ||
      item.name?.toLowerCase().includes('activation')
  );

  if (!isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-[#0c4a6e] border border-[#38bdf8]/40 flex items-center justify-center text-[#38bdf8] shadow-xl">
          <ShoppingBag className="w-10 h-10 text-[#38bdf8]" />
        </div>
        <div className="space-y-2">
          <span className="inline-block text-xs font-black uppercase tracking-widest text-[#0c4a6e] bg-sky-50 px-3.5 py-1 rounded-full border border-sky-200 mb-2 sm:mb-3">
            Registration Required
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Register to Access Your Cart & Order Products
          </h2>
        </div>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          {companyInfo.name} products and starter packages are exclusively available through our registered associate network. Registration is 100% free with ₹0 joining fee.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={() => {
              setCurrentPage('register');
              router.push('/register');
            }}
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-sky-900/30 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#bae6fd]" />
            <span>Register Free Now (₹0 Joining Fee)</span>
          </button>
          <button
            onClick={() => {
              setCurrentPage('login');
              router.push('/login');
            }}
            className="px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Already an Associate? Login
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0c4a6e]">
          <ShoppingBag className="w-10 h-10 text-[#0c4a6e]" />
        </div>
        <h2 className="text-3xl font-black text-slate-900">Your Cart is Currently Empty</h2>
        <p className="text-slate-600 max-w-md mx-auto text-sm">
          Activate your associate account with the official ₹1,500 Skyfee™ starter package ({starterProduct?.packCount || 6} packs) or restock your monthly repurchases.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={() => {
              addToCart(starterProduct || PRODUCTS[0], 1);
              setCurrentPage('checkout');
              router.push('/checkout');
            }}
            className="px-6 py-3.5 rounded-xl bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-lg"
          >
            Add Starter Kit & Checkout (₹1,500)
          </button>
          <button
            onClick={() => {
              setCurrentPage('shop');
              router.push('/products');
            }}
            className="px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">

      {/* Title */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Shopping Cart</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review your Skyfee™ order before proceeding to payment.
          </p>
        </div>
        <button
          onClick={() => setCurrentPage('shop')}
          className="text-xs font-bold text-[#0c4a6e] hover:text-white cursor-pointer flex items-center gap-1"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6"
            >
              {/* Product Thumbnail */}
              <div className="w-24 h-24 rounded-xl bg-[#082f49] p-1.5 shrink-0 overflow-hidden border border-[#38bdf8]/30">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>

              {/* Item Info */}
              <div className="flex-1 space-y-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="font-extrabold text-slate-900 text-base">{item.name}</h3>
                  {accountStatus === 'ACTIVE' &&
                    !(
                      item.id === 'skyfee-starter-kit' ||
                      item.isStarterKit ||
                      item.name?.toLowerCase().includes('starter') ||
                      item.name?.toLowerCase().includes('activation')
                    ) &&
                    Number(item.bv) > 0 && (
                      <span className="text-[10px] font-bold bg-sky-50 text-[#0c4a6e] border border-sky-200 px-2 py-0.5 rounded-xl">
                        {Math.max(0, Number(item.bv) || 0) * item.quantity} BV
                      </span>
                    )}
                </div>
                <p className="text-xs text-slate-500">{item.tagline}</p>
                <div className="text-xs text-slate-600 pt-1">
                  Rate: <strong>₹{item.price}</strong> | MRP: <span className="line-through text-slate-400">₹{item.mrp}</span>
                </div>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50 shrink-0">
                <button
                  onClick={() => updateQuantity(item.id, -1)}
                  className="p-2 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-bold text-slate-900">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, 1)}
                  disabled={accountStatus !== 'ACTIVE' && (item.id === 'skyfee-starter-kit' || item.isStarterKit)}
                  className={`p-2 transition-colors ${accountStatus !== 'ACTIVE' && (item.id === 'skyfee-starter-kit' || item.isStarterKit)
                      ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                      : 'hover:bg-slate-200 text-slate-600 cursor-pointer'
                    }`}
                  title={accountStatus !== 'ACTIVE' && (item.id === 'skyfee-starter-kit' || item.isStarterKit) ? 'Count increase is disabled for Activation Kit' : 'Increase quantity'}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Line Price & Remove */}
              <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                <span className="text-lg font-black text-[#0c4a6e]">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
                  title="Remove from cart"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Order Summary & Checkout Box */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xl space-y-6">
            <h3 className="text-lg font-black text-slate-900 pb-3 border-b border-slate-100">
              Order Summary
            </h3>

            {/* Line items calculation */}
            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-slate-900">₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Retail MRP Savings:</span>
                <span>- ₹{cartTotalSavings.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Unactivated Member Notice */}
            {isLoggedIn && accountStatus !== 'ACTIVE' && (
              hasStarterKit ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-950">
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Starter Kit Activation Package</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    Proceed to checkout and complete payment to instantly activate your associate ID and begin earning 8-level generation commissions!
                  </p>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-amber-950">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Unactivated Associate Notice</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    You can purchase products, but distributor benefits (BV points, rewards, and generation matrix commissions) will not be credited until you activate your account with the official ₹1,500 Starter Kit.
                  </p>
                </div>
              )
            )}

            {/* Grand Total */}
            <div className="pt-4 border-t-2 border-slate-900 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900">Grand Total:</span>
              <div className="text-right">
                <span className="text-2xl font-black text-[#0c4a6e]">
                  ₹{cartGrandTotal.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 block">GST 0% (No Tax Deduction)</span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              onClick={() => {
                setCurrentPage('checkout');
                router.push('/checkout');
              }}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white font-extrabold text-xs uppercase tracking-wider hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] hover:text-white shadow-xl shadow-sky-950/40 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Proceed to Payment</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>100% Encrypted Payment • Instant Tax Invoice</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default CartPage;
