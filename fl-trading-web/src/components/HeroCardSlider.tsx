'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Award,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  Plane,
  Car,
  Sparkles,
  ShieldCheck,
  Palmtree,
  ImageOff
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PRODUCTS } from '@/data/planData';
import { rewardsService } from '@/services/rewards';

interface HeroSlide {
  id: string;
  badge: string;
  badgeIcon: React.ElementType;
  badgeColor: string;
  image: string;
  imageAlt: string;
  imageFit: 'contain' | 'cover';
  specs: string[];
  priceHighlight: string;
  priceSub: string;
  ctaText: string;
  ctaAction: 'order' | 'tours' | 'rewards' | 'plan';
}

export const HeroCardSlider: React.FC = () => {
  const { setCurrentPage, addToCart, isLoggedIn, starterProduct } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dynamicSlides, setDynamicSlides] = useState<HeroSlide[]>([]);
  const [isCatalogLoaded, setIsCatalogLoaded] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    const fetchCatalogSlides = async () => {
      try {
        const res = await rewardsService.getPublicCatalog();
        if (!active || !res?.success) return;

        const tourSlides: HeroSlide[] = (res.data?.tours || [])
          .map((t: any) => ({
            id: `tour-${t.id}`,
            badge: t.tier || t.category ? `${t.tier || t.category} Tour Program` : 'Leadership Travel Program',
            badgeIcon: Palmtree,
            badgeColor: 'text-emerald-400',
            image: t.image && !t.image.includes('skyfee-product') ? t.image.trim() : '',
            imageAlt: t.destination || 'Leadership Tour',
            imageFit: 'cover',
            specs: [
              t.destination ? `Destination: ${t.destination}` : 'Curated Travel Experience',
              t.duration || 'All-Inclusive Retreat',
              t.requiredRank || t.rank ? `Rank: ${t.requiredRank || t.rank}` : 'Performance-Based Qualification',
              t.highlights?.[0] || 'Executive Leadership Meet',
            ],
            priceHighlight: t.destination || 'Travel Incentives',
            priceSub: t.duration || 'Performance-Based Travel Program',
            ctaText: 'Explore Tours',
            ctaAction: 'tours',
          }));

        const rubyAndAboveRegex = /ruby|platinum|diamond|crown|king|level\s*[4-8]/i;
        const allRewards = (res.data?.fastTrackRewards || []).filter((r) =>
          rubyAndAboveRegex.test(`${r.requiredRank || ''} ${r.reward || ''} ${r.category || ''}`)
        );
        const rewardSlides: HeroSlide[] = allRewards.map((r, idx) => ({
            id: `reward-${r.id}`,
            badge: r.category || 'Merit Recognition Program',
            badgeIcon: idx === 1 ? Car : Gift,
            badgeColor: idx === 1 ? 'text-cyan-400' : 'text-yellow-400',
            image: r.image && !r.image.includes('skyfee-product') ? r.image.trim() : '',
            imageAlt: r.reward || 'Milestone Reward',
            imageFit: 'contain',
            specs: [
              r.month ? `Target: ${r.month}` : 'Fast-Track Milestone',
              r.milestone || 'Team Performance Target',
              r.requiredRank ? `Rank: ${r.requiredRank}` : 'Leadership Recognition',
              r.secondaryBonus || 'Milestone Incentive',
            ],
            priceHighlight: r.reward || 'Milestone Recognition',
            priceSub: 'Performance Incentive Program',
            ctaText: 'View Rewards',
            ctaAction: 'rewards',
          }));

        const starterKitSpecs =
          starterProduct?.features && starterProduct.features.length > 0
            ? starterProduct.features.slice(0, 4)
            : [
                'Cotton-Soft Breathable Top',
                'Anti-Bacterial Anion Strip',
                'Multi-Layer Absorbent Core',
                'Rash-Free Daily Freshness',
              ];

        const starterKitSlide: HeroSlide = {
          id: 'starter-kit',
          badge: starterProduct?.badge || starterProduct?.category || 'Skyfee™ Hygiene Care Kit',
          badgeIcon: Award,
          badgeColor: 'text-amber-400',
          image: starterProduct?.image || '/skyfee-product.jpg',
          imageAlt: starterProduct?.name || 'Skyfee Anion Sanitary Pad',
          imageFit: 'contain',
          specs: starterKitSpecs,
          priceHighlight: starterProduct?.name || 'Hygiene Starter Kit',
          priceSub: starterProduct?.tagline || 'Essential Daily Wellness Pack',
          ctaText: 'Buy Now',
          ctaAction: 'order',
        };

        const combinedSlides = [...tourSlides, ...rewardSlides];
        for (let i = combinedSlides.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [combinedSlides[i], combinedSlides[j]] = [combinedSlides[j], combinedSlides[i]];
        }
        setDynamicSlides([starterKitSlide, ...combinedSlides]);
      } catch {
        // Keep fallback slides on error
      } finally {
        if (active) setIsCatalogLoaded(true);
      }
    };
    fetchCatalogSlides();
    return () => {
      active = false;
    };
  }, [starterProduct]);

  const fallbackSlides: HeroSlide[] = [
    {
      id: 'starter-kit',
      badge: starterProduct?.badge || starterProduct?.category || 'Skyfee™ Hygiene Care Kit',
      badgeIcon: Award,
      badgeColor: 'text-amber-400',
      image: starterProduct?.image || '/skyfee-product.jpg',
      imageAlt: starterProduct?.name || 'Skyfee Anion Sanitary Pad',
      imageFit: 'contain',
      specs:
        starterProduct?.features && starterProduct.features.length > 0
          ? starterProduct.features.slice(0, 4)
          : [
              'Cotton-Soft Breathable Top',
              'Anti-Bacterial Anion Strip',
              'Multi-Layer Absorbent Core',
              'Rash-Free Daily Freshness',
            ],
      priceHighlight: starterProduct?.name || 'Hygiene Starter Kit',
      priceSub: starterProduct?.tagline || 'Essential Daily Wellness Pack',
      ctaText: 'Buy Now',
      ctaAction: 'order'
    },
    {
      id: 'lifetime-tours',
      badge: 'Leadership Travel Program',
      badgeIcon: Palmtree,
      badgeColor: 'text-emerald-400',
      image: '',
      imageAlt: 'Travel & Retreat Opportunities',
      imageFit: 'cover',
      specs: [
        'National Hill & Nature Retreats',
        'Coastal & Beachside Getaways',
        'International Destination Tours',
        'Executive Leadership Meets'
      ],
      priceHighlight: 'Travel Incentives',
      priceSub: 'Performance-Based Travel Program',
      ctaText: 'Explore Tours',
      ctaAction: 'tours'
    },
    {
      id: 'dinner-set-reward',
      badge: 'Merit Recognition Program',
      badgeIcon: Gift,
      badgeColor: 'text-yellow-400',
      image: '/dinner-set.jpg',
      imageAlt: 'Lifestyle & Recognition Incentives',
      imageFit: 'cover',
      specs: [
        'Premium Home & Dining Sets',
        'Executive Citations & Badges',
        'Merit-Based Milestone Honors',
        'Leadership Recognition Awards'
      ],
      priceHighlight: 'Milestone Recognition',
      priceSub: 'Home & Lifestyle Incentive Program',
      ctaText: 'View Rewards',
      ctaAction: 'rewards'
    },
    {
      id: 'vehicle-rewards',
      badge: 'Mobility Incentive Program',
      badgeIcon: Car,
      badgeColor: 'text-cyan-400',
      image: '',
      imageAlt: 'Mobility & Vehicle Programs',
      imageFit: 'cover',
      specs: [
        'Two-Wheeler Mobility Perks',
        'Four-Wheeler Milestone Tiers',
        'High-Performance Achiever Club',
        'Advanced Leadership Bonanzas'
      ],
      priceHighlight: 'Mobility Incentives',
      priceSub: 'Tiered Leadership Vehicle Program',
      ctaText: 'View Rewards',
      ctaAction: 'rewards'
    },
    {
      id: 'grand-europe-tour',
      badge: 'Elite Leadership Conclaves',
      badgeIcon: Sparkles,
      badgeColor: 'text-purple-300',
      image: '',
      imageAlt: 'Elite Leadership Conclaves',
      imageFit: 'cover',
      specs: [
        'Global Destination Retreats',
        'Curated Travel Experiences',
        'High-Performance Executive Forums',
        'Lifetime Prestige Honors'
      ],
      priceHighlight: 'Global Conclaves',
      priceSub: 'Executive International Programs',
      ctaText: 'Explore Plan',
      ctaAction: 'plan'
    }
  ];

  const slides: HeroSlide[] =
    dynamicSlides.length > 0 ? dynamicSlides : fallbackSlides;

  // Auto-play timer
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, 5500);

    return () => clearInterval(timer);
  }, [isPaused, currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (idx: number) => {
    if (idx === currentIndex) return;
    setCurrentIndex(idx);
  };

  const currentSlide = slides[currentIndex];
  const BadgeIcon = currentSlide.badgeIcon;

  const handleCtaClick = () => {
    switch (currentSlide.ctaAction) {
      case 'order':
        if (!isLoggedIn) {
          setCurrentPage('register');
        } else {
          addToCart(starterProduct, 1);
          setCurrentPage('checkout');
        }
        break;
      case 'tours':
        setCurrentPage('rewards');
        break;
      case 'rewards':
        setCurrentPage('rewards');
        break;
      case 'plan':
        setCurrentPage('plan');
        break;
      default:
        setCurrentPage('register');
    }
  };

  if (!isCatalogLoaded) {
    return (
      <div className="w-full max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-[540px] bg-gradient-to-b from-[#032f29]/90 via-[#022420]/95 to-[#011816]/98 backdrop-blur-2xl border border-teal-500/30 rounded-3xl p-5 sm:p-7 xl:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.5)] relative overflow-hidden animate-pulse">
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <div className="h-4 w-44 bg-white/10 rounded" />
          <div className="flex items-center gap-1.5">
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white/10" />
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white/10" />
          </div>
        </div>
        <div className="mt-4 sm:mt-5 h-44 sm:h-52 lg:h-56 w-full rounded-2xl bg-white/10" />
        <div className="mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="h-4 bg-white/10 rounded w-5/6" />
          <div className="h-4 bg-white/10 rounded w-4/6" />
          <div className="h-4 bg-white/10 rounded w-3/4" />
          <div className="h-4 bg-white/10 rounded w-5/6" />
        </div>
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-6 bg-white/10 rounded w-3/4" />
            <div className="h-3.5 bg-white/10 rounded w-1/2" />
          </div>
          <div className="h-10 w-28 bg-teal-500/20 rounded-full shrink-0" />
        </div>
      </div>
    );
  }

  if (!isCatalogLoaded) {
    return (
      <div className="w-full max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-[540px] bg-gradient-to-b from-[#032f29]/90 via-[#022420]/95 to-[#011816]/98 backdrop-blur-2xl border border-teal-500/30 rounded-3xl p-5 sm:p-7 xl:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.5)] relative overflow-hidden animate-pulse">
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <div className="h-4 w-44 bg-white/10 rounded" />
          <div className="flex items-center gap-1.5">
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white/10" />
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white/10" />
          </div>
        </div>
        <div className="mt-4 sm:mt-5 h-44 sm:h-52 lg:h-56 w-full rounded-2xl bg-white/10" />
        <div className="mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="h-4 bg-white/10 rounded w-5/6" />
          <div className="h-4 bg-white/10 rounded w-4/6" />
          <div className="h-4 bg-white/10 rounded w-3/4" />
          <div className="h-4 bg-white/10 rounded w-5/6" />
        </div>
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-6 bg-white/10 rounded w-3/4" />
            <div className="h-3.5 bg-white/10 rounded w-1/2" />
          </div>
          <div className="h-10 w-28 bg-teal-500/20 rounded-full shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-[540px] bg-gradient-to-b from-[#032f29]/90 via-[#022420]/95 to-[#011816]/98 backdrop-blur-2xl border border-teal-500/30 rounded-3xl p-5 sm:p-7 xl:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.5)] relative overflow-hidden group select-none transition-all duration-300"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Ambient Glow */}
      <div className="w-64 h-64 bg-[#14b8a6]/20 rounded-full blur-3xl absolute -top-10 -right-10 pointer-events-none" />
      <div className="w-48 h-48 bg-[#2dd4bf]/10 rounded-full blur-2xl absolute -bottom-10 -left-10 pointer-events-none" />

      {/* Card Top Header: Badge + Slide Navigation Arrows & Dots */}
      <div className="flex items-center justify-between pb-3.5 border-b border-white/10 relative z-10 gap-2">
        <span className={`text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 truncate ${currentSlide.badgeColor}`}>
          <BadgeIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="truncate">{currentSlide.badge}</span>
        </span>

        {/* Carousel Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Indicator Pills */}
          <div className="hidden sm:flex items-center gap-1 mr-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => goToSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${currentIndex === idx
                  ? 'w-5 bg-gradient-to-r from-[#14b8a6] to-[#2dd4bf]'
                  : 'w-1.5 bg-white/20 hover:bg-white/40'
                  }`}
              />
            ))}
          </div>

          {/* Prev Button */}
          <button
            onClick={handlePrev}
            aria-label="Previous slide"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-teal-500/30 border border-white/10 hover:border-teal-400/40 text-teal-200 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Next Button */}
          <button
            onClick={handleNext}
            aria-label="Next slide"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-teal-500/30 border border-white/10 hover:border-teal-400/40 text-teal-200 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Content Area with Smooth GPU Zoom & Crossfade */}
      <div className="grid grid-cols-1 grid-rows-1 relative z-10">
        {slides.map((slide, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`col-start-1 row-start-1 transition-[transform,opacity] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] will-change-transform ${
                isActive
                  ? 'opacity-100 scale-100 pointer-events-auto z-10'
                  : 'opacity-0 scale-[0.97] pointer-events-none z-0'
              }`}
            >
              {/* Product / Reward / Tour Image Stage */}
              <div
                onClick={handleCtaClick}
                className="py-4 sm:py-5 lg:py-3 2xl:py-5 flex items-center justify-center cursor-pointer relative z-10 overflow-hidden rounded-2xl"
              >
                <div className="w-full h-52 sm:h-60 lg:h-52 xl:h-60 2xl:h-80 relative flex items-center justify-center rounded-2xl overflow-hidden bg-white">
                  {slide.image && !failedImages[slide.id] ? (
                    <>
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        onError={() => setFailedImages((prev) => ({ ...prev, [slide.id]: true }))}
                        className="w-full h-full object-cover object-center transform-gpu will-change-transform group-hover:scale-[1.04] transition-transform duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] drop-shadow-[0_20px_35px_rgba(0,0,0,0.6)]"
                      />
                      {/* Subtle Gradient Overlay for non-contain images */}
                      {slide.imageFit === 'cover' && (
                        <div className="absolute inset-0 bg-gradient-to-t from-[#021f1b]/80 via-transparent to-transparent pointer-events-none" />
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-white flex flex-col items-center justify-center text-slate-300">
                      <ImageOff className="w-12 h-12" />
                    </div>
                  )}
                </div>
              </div>

              {/* Specs / Highlights Checklist (fully visible, no text truncation) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 sm:gap-y-2 text-xs sm:text-[13px] text-teal-100 py-3 sm:py-3.5 border-t border-white/10 relative z-10 min-h-[76px]">
                {slide.specs.map((spec, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#2dd4bf] shrink-0 mt-0.5" />
                    <span className="leading-snug text-slate-100">{spec}</span>
                  </div>
                ))}
              </div>

              {/* Price & Action Bottom Row (stacked cleanly on mobile, side-by-side on sm+) */}
              <div className="pt-3.5 border-t border-white/10 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between relative z-10 gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-lg sm:text-xl lg:text-lg xl:text-2xl font-black text-white block leading-tight line-clamp-2">
                    {slide.priceHighlight}
                  </span>
                  <span className="text-xs text-teal-300 font-bold block mt-0.5 leading-snug">
                    {slide.priceSub}
                  </span>
                </div>

                <button
                  onClick={handleCtaClick}
                  className="w-full sm:w-auto justify-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0d9488] hover:from-[#2dd4bf] hover:to-[#14b8a6] text-white hover:text-[#022421] text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <span>{slide.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Dot Navigation (shown only on extra small screens) */}
      <div className="flex sm:hidden items-center justify-center gap-1.5 pt-4">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => goToSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${currentIndex === idx
              ? 'w-6 bg-[#2dd4bf]'
              : 'w-2 bg-white/20'
              }`}
          />
        ))}
      </div>
    </div>
  );
};
