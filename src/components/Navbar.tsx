import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { CurrencyCode, PageView, ProductCategory } from '../types/store';

interface NavbarProps {
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  cartCount: number;
  wishlistCount: number;
  isSignedIn: boolean;
  onNavigate: (view: PageView, opts?: { category?: ProductCategory | 'All'; collectionTag?: 'all' | 'new' | 'sale' | 'brands' }) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currency,
  onChangeCurrency,
  cartCount,
  wishlistCount,
  isSignedIn,
  onNavigate,
  onOpenCart,
  onOpenSearch,
}) => {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (
    view: PageView,
    opts?: { category?: ProductCategory | 'All'; collectionTag?: 'all' | 'new' | 'sale' | 'brands' }
  ) => {
    setMobileMenuOpen(false);
    onNavigate(view, opts);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-[#1E1E22]">
      {/* Slim dismissible announcement strip */}
      {bannerVisible && (
        <div className="bg-[#111113] border-b border-[#1E1E22] text-[11px] text-[#D4D4D8]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
            <p className="truncate font-medium tracking-wide">
              Free express shipping over $150 <span className="mx-1.5 text-[#52525B]" aria-hidden="true">·</span> New drops every Friday
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => handleLink('contact')}
                className="hidden sm:inline-block hover:text-[#F4F4F4] transition-colors whitespace-nowrap"
              >
                Help &amp; Dispatch
              </button>
              <label className="flex items-center gap-1.5">
                <span className="sr-only">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                  aria-label="Select Currency"
                  className="bg-transparent text-[#F4F4F4] font-mono text-[11px] font-medium focus:outline-none cursor-pointer"
                >
                  <option value="USD" className="bg-[#111113]">USD $</option>
                  <option value="ZAR" className="bg-[#111113]">ZAR R</option>
                  <option value="GBP" className="bg-[#111113]">GBP £</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => setBannerVisible(false)}
                aria-label="Dismiss announcement"
                className="text-[#71717A] hover:text-[#F4F4F4] transition-colors p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main 3-Zone Navigation Contract */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 -ml-2 flex items-center justify-center text-[#F4F4F4] hover:text-[#FF4B13] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] uppercase text-[#F4F4F4] hover:text-[#FF4B13] transition-colors whitespace-nowrap shrink-0"
          >
            URBAN ARCHIVES
          </button>
        </div>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-wide text-[#D4D4D8]">
          <button
            type="button"
            onClick={() => handleLink('catalog', { category: 'All', collectionTag: 'new' })}
            className="hover:text-[#F4F4F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() => handleLink('catalog', { category: 'Sneakers', collectionTag: 'all' })}
            className="hover:text-[#F4F4F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sneakers
          </button>
          <button
            type="button"
            onClick={() => handleLink('catalog', { category: 'Hoodies', collectionTag: 'all' })}
            className="hover:text-[#F4F4F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Apparel
          </button>
          <button
            type="button"
            onClick={() => handleLink('catalog', { category: 'Accessories', collectionTag: 'all' })}
            className="hover:text-[#F4F4F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Accessories
          </button>
          <button
            type="button"
            onClick={() => handleLink('catalog', { category: 'All', collectionTag: 'sale' })}
            className="text-[#FF4B13] font-semibold hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sale
          </button>
        </nav>

        {/* Zone 3: Utility Icons + Primary Bag Action */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search catalog"
            className="w-10 h-10 flex items-center justify-center text-[#D4D4D8] hover:text-[#F4F4F4] transition-colors"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => handleLink('account')}
            aria-label="Wishlist and saved items"
            className="hidden sm:flex relative w-10 h-10 items-center justify-center text-[#D4D4D8] hover:text-[#F4F4F4] transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-[#D5F52B] text-[#080808] font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleLink('account')}
            aria-label={isSignedIn ? 'My Account' : 'Sign In'}
            className="w-10 h-10 flex items-center justify-center text-[#D4D4D8] hover:text-[#F4F4F4] transition-colors"
          >
            <User className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="ml-1 h-10 px-4 bg-[#FF4B13] hover:bg-[#ff612f] text-[#080808] font-display text-sm font-semibold tracking-wider uppercase flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag</span>
            <span className="font-mono text-xs tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0E0E10] border-t border-[#1E1E22] px-4 py-5 space-y-3">
          <div className="flex flex-col space-y-1">
            {[
              { label: 'New Arrivals', view: 'catalog' as PageView, opts: { category: 'All' as const, collectionTag: 'new' as const } },
              { label: 'Sneakers', view: 'catalog' as PageView, opts: { category: 'Sneakers' as const, collectionTag: 'all' as const } },
              { label: 'Apparel', view: 'catalog' as PageView, opts: { category: 'Hoodies' as const, collectionTag: 'all' as const } },
              { label: 'Accessories', view: 'catalog' as PageView, opts: { category: 'Accessories' as const, collectionTag: 'all' as const } },
              { label: 'Brands', view: 'catalog' as PageView, opts: { category: 'All' as const, collectionTag: 'brands' as const } },
              { label: 'Sale — Up to 40% Off', view: 'catalog' as PageView, opts: { category: 'All' as const, collectionTag: 'sale' as const }, accent: true },
              { label: 'Brand Culture', view: 'culture' as PageView },
              { label: 'Contact & Help', view: 'contact' as PageView },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item.view, item.opts)}
                className={`py-2.5 text-left font-display text-lg tracking-wider uppercase border-b border-[#1E1E22] ${
                  item.accent ? 'text-[#FF4B13]' : 'text-[#F4F4F4]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
