import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, Star, Truck, RefreshCw } from 'lucide-react';
import {
  AUTHORIZED_BRANDS,
  CULTURE_EDITORIAL_IMAGE,
  CUSTOMER_REVIEWS,
  HERO_IMAGE,
  HOODIE_IMAGE,
  RETRO_SNEAKER_IMAGE,
  RUNNER_SNEAKER_IMAGE,
  TEE_CAP_IMAGE,
} from '../data/seedCatalog';
import { CurrencyCode, PageView, Product, ProductCategory } from '../types/store';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';
import { formatPrice } from '../utils/currency';

interface HomepageProps {
  products: Product[];
  currency: CurrencyCode;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onNavigate: (
    view: PageView,
    opts?: { category?: ProductCategory | 'All'; collectionTag?: 'all' | 'new' | 'sale' | 'brands' }
  ) => void;
}

const HERO_LOOKS = [
  {
    index: '01',
    title: 'Apex Sculpt High-Top',
    subtitle: 'Obsidian / Blaze Leather',
    productId: 'ua-hi-blaze-01',
    image: HERO_IMAGE,
  },
  {
    index: '02',
    title: '520GSM Concrete Box Hoodie',
    subtitle: 'Washed Charcoal Heavy Fleece',
    productId: 'ua-hd-heavy-03',
    image: HOODIE_IMAGE,
  },
  {
    index: '03',
    title: 'Vektor 900 Mesh Runner',
    subtitle: 'Carbon / Smoke Grey',
    productId: 'ua-run-carbon-02',
    image: RUNNER_SNEAKER_IMAGE,
  },
];

