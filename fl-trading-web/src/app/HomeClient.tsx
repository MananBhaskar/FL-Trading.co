'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Award,
  HelpCircle,
  ChevronDown,
  Check,
  Package,
  Feather,
  Heart,
  Droplets,
  Wind,
  Activity,
  Leaf
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { HeroCardSlider } from '@/components/HeroCardSlider';
import { PRODUCTS, RANKS_DATA } from '@/data/planData';

const MatrixCalculator = dynamic(
  () => import('@/components/MatrixCalculator').then((mod) => mod.MatrixCalculator),
  {
    loading: () => (
      <div className="w-full h-64 rounded-3xl bg-slate-100 border border-slate-200 animate-pulse flex items-center justify-center text-xs font-bold text-slate-400">
        Loading Matrix Calculator...
      </div>
    ),
  }
);

const HomePage = () => {
  const { setCurrentPage, addToCart, isLoggedIn, starterProduct, companyInfo } = useApp();
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const kitPacks = starterProduct?.packCount || 6;
  const kitPads = starterProduct?.padCount || 120;

  // Product-first FAQs with concise Bold Plan details where needed
  const homeFaqData = [
    {
      q: "What makes Skyfee™ Anion Sanitary Pads different from ordinary pads?",
      a: "Skyfee™ Anion Sanitary Pads have a soft cotton top layer, a green anion strip that fights bacteria and bad odour naturally, and a super-absorbent gel core with wide side wings (290mm XL). Every pad is IS 5405:2019 certified to keep you rash-free, leak-free, and comfortable day and night."
    },
    {
      q: "Are Skyfee™ pads safe for sensitive skin and all-day wear?",
      a: "Yes! Skyfee™ pads are made with 100% safe, skin-friendly, and breathable materials that help prevent rubbing and irritation—keeping you fresh, dry, and comfortable at college, work, or while sleeping."
    },
    {
      q: "What pack sizes and prices are available?",
      a: `You can buy a Single Pack (20 XL pads with wings for ₹250) for personal use, or the Value Starter Kit (${kitPacks} packs × 20 = ${kitPads} pads in total for ₹1,500).`
    },
    {
      q: "How does the optional Bold Plan (5×5) work?",
      a: `Joining is 100% free (₹0 fee). When you activate your account with a ${kitPacks}-pack Starter Kit, you can join the optional 8-level 5×5 plan. You earn fixed level bonuses across 8 leadership levels, plus ₹8 for every pack your team buys again each month.`
    },
    {
      q: "When are earnings calculated and paid out?",
      a: "For active members, weekly earnings are counted up every Sunday at midnight (12:00 AM). You can request a withdrawal anytime directly through UPI, IMPS, or NEFT, which is sent after admin approval."
    }
  ];

  return (
    <div className="w-full pb-16 sm:pb-24 space-y-12 sm:space-y-24 overflow-hidden">

      {/* ========================================================= */}
      {/* 2. HERO + STARTER KIT SECTION                             */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden min-h-[calc(100vh-4rem)] flex items-center bg-gradient-to-b from-[#082f49] via-[#0c4a6e] to-[#075985] text-white pt-8 sm:pt-10 lg:pt-8 xl:pt-12 2xl:pt-24 pb-12 sm:pb-24 lg:pb-20 xl:pb-24 2xl:pb-36 border-b border-[#38bdf8]/30 shadow-2xl">
        {/* Ambient Lighting Glows */}
        <div className="absolute top-0 left-1/4 w-[500px] lg:w-[750px] 2xl:w-[950px] h-[500px] lg:h-[750px] 2xl:h-[950px] bg-[#0c4a6e]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[400px] lg:w-[650px] 2xl:w-[850px] h-[400px] lg:h-[650px] 2xl:h-[850px] bg-[#38bdf8]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 2xl:gap-20 items-start">

            {/* Left Column: Proposition, Headline & CTAs */}
            <div className="lg:col-span-7 xl:col-span-7 2xl:col-span-7 text-center lg:text-left space-y-4 sm:space-y-6 xl:space-y-7 pt-1 lg:pt-2">

              {/* Top Badge */}
              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-full px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#38bdf8] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-sm mb-1 sm:mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                <span>Skyfee™ Anion Sanitary Pad • Soft. Safe. Secure.</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-[26px] sm:text-5xl lg:text-[44px] xl:text-[54px] 2xl:text-[62px] font-black tracking-tight leading-[1.15] sm:leading-[1.12] text-white">
                Pure Everyday Protection with{' '}
                <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#bae6fd] bg-clip-text text-transparent">
                  Skyfee™ Anion Sanitary Pads
                </span>
              </h1>

              {/* Description */}
              <p className="text-xs sm:text-base lg:text-lg 2xl:text-xl text-sky-100/90 max-w-2xl 2xl:max-w-3xl font-normal leading-relaxed mx-auto lg:mx-0">
                {companyInfo.name} brings you Skyfee™ Anion Sanitary Pads—crafted with an ultra-soft <strong>Cotton-Soft Top Layer</strong>, breathable rash-free comfort, and an advanced <strong>Anion Strip</strong> that locks away odour and protects against infections. Designed with XL 290mm wings and a high-absorption gel core for 24/7 leak-proof confidence at college, work, and home.
              </p>

              {/* Key Highlights Pill Row */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-3.5 2xl:gap-4 pt-1">
                <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-sky-500/10 border border-sky-400/20 backdrop-blur-sm shadow-sm">
                  <Feather className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                  <span className="text-[11px] sm:text-sm text-sky-100 font-medium">
                    <strong className="text-white font-bold">Cotton-Soft</strong> Top Layer
                  </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-sky-500/10 border border-sky-400/20 backdrop-blur-sm shadow-sm">
                  <Droplets className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
                  <span className="text-[11px] sm:text-sm text-sky-100 font-medium">
                    <strong className="text-white font-bold">24/7 Leak-Proof</strong> XL (290mm)
                  </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-sky-500/10 border border-sky-400/20 backdrop-blur-sm shadow-sm">
                  <Package className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                  <span className="text-[11px] sm:text-sm text-sky-100 font-medium">
                    <strong className="text-white font-bold">20 Pads / Pack</strong> • {kitPads}-Pad Kit
                  </span>
                </div>
              </div>

              {/* CTAs */}
              <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4 justify-center lg:justify-start">
                <button
                  onClick={() => setCurrentPage(isLoggedIn ? 'dashboard' : 'register')}
                  className="w-full sm:w-auto whitespace-nowrap px-6 sm:px-7 lg:px-5 xl:px-9 py-3.5 xl:py-4.5 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white font-black text-xs sm:text-sm uppercase tracking-wider hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] hover:text-white shadow-xl shadow-sky-950/60 transition-all cursor-pointer flex items-center justify-center gap-2 border border-[#38bdf8]/40 transform hover:-translate-y-0.5"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{isLoggedIn ? 'Go to Associate Dashboard' : 'Register for ₹0 (Free)'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  onClick={() => setCurrentPage('plan')}
                  className="w-full sm:w-auto whitespace-nowrap px-6 sm:px-7 lg:px-5 xl:px-8 py-3.5 xl:py-4.5 rounded-full bg-[#041828] hover:bg-[#082f49] text-sky-100 hover:text-white font-bold text-xs sm:text-sm uppercase tracking-wider border border-[#38bdf8]/40 hover:border-[#38bdf8] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg"
                >
                  <TrendingUp className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>Explore Bold Plan</span>
                </button>
              </div>

            </div>

            {/* Right Column: Hero Card Carousel Slider (Product, Tours, Rewards) */}
            <div className="lg:col-span-5 xl:col-span-5 2xl:col-span-5 flex justify-center lg:justify-end">
              <HeroCardSlider />
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. KEY PRODUCT HIGHLIGHTS                                 */}
      {/* ========================================================= */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 mt-2 sm:mt-3 lg:mt-4 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5 xl:gap-6">

          {/* Card 1: Cotton-Soft Surface */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-sky-300 shadow-[0_10px_30px_rgba(2,36,33,0.06)] hover:shadow-[0_16px_40px_rgba(16,185,129,0.12)] hover:-translate-y-1 transition-all duration-300 p-3.5 sm:p-5.5 xl:p-6 2xl:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-400 to-sky-500 opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="w-9 h-9 sm:w-12 sm:h-12 xl:w-13 xl:h-13 rounded-xl sm:rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100/90 shadow-sm group-hover:scale-105 transition-transform">
              <Feather className="w-4 h-4 sm:w-5.5 sm:h-5.5 xl:w-6 xl:h-6" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block leading-none mb-1">Surface &amp; Touch</span>
              <div className="text-sm sm:text-xl lg:text-[17px] xl:text-2xl 2xl:text-[26px] font-black text-[#0c4a6e] leading-tight tracking-tight sm:whitespace-nowrap">Cotton-Soft</div>
              <span className="text-[11px] sm:text-xs xl:text-sm text-sky-600 font-bold mt-0.5 block sm:whitespace-nowrap">Rash-Free Comfort</span>
            </div>
          </div>

          {/* Card 2: Anion Strip */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-sky-300 shadow-[0_10px_30px_rgba(2,36,33,0.06)] hover:shadow-[0_16px_40px_rgba(13,148,136,0.12)] hover:-translate-y-1 transition-all duration-300 p-3.5 sm:p-5.5 xl:p-6 2xl:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-400 to-cyan-500 opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="w-9 h-9 sm:w-12 sm:h-12 xl:w-13 xl:h-13 rounded-xl sm:rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100/90 shadow-sm group-hover:scale-105 transition-transform">
              <Wind className="w-4 h-4 sm:w-5.5 sm:h-5.5 xl:w-6 xl:h-6" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block leading-none mb-1">Core Technology</span>
              <div className="text-sm sm:text-xl lg:text-[17px] xl:text-2xl 2xl:text-[26px] font-black text-slate-900 leading-tight tracking-tight sm:whitespace-nowrap">Anion Strip</div>
              <span className="text-[11px] sm:text-xs xl:text-sm text-slate-500 font-medium mt-0.5 block sm:whitespace-nowrap">Odour &amp; Infection Care</span>
            </div>
          </div>

          {/* Card 3: Leak-Proof Fit */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-sky-300 shadow-[0_10px_30px_rgba(2,36,33,0.06)] hover:shadow-[0_16px_40px_rgba(14,165,233,0.12)] hover:-translate-y-1 transition-all duration-300 p-3.5 sm:p-5.5 xl:p-6 2xl:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-400 to-blue-500 opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="w-9 h-9 sm:w-12 sm:h-12 xl:w-13 xl:h-13 rounded-xl sm:rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100/90 shadow-sm group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-4 h-4 sm:w-5.5 sm:h-5.5 xl:w-6 xl:h-6" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block leading-none mb-1">All-Day Fit</span>
              <div className="text-sm sm:text-xl lg:text-[17px] xl:text-2xl 2xl:text-[26px] font-black text-slate-900 leading-tight tracking-tight sm:whitespace-nowrap">24/7 Leak-Proof</div>
              <span className="text-[11px] sm:text-xs xl:text-sm text-sky-700 font-bold mt-0.5 block sm:whitespace-nowrap">XL (290mm) with Wings</span>
            </div>
          </div>

          {/* Card 4: Certified Quality */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-amber-300 shadow-[0_10px_30px_rgba(2,36,33,0.06)] hover:shadow-[0_16px_40px_rgba(245,158,11,0.12)] hover:-translate-y-1 transition-all duration-300 p-3.5 sm:p-5.5 xl:p-6 2xl:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500 opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="w-9 h-9 sm:w-12 sm:h-12 xl:w-13 xl:h-13 rounded-xl sm:rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100/90 shadow-sm group-hover:scale-105 transition-transform">
              <Award className="w-4 h-4 sm:w-5.5 sm:h-5.5 xl:w-6 xl:h-6" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block leading-none mb-1">Safety &amp; Quality</span>
              <div className="text-sm sm:text-xl lg:text-[17px] xl:text-2xl 2xl:text-[26px] font-black text-amber-600 leading-tight tracking-tight sm:whitespace-nowrap">IS 5405:2019</div>
              <span className="text-[11px] sm:text-xs xl:text-sm text-amber-700 font-bold mt-0.5 block sm:whitespace-nowrap">100% Safe &amp; Hygienic</span>
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. SKYFEE ANION SANITARY PAD SPECIFICATIONS & BENEFITS    */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="bg-gradient-to-r from-sky-50 via-sky-50 to-sky-50 rounded-3xl p-5 sm:p-12 xl:p-16 border border-sky-200 space-y-6 sm:space-y-10">

          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="inline-block text-[10px] sm:text-xs font-bold text-[#0c4a6e] uppercase tracking-wider mb-1">
              Skyfee™ Anion Sanitary Pad • Soft. Safe. Secure.
            </span>
            <h2 className="text-xl sm:text-3xl xl:text-4xl font-black text-slate-900">
              Why Women Trust Skyfee™ Every Day
            </h2>
            <p className="text-slate-600 text-xs sm:text-base leading-relaxed">
              <strong>All-Day Comfort, Every Day Confidence!</strong> Made with a soft cotton top layer and green anion strip for safe, rash-free, and odour-free protection.
            </p>
          </div>

          {/* Pad Technical Specifications (4 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">

            <div className="bg-white p-5 sm:p-7 xl:p-8 rounded-2xl border border-sky-100 shadow-md space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center">
                <Feather className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Cotton-Soft Top Layer</h3>
              <p className="text-xs font-semibold text-[#0c4a6e]">Extra Softness &amp; Breathable Touch</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ultra-soft cotton top sheet delivers maximum comfort and airflow throughout your day without heaviness.
              </p>
            </div>

            <div className="bg-white p-5 sm:p-7 xl:p-8 rounded-2xl border border-sky-100 shadow-md space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Rash-Free Comfort</h3>
              <p className="text-xs font-semibold text-[#0c4a6e]">Gentle on Skin • Zero Irritation</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Skin-friendly surface designed to prevent chafing and rashes, keeping delicate skin calm and comfortable.
              </p>
            </div>

            <div className="bg-white p-5 sm:p-7 xl:p-8 rounded-2xl border border-sky-100 shadow-md space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center">
                <Droplets className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">All-Day Leak-Proof</h3>
              <p className="text-xs font-semibold text-[#0c4a6e]">24/7 Protection • XL (290mm) + Wings</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                High-absorption gel core with secure side wings locks moisture fast for leak-proof confidence day and night.
              </p>
            </div>

            <div className="bg-white p-5 sm:p-7 xl:p-8 rounded-2xl border border-sky-100 shadow-md space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center">
                <Wind className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Advanced Anion Strip</h3>
              <p className="text-xs font-semibold text-[#0c4a6e]">No Worries of Smell • Odour Lock</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built-in Anion Strip neutralizes odour naturally and helps keep you fresh, healthy, and protected for hours.
              </p>
            </div>

          </div>

          {/* Key Benefits (Why Choose Skyfee) */}
          <div className="bg-white rounded-2xl border border-sky-200/80 p-4 sm:p-8 shadow-sm space-y-4 sm:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 sm:pb-4">
              <div>
                <span className="text-[10px] sm:text-[11px] font-bold text-[#0c4a6e] uppercase tracking-wider">Why Choose Skyfee™?</span>
                <h3 className="text-base sm:text-xl font-black text-slate-900">Key Health &amp; Hygiene Benefits</h3>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#0c4a6e] text-[#38bdf8] text-[11px] sm:text-xs font-bold self-start sm:self-auto">
                <Sparkles className="w-3.5 h-3.5" />
                Healthy Aap, Happy Aap!
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-sky-50/50 border border-sky-100">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#0c4a6e] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Boosts Hygiene &amp; Confidence</h4>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">Stay fresh, hygienic, and worry-free throughout your schedule.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-sky-50/50 border border-sky-100">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#0c4a6e] flex items-center justify-center shrink-0">
                  <Activity className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Keeps You Active All Day</h4>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">Secure fit with wings lets you move freely at college, work, or travel.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-sky-50/50 border border-sky-100">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#0c4a6e] flex items-center justify-center shrink-0">
                  <Leaf className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Skin Friendly &amp; Safe</h4>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">100% safe cotton-soft materials tailored for sensitive everyday skin.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-sky-50/50 border border-sky-100">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#0c4a6e] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Protects from Infections</h4>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">Anion strip wellness layer supports bacterial and odour protection.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. HOW SKYFEE PROTECTS YOU (4-Layer Protection Design)    */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-12 xl:p-16 space-y-6 sm:space-y-12">

          <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3">
            <span className="inline-block text-[10px] sm:text-xs font-bold text-[#0c4a6e] uppercase tracking-wider bg-sky-50 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full border border-sky-200 mb-2 sm:mb-4">
              4-Layer Hygiene Design
            </span>
            <h2 className="text-xl sm:text-4xl font-black text-slate-900 tracking-tight">
              How Skyfee™ Anion Protection Works
            </h2>
            <p className="text-slate-600 text-xs sm:text-base leading-relaxed">
              Each Skyfee™ XL pad has 4 special layers that keep you dry, rash-free, odour-free, and confident from morning to night.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 relative">

            {/* Layer 1 */}
            <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-[#0c4a6e] transition-all space-y-2.5 sm:space-y-3 relative group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center font-black text-sm sm:text-base shadow-sm">
                01
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Cotton-Soft Top Layer</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Soft, gentle cotton surface absorbs wetness quickly while helping prevent rubbing, irritation, and rashes.
              </p>
              <div className="pt-1 sm:pt-2 text-[11px] font-bold text-[#0c4a6e]">
                Soft Touch, No Irritation
              </div>
            </div>

            {/* Layer 2 */}
            <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-[#0c4a6e] transition-all space-y-2.5 sm:space-y-3 relative group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center font-black text-sm sm:text-base shadow-sm">
                02
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Active Anion Strip</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Built-in green anion strip fights bacteria, naturally removes bad odour, and helps protect against infections.
              </p>
              <div className="pt-1 sm:pt-2 text-[11px] font-bold text-[#0c4a6e]">
                Odour &amp; Bacteria Protection
              </div>
            </div>

            {/* Layer 3 */}
            <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-[#0c4a6e] transition-all space-y-2.5 sm:space-y-3 relative group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center font-black text-sm sm:text-base shadow-sm">
                03
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Super-Absorbent Gel Core</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Extra-absorbent gel core locks in heavy flow right away inside the 290mm XL pad, keeping the top dry and comfortable.
              </p>
              <div className="pt-1 sm:pt-2 text-[11px] font-bold text-[#0c4a6e]">
                All-Day Dry-Lock Absorption
              </div>
            </div>

            {/* Layer 4 */}
            <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-[#0c4a6e] transition-all space-y-2.5 sm:space-y-3 relative group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center font-black text-sm sm:text-base shadow-sm">
                04
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Breathable Leak-Proof Base</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Breathable bottom layer with wide shaped wings stops side leaks and lets fresh air pass through so you stay active all day.
              </p>
              <div className="pt-1 sm:pt-2 text-[11px] font-bold text-[#0c4a6e]">
                Secure Wings • All-Day Fit
              </div>
            </div>

          </div>

          <div className="pt-4 text-center">
            <button
              onClick={() => setCurrentPage('shop')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white font-black text-xs uppercase tracking-wider hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] hover:text-white shadow-lg transition-all cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>View Skyfee™ Packs &amp; Pricing</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. POWER OF 5 + GENERATION PAYOUT (Matrix Simulator)     */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-4">
        <MatrixCalculator />
      </section>

      {/* ========================================================= */}
      {/* 9. FAQ (Interactive Accordion)                            */}
      {/* ========================================================= */}
      <section className="max-w-4xl xl:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">

        <div className="text-center space-y-2 sm:space-y-3">
          <span className="inline-block text-[10px] sm:text-xs font-bold text-[#0c4a6e] uppercase tracking-wider bg-sky-50 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full border border-sky-200 mb-2 sm:mb-4">
            Got Questions?
          </span>
          <h2 className="text-xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-600 text-xs sm:text-base">
            Simple answers about Skyfee™ Anion Sanitary Pads, pack prices, and how our income plan works.
          </p>
        </div>

        <div className="space-y-3 sm:space-y-3.5">
          {homeFaqData.map((faq, i) => {
            const isOpen = openFaqIndex === i;
            return (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : i)}
                  className="w-full p-4 sm:p-6 text-left flex items-center justify-between gap-3 sm:gap-4 font-bold text-slate-900 text-xs sm:text-base hover:text-[#0c4a6e] hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 sm:gap-3">
                    <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#0c4a6e] shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-[#0c4a6e]' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 sm:px-6 sm:pb-6 sm:pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </section>

      {/* ========================================================= */}
      {/* 10. FINAL PRODUCT CALL TO ACTION                          */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="rounded-3xl bg-gradient-to-r from-[#082f49] via-[#0c4a6e] to-[#0284c7] p-6 sm:p-16 xl:p-20 text-white text-center relative overflow-hidden shadow-2xl border border-[#0c4a6e]/40">
          <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 relative z-10">
            <span className="px-3 sm:px-4 py-1 sm:py-1.5 bg-[#0c4a6e]/30 text-[#38bdf8] rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider border border-[#38bdf8]/40 inline-block max-w-full mb-1 sm:mb-3">
              Soft. Safe. Secure. • Everyday Feminine Care
            </span>
            <h2 className="text-2xl sm:text-5xl font-black text-white leading-tight">
              Switch to Fresh, Rash-Free Comfort with Skyfee™
            </h2>
            <p className="text-sky-100 text-xs sm:text-base leading-relaxed max-w-2xl mx-auto">
              Experience cotton-soft protection, active anion odour control, and 24/7 leak-proof confidence designed to keep you healthy, active, and worry-free every day.
            </p>
            <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <button
                onClick={() => setCurrentPage('shop')}
                className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#0284c7] text-white font-black text-xs sm:text-sm uppercase tracking-wider hover:from-[#38bdf8] hover:via-[#38bdf8] hover:to-[#38bdf8] shadow-xl transition-all cursor-pointer"
              >
                Shop Skyfee™ Pads
              </button>
              <button
                onClick={() => {
                  if (!isLoggedIn) {
                    setCurrentPage('register');
                  } else {
                    addToCart(starterProduct, 1);
                    setCurrentPage('checkout');
                  }
                }}
                className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#082f49] text-white hover:bg-[#0284c7] font-bold text-xs sm:text-sm uppercase tracking-wider border border-[#38bdf8]/40 transition-colors cursor-pointer"
              >
                {isLoggedIn ? `Order ₹1,500 ${kitPacks}-Pack Kit` : 'Register to Order Kit'}
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
