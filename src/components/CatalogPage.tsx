import React from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { CatalogFilterState, CurrencyCode, Product, ProductCategory, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';
import { formatPrice } from '../utils/currency';

interface CatalogPageProps {
  products: Product[];
  filters: CatalogFilterState;
  onChangeFilters: (next: CatalogFilterState) => void;
  currency: CurrencyCode;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

const CATEGORIES: (ProductCategory | 'All')[] = ['All', 'Sneakers', 'Hoodies', 'T-Shirts', 'Accessories'];
const BRANDS = ['All', 'Urban Archives', 'Apex Footwear', 'Concrete Studio', 'District Lab'];
const COLORS = ['All', 'Black', 'Grey', 'Bone', 'Orange'];
const SIZES = ['All', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12', 'S', 'M', 'L', 'XL', 'XXL', 'ONE SIZE'];

export const CatalogPage: React.FC<CatalogPageProps> = ({
  products,
  filters,
  onChangeFilters,
  currency,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  const filtered = products
    .filter((p) => {
      if (filters.collectionTag === 'new' && !p.isNew) return false;
      if (filters.collectionTag === 'sale' && !p.isSale) return false;
      if (filters.category !== 'All' && p.category !== filters.category) return false;
      if (filters.brand !== 'All' && p.brand !== filters.brand) return false;
      if (filters.color !== 'All' && p.colorFamily !== filters.color) return false;
      if (filters.size !== 'All' && !p.sizes.includes(filters.size)) return false;
      if (p.priceUsd > filters.maxPriceUsd) return false;
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const hay = `${p.name} ${p.brand} ${p.category} ${p.colorway} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (filters.sortBy === 'price-asc') return a.priceUsd - b.priceUsd;
      if (filters.sortBy === 'price-desc') return b.priceUsd - a.priceUsd;
      if (filters.sortBy === 'popular') return b.popularity - a.popularity;
      return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    });

  const title =
    filters.collectionTag === 'sale'
      ? 'Archive Sale — Up to 40% Off'
      : filters.collectionTag === 'new'
        ? 'New Arrivals'
        : filters.collectionTag === 'brands'
          ? 'Authorized House Divisions'
          : filters.category === 'All'
            ? 'All Collections'
            : filters.category;

  const subtitle =
    filters.collectionTag === 'sale'
      ? 'Marked-down seasonal footwear, 520gsm fleece, and utility carry while stock remains.'
      : filters.collectionTag === 'new'
        ? 'Latest Friday drop pieces across footwear, heavy jersey, and street accessories.'
        : 'Engineered urban footwear, enzyme-washed cotton fleece, and everyday technical carry.';

  const resetFilters = () => {
    onChangeFilters({
      category: 'All',
      collectionTag: 'all',
      brand: 'All',
      size: 'All',
      color: 'All',
      maxPriceUsd: 250,
      sortBy: 'newest',
      searchQuery: '',
    });
  };

  return (
    <main className="bg-[#0B0B0D] min-h-[75vh] py-10 lg:py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        {/* Collection Header */}
        <div className="pb-8 border-b border-[#1E1E22] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4B13]">
              Urban Archives Storefront
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#F4F4F4] mt-1">
              {title}
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-2 max-w-xl">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'Product' : 'Products'}
            </span>
            <select
              value={filters.sortBy}
              onChange={(e) => onChangeFilters({ ...filters, sortBy: e.target.value as SortOption })}
              aria-label="Sort products"
              className="px-3 py-2 bg-[#161618] border border-[#27272A] text-xs text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
            >
              <option value="newest">Sort: Newest Drop</option>
              <option value="popular">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Interactive Collection Mode Tabs */}
        <div className="py-5 border-b border-[#1E1E22] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeFilters({ ...filters, category: cat })}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  filters.category === cat
                    ? 'bg-[#F4F4F4] text-[#080808]'
                    : 'bg-[#161618] text-[#A1A1AA] hover:text-[#F4F4F4] border border-[#27272A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'new', 'sale'] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onChangeFilters({ ...filters, collectionTag: tag })}
                className={`px-3 py-1.5 text-xs font-mono uppercase border transition-colors ${
                  filters.collectionTag === tag
                    ? tag === 'sale'
                      ? 'bg-[#FF4B13] border-[#FF4B13] text-[#080808] font-bold'
                      : 'bg-[#D5F52B] border-[#D5F52B] text-[#080808] font-bold'
                    : 'border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F4]'
                }`}
              >
                {tag === 'all' ? 'All Releases' : tag === 'new' ? 'New Only' : 'On Sale'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 space-y-6 bg-[#121214] border border-[#1E1E22] p-5 h-fit">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E1E22]">
              <span className="font-display text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF4B13]" /> Filters
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#A1A1AA] hover:text-[#FF4B13] flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            {/* Search filter */}
            <div className="space-y-2">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                Keyword
              </label>
              <input
                type="text"
                value={filters.searchQuery}
                onChange={(e) => onChangeFilters({ ...filters, searchQuery: e.target.value })}
                placeholder="Search model, colorway..."
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-xs text-[#F4F4F4] placeholder-[#52525B] focus:outline-none focus:border-[#FF4B13]"
              />
            </div>

            {/* Brand */}
            <div className="space-y-2">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                Division / Brand
              </label>
              <select
                value={filters.brand}
                onChange={(e) => onChangeFilters({ ...filters, brand: e.target.value })}
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-xs text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
              >
                {BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b === 'All' ? 'All Divisions' : b}
                  </option>
                ))}
              </select>
            </div>

            {/* Colorway */}
            <div className="space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                Color Family
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, color: c })}
                    className={`px-2.5 py-1 text-xs border transition-colors ${
                      filters.color === c
                        ? 'bg-[#FF4B13] border-[#FF4B13] text-[#080808] font-semibold'
                        : 'border-[#27272A] text-[#D4D4D8] hover:border-[#F4F4F4]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                Size
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, size: sz })}
                    className={`py-1.5 text-[11px] font-mono border transition-colors ${
                      filters.size === sz
                        ? 'bg-[#F4F4F4] border-[#F4F4F4] text-[#080808] font-semibold'
                        : 'border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F4]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Price */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                <span className="text-[#A1A1AA]">Max Price</span>
                <span className="text-[#F4F4F4] tabular-nums">{formatPrice(filters.maxPriceUsd, currency)}</span>
              </div>
              <input
                type="range"
                min={40}
                max={250}
                step={5}
                value={filters.maxPriceUsd}
                onChange={(e) => onChangeFilters({ ...filters, maxPriceUsd: Number(e.target.value) })}
                className="w-full accent-[#FF4B13]"
              />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="bg-[#121214] border border-[#1E1E22] p-12 text-center space-y-4">
                <p className="font-display text-2xl uppercase text-[#F4F4F4]">
                  No Pieces Match Your Filters
                </p>
                <p className="text-sm text-[#A1A1AA] max-w-md mx-auto">
                  Try widening your size, color family, or price ceiling to browse the rest of the drop.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-3 bg-[#FF4B13] text-[#080808] font-display text-xs font-bold uppercase tracking-wider"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((product) => (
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
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
