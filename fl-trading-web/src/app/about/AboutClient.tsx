'use client';

import React from 'react';
import {
  Heart,
  Target,
  Sparkles,
  ShieldCheck,
  ShoppingBag,
  Users,
  Repeat,
  TrendingUp,
  Layers,
  ArrowRight,
  CheckCircle2,
  Package,
  Compass,
  Award,
  Zap,
  Building2,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const AboutPage = () => {
  const { setCurrentPage, starterProduct, companyInfo } = useApp();

  return (
    <div className="w-full pb-14 sm:pb-20 space-y-10 sm:space-y-24 overflow-x-hidden">

      {/* ========================================================= */}
      {/* 1. ABOUT FL TRADING.CO (Hero & Company Introduction)    */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#082f49] via-[#0c4a6e] to-[#075985] text-white pt-6 sm:pt-16 lg:pt-20 pb-10 sm:pb-24 border-b border-[#0c4a6e]/30 shadow-2xl">
        {/* Ambient Glows */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#0c4a6e]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-[400px] h-[400px] bg-[#1e1b4b]/30 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 xl:gap-12 items-center">

            {/* Left Content */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-full px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#38bdf8] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-sm mb-1 sm:mb-3">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Daily Hygiene &amp; Simple Earning</span>
              </div>

              <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
                About <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#bae6fd] bg-clip-text text-transparent">{companyInfo.name}</span>
              </h1>

              <p className="text-sm sm:text-lg text-sky-100/90 leading-relaxed max-w-3xl mx-auto lg:mx-0">
                {companyInfo.name} is a health and wellness company focused on everyday personal care. We make soft, safe sanitary pads under our own brand, <strong>Skyfee™</strong>, so you can stay comfortable every day—and also earn money by sharing them with others.
              </p>

              <p className="text-xs sm:text-sm text-sky-200/75 leading-relaxed max-w-3xl mx-auto lg:mx-0">
                Instead of spending big money on TV ads and middlemen, we share those savings directly with families, students, and everyday people—giving you great products and rewarding you when you help our community grow.
              </p>

              <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <button
                  onClick={() => setCurrentPage('register')}
                  className="w-full sm:w-auto px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white hover:text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Join Free (₹0)</span>
                </button>
                <button
                  onClick={() => setCurrentPage('shop')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/10 text-sky-100 hover:text-white font-bold text-xs uppercase tracking-wider border border-sky-500/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>Explore Skyfee™ Products</span>
                </button>
              </div>
            </div>

            {/* Right Showcase Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-lg bg-gradient-to-b from-[#082f49]/95 via-[#06243a]/98 to-[#041828] border border-[#38bdf8]/45 rounded-3xl p-4 sm:p-8 shadow-[0_25px_60px_rgba(2,132,199,0.28)] space-y-4 sm:space-y-6 relative overflow-hidden backdrop-blur-xl">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> Skyfee™ Hygiene Care
                  </span>
                  <span className="text-[10px] font-bold bg-[#0c4a6e]/20 text-[#38bdf8] px-2.5 py-0.5 rounded-full">
                    Anion Green Strip
                  </span>
                </div>

                <div className="flex justify-center py-4">
                  <img
                    src="/skyfee-product.jpg"
                    alt="Skyfee Sanitary Pads"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-48 sm:h-56 object-contain rounded-2xl drop-shadow-xl"
                  />
                </div>

                <div className="space-y-2 text-xs text-sky-100/90 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8] shrink-0" />
                    <span>Soft cotton feel that is gentle on skin</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8] shrink-0" />
                    <span>Special green strip that helps stop bacteria</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8] shrink-0" />
                    <span>Strong day &amp; night leak protection</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. OUR MISSION & VISION                                  */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">

          {/* Mission Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-10 shadow-lg hover:shadow-xl transition-all space-y-4 relative overflow-hidden group">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-[#0c4a6e] border border-sky-200 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Target className="w-7 h-7" />
            </div>
            <div>
              <span className="inline-block text-xs font-bold text-[#0c4a6e] uppercase tracking-wider mb-2">Why We Exist</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Our Mission</h2>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              To bring safe, comfortable, and skin-friendly period care to every home in India—while encouraging open talk, removing shame, and making sure every woman gets respectful care.
            </p>
          </div>

          {/* Vision Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-10 shadow-lg hover:shadow-xl transition-all space-y-4 relative overflow-hidden group">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-[#d97706] border border-amber-200 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Compass className="w-7 h-7" />
            </div>
            <div>
              <span className="inline-block text-xs font-bold text-[#d97706] uppercase tracking-wider mb-2">Our Dream</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Our Vision</h2>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              To build an honest, people-first community where families and everyday people can turn a simple monthly need into steady extra income.
            </p>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. WHAT WE OFFER                                         */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block text-xs font-bold text-[#0c4a6e] uppercase tracking-wider bg-sky-50 px-4 py-1.5 rounded-full border border-sky-200 mb-3 sm:mb-4">
            Products &amp; How You Earn
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            What We Offer
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Good products you use every month, plus an easy way to earn with zero risk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">

          {/* Product Offering */}
          <div className="p-5 sm:p-10 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-sky-400 transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                Soft &amp; Safe Sanitary Pads
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Our main product, <strong>Skyfee™ Anion Sanitary Pads</strong>, is made with soft, breathable cotton, a special green strip that fights bacteria, and a layer that locks in wetness fast. Made for sensitive days, they keep you dry, fresh, and rash-free.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#0c4a6e]">Needed Every Month</span>
              <button
                onClick={() => setCurrentPage('shop')}
                className="text-xs font-bold text-slate-800 hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View Products</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Business Opportunity Offering */}
          <div className="p-5 sm:p-10 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-sky-400 transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#1e1b4b] text-amber-300 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                Easy Way to Earn
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Anyone can join for <strong>₹0</strong> with no joining fee. You just buy a useful starter pack ({starterProduct?.packCount || 6} packs / {starterProduct?.padCount || 120} pads) to begin, and earn bonuses when you invite friends who do the same.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-700">₹0 Joining • Zero Risk</span>
              <button
                onClick={() => setCurrentPage('plan')}
                className="text-xs font-bold text-slate-800 hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>See How It Works</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. OUR GROWTH APPROACH                                    */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block text-xs font-bold text-[#0c4a6e] uppercase tracking-wider bg-sky-50 px-4 py-1.5 rounded-full border border-sky-200 mb-3 sm:mb-4">
            Simple Steps
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            How Your Team Grows
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Just start with 5 people, and watch your team grow step by step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">

          <div className="bg-white p-7 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-3 group hover:border-[#0c4a6e] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-900">Start With Just 5 People</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              You only need to invite 5 people who like the product. You don&apos;t have to be a salesperson—you just share with a small group of 5 and help each other.
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-3 group hover:border-[#0c4a6e] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
              <Repeat className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-900">Grow Step by Step</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              When each of your 5 friends invites 5 more people, your team grows naturally. Everyone wins by using the products and helping each other.
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-3 group hover:border-[#0c4a6e] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0c4a6e] flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-900">8 Simple Levels</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              There are 8 clear levels, from Star all the way to King. You move up to the next level whenever 5 people you invited reach the level below it.
            </p>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 5B. COMPANY & COMPLIANCE DETAILS                          */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0c4a6e] border border-sky-200 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">Company &amp; Support Details</h2>
                <p className="text-xs text-slate-500">Official registered entity and verified helpline contacts</p>
              </div>
            </div>
            {companyInfo.gstNumber?.trim() && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold w-fit">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                GSTIN: {companyInfo.gstNumber.trim()}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Organization</span>
              <p className="text-sm font-black text-slate-900">{companyInfo.name}</p>
              {companyInfo.productBrand && (
                <p className="text-[11px] text-[#0c4a6e] font-semibold">{companyInfo.productBrand}</p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#0c4a6e]" /> Support Helpline
              </span>
              <div className="space-y-0.5">
                {companyInfo.supportPhone?.trim() && (
                  <a
                    href={`tel:${companyInfo.supportPhone.replace(/\s+/g, '')}`}
                    className="block text-sm font-bold font-mono text-slate-900 hover:text-[#0c4a6e] transition-colors"
                  >
                    {companyInfo.supportPhone}
                  </a>
                )}
                {companyInfo.supportPhone2?.trim() && (
                  <a
                    href={`tel:${companyInfo.supportPhone2.replace(/\s+/g, '')}`}
                    className="block text-sm font-bold font-mono text-slate-900 hover:text-[#0c4a6e] transition-colors"
                  >
                    {companyInfo.supportPhone2}
                  </a>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3 text-[#0c4a6e]" /> Support Email
              </span>
              <a
                href={`mailto:${companyInfo.supportEmail}`}
                className="block text-sm font-bold text-slate-900 hover:text-[#0c4a6e] transition-colors break-all"
              >
                {companyInfo.supportEmail}
              </a>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#0c4a6e]" /> Corporate Office
              </span>
              <p className="text-xs font-semibold text-slate-800 leading-relaxed">{companyInfo.address}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. CALL TO ACTION                                         */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="rounded-3xl bg-gradient-to-r from-[#082f49] via-[#0c4a6e] to-[#0284c7] p-6 sm:p-14 xl:p-16 text-white text-center relative overflow-hidden shadow-2xl border border-[#0c4a6e]/40">
          <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#0c4a6e]/30 text-[#38bdf8] text-[10px] sm:text-xs font-bold uppercase tracking-wider border border-[#38bdf8]/40 mb-1 sm:mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Get Started in 2 Minutes</span>
            </div>

            <h2 className="text-xl sm:text-4xl font-black text-white leading-tight">
              Try Our Products or Start Earning
            </h2>

            <p className="text-sky-100 text-xs sm:text-base leading-relaxed max-w-xl mx-auto">
              Whether you just want soft, reliable Skyfee™ pads for yourself or want to earn extra income from home, {companyInfo.name} welcomes you.
            </p>

            <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
              <button
                onClick={() => setCurrentPage('shop')}
                className="w-full sm:w-auto px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] text-white font-black text-xs uppercase tracking-wider shadow-xl transition-all cursor-pointer"
              >
                See Products
              </button>
              <button
                onClick={() => setCurrentPage('plan')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-sky-100 hover:text-white font-bold text-xs uppercase tracking-wider border border-white/10 transition-colors cursor-pointer"
              >
                See Earning Plan
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;