export const HomepageSections: React.FC<HomepageProps> = ({
  products,
  currency,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onNavigate,
}) => {
  const [heroSlide, setHeroSlide] = useState(0);
  const [arrivalsPage, setArrivalsPage] = useState(0);

  const newArrivals = products.filter((p) => p.isNew);
  const displayPool = newArrivals.length >= 6 ? newArrivals : products;
  const pageSize = 6;
  const maxPage = Math.max(0, Math.ceil(displayPool.length / pageSize) - 1);
  const visibleArrivals = displayPool.slice(arrivalsPage * pageSize, arrivalsPage * pageSize + pageSize);

  const activeLook = HERO_LOOKS[heroSlide];
  const featuredProduct = products.find((p) => p.id === activeLook.productId) || products[0];

  const categories: { title: ProductCategory; image: string; countLabel: string }[] = [
    {
      title: 'Sneakers',
      image: RETRO_SNEAKER_IMAGE,
      countLabel: `${products.filter((p) => p.category === 'Sneakers').length} Silhouettes`,
    },
    {
      title: 'Hoodies',
      image: HOODIE_IMAGE,
      countLabel: `${products.filter((p) => p.category === 'Hoodies').length} Heavyweight Cuts`,
    },
    {
      title: 'Accessories',
      image: RUNNER_SNEAKER_IMAGE,
      countLabel: `${products.filter((p) => p.category === 'Accessories').length} Carry & Slides`,
    },
    {
      title: 'T-Shirts',
      image: TEE_CAP_IMAGE,
      countLabel: `${products.filter((p) => p.category === 'T-Shirts').length} 300GSM Tees`,
    },
  ];

  return (
    <main>
      {/* 01 · HERO BANNER */}
      <section className="bg-[#080808] border-b border-[#1E1E22]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy & Actions */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div className="space-y-6">
                <p className="font-display text-xs sm:text-sm tracking-[0.22em] uppercase text-[#D5F52B]">
                  Own The Streets · Drop 04
                </p>
                <h1
                  className="font-display font-bold uppercase tracking-tight leading-[0.94] text-[#F4F4F4]"
                  style={{ fontSize: 'clamp(3rem, 6vw, 5.5rem)', textWrap: 'balance' }}
                >
                  Built For <span className="text-[#FF4B13]">Movement</span>
                </h1>
                <p className="max-w-lg text-base sm:text-lg text-[#A1A1AA] leading-relaxed">
                  Exclusive sneakers and heavyweight streetwear engineered for the culture. For the bold. For you.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'new' })}
                    className="px-7 py-3.5 bg-[#FF4B13] hover:bg-[#ff612f] text-[#080808] font-display text-sm font-bold tracking-[0.12em] uppercase transition-colors whitespace-nowrap"
                  >
                    Shop New Arrivals
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('culture')}
                    className="px-7 py-3.5 border border-[#3F3F46] hover:border-[#F4F4F4] text-[#F4F4F4] font-display text-sm font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap"
                  >
                    Explore Looks
                  </button>
                </div>
              </div>

              {/* Lookbook Slide Selector */}
              <div className="mt-10 pt-6 border-t border-[#1E1E22] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {HERO_LOOKS.map((look, idx) => (
                    <button
                      key={look.index}
                      type="button"
                      onClick={() => setHeroSlide(idx)}
                      className={`px-3 py-1.5 font-mono text-xs transition-colors border ${
                        heroSlide === idx
                          ? 'bg-[#F4F4F4] text-[#080808] border-[#F4F4F4] font-semibold'
                          : 'bg-transparent text-[#A1A1AA] border-[#27272A] hover:text-[#F4F4F4]'
                      }`}
                    >
                      Look {look.index}
                    </button>
                  ))}
                </div>
                <span className="hidden sm:inline font-mono text-xs text-[#71717A] tabular-nums">
                  {activeLook.index} / 03
                </span>
              </div>
            </div>

            {/* Right Editorial Portrait */}
            <div className="lg:col-span-6 relative min-h-[420px] lg:min-h-[580px] bg-[#151517] overflow-hidden border border-[#222226]">
              <SafeImage
                src={activeLook.image}
                alt={activeLook.title}
                className="w-full h-full object-cover object-center transition-transform duration-500"
                fallbackLabel={activeLook.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
              {featuredProduct && (
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#D5F52B]">
                      Featured Piece
                    </p>
                    <p className="font-display text-xl sm:text-2xl uppercase tracking-wide text-[#F4F4F4]">
                      {featuredProduct.name}
                    </p>
                    <p className="text-xs text-[#D4D4D8] mt-0.5">
                      {featuredProduct.colorway} · <span className="font-mono tabular-nums">{formatPrice(featuredProduct.priceUsd, currency)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(featuredProduct.id)}
                    className="px-4 py-2.5 bg-[#F4F4F4] hover:bg-[#FF4B13] text-[#080808] font-display text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                  >
                    Shop Piece
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Full-width Hero Trust Strip */}
          <div className="mt-10 pt-6 border-t border-[#1E1E22] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#A1A1AA]">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#FF4B13] shrink-0" />
              <span>100% Authenticity Verified on Every Release</span>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCw className="w-4 h-4 text-[#FF4B13] shrink-0" />
              <span>30-Day Unworn Size Exchange &amp; Easy Returns</span>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-[#FF4B13] shrink-0" />
              <span>Tracked Courier Dispatch &amp; Encrypted Checkout</span>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · SHOP BY CATEGORY (Contrasting Chalk Surface) */}
      <section className="bg-[#F4F4F4] text-[#080808] py-14 lg:py-20 border-b border-[#E4E4E7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52525B]">
                Curated Divisions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1">
                Shop By Category
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'all' })}
              className="font-display text-sm font-semibold uppercase tracking-wider text-[#080808] hover:text-[#FF4B13] flex items-center gap-1.5 transition-colors"
            >
              Browse Full Store <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <button
                key={cat.title}
                type="button"
                onClick={() => onNavigate('catalog', { category: cat.title, collectionTag: 'all' })}
                className="group relative aspect-[4/3] overflow-hidden bg-[#18181B] text-left focus-visible:outline-2 focus-visible:outline-[#FF4B13]"
              >
                <SafeImage
                  src={cat.image}
                  alt={`${cat.title} collection`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  fallbackLabel={cat.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#D4D4D8]">
                      {cat.countLabel}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-[#F4F4F4]">
                      {cat.title}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#FF4B13] group-hover:translate-x-1 transition-transform whitespace-nowrap">
                    Shop Now →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · NEW ARRIVALS */}
      <section className="bg-[#101010] py-14 lg:py-20 border-b border-[#1E1E22]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D5F52B]">
                Weekly Rotation
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F4F4] mt-1">
                New Arrivals
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {maxPage > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={arrivalsPage === 0}
                    onClick={() => setArrivalsPage((p) => Math.max(0, p - 1))}
                    aria-label="Previous new arrivals"
                    className="w-9 h-9 flex items-center justify-center border border-[#27272A] text-[#F4F4F4] hover:border-[#FF4B13] disabled:opacity-40 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={arrivalsPage >= maxPage}
                    onClick={() => setArrivalsPage((p) => Math.min(maxPage, p + 1))}
                    aria-label="Next new arrivals"
                    className="w-9 h-9 flex items-center justify-center border border-[#27272A] text-[#F4F4F4] hover:border-[#FF4B13] disabled:opacity-40 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'new' })}
                className="font-display text-sm font-semibold uppercase tracking-wider text-[#F4F4F4] hover:text-[#FF4B13] transition-colors whitespace-nowrap"
              >
                View All →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-5">
            {visibleArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 04 · PROMOTIONAL SALE BANNER */}
      <section className="bg-[#FF4B13] text-[#080808] py-12 lg:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#080808]/80">
              Limited Time Archive Release
            </p>
            <h2
              className="font-display font-bold uppercase tracking-tight leading-[0.95]"
              style={{ fontSize: 'clamp(2.5rem, 5.5vw, 4.5rem)' }}
            >
              Up To 40% Off
            </h2>
            <p className="text-sm sm:text-base font-semibold uppercase tracking-wider text-[#080808]/90">
              On Select Archive Footwear, Heavyweight Hoodies &amp; Utility Gear
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'sale' })}
              className="px-8 py-4 bg-[#080808] hover:bg-[#18181B] text-[#F4F4F4] font-display text-sm font-bold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
            >
              Shop The Sale
            </button>
          </div>
        </div>
      </section>

      {/* 05 · BRAND CULTURE & LIFESTYLE */}
      <section className="bg-[#171717] py-14 lg:py-20 border-b border-[#262629]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4B13]">
              Brand Manifesto
            </p>
            <h2
              className="font-display font-bold uppercase tracking-tight leading-[0.98] text-[#F4F4F4]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
            >
              More Than A Brand. It&apos;s A Culture.
            </h2>
            <p className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
              Born between concrete blocks and late-night studio sessions, Urban Archives builds utilitarian footwear and 520gsm silhouettes meant to outlast trends. No artificial scarcity games—just honest heavyweight craft for the people shaping the city.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="px-6 py-3 bg-[#FF4B13] hover:bg-[#ff612f] text-[#080808] font-display text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                Join The Block
              </button>
              <button
                type="button"
                onClick={() => onNavigate('culture')}
                className="px-6 py-3 border border-[#3F3F46] hover:border-[#F4F4F4] text-[#F4F4F4] font-display text-sm font-semibold uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                Our Story
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[16/9] overflow-hidden border border-[#27272A] bg-[#101012]">
              <SafeImage
                src={CULTURE_EDITORIAL_IMAGE}
                alt="Urban Archives street style editorial crew in brutalist plaza"
                className="w-full h-full object-cover"
                fallbackLabel="Urban Archives Lookbook"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-[16/9] overflow-hidden border border-[#27272A] bg-[#101012]">
                <SafeImage
                  src={RETRO_SNEAKER_IMAGE}
                  alt="Apex Sculpt High-Top studio detail"
                  className="w-full h-full object-cover"
                  fallbackLabel="Footwear Lab"
                />
              </div>
              <div className="aspect-[16/9] overflow-hidden border border-[#27272A] bg-[#101012]">
                <SafeImage
                  src={TEE_CAP_IMAGE}
                  alt="Heavyweight tee and structured cap flat-lay"
                  className="w-full h-full object-cover"
                  fallbackLabel="Textile Studio"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 · CUSTOMER REVIEWS & AUTHORIZED STOCKISTS */}
      <section className="bg-[#F4F4F4] text-[#080808] py-14 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52525B]">
              Community Feedback
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1">
              Worn On Concrete
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="bg-white border border-[#E4E4E7] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#FF4B13]" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#FF4B13]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#27272A] leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F4F4F5]">
                  <p className="text-sm font-semibold text-[#080808]">{review.name}</p>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    {review.location} · {review.purchasedItem}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Authorized In-House & Stockist Labels */}
          <div className="mt-12 pt-10 border-t border-[#E4E4E7]">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#71717A] text-center mb-6">
              Authorized Divisions &amp; Stocked Labels
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {AUTHORIZED_BRANDS.map((b) => (
                <button
                  key={b.name}
                  type="button"
                  onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'brands' })}
                  className="py-4 px-5 bg-white border border-[#E4E4E7] hover:border-[#080808] text-center transition-colors"
                >
                  <p className="font-display text-lg font-bold tracking-[0.12em] uppercase text-[#080808]">
                    {b.name}
                  </p>
                  <p className="text-[11px] text-[#71717A] mt-0.5">{b.origin}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
