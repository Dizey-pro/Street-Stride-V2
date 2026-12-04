import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Heart, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { CurrencyCode, Product } from '../types/store';
import { formatPrice } from '../utils/currency';
import { SafeImage } from './SafeImage';
import { ProductCard } from './ProductCard';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  currency: CurrencyCode;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
  onBack: () => void;
  onOpenProduct: (id: string) => void;
  wishlist: string[];
  onQuickAdd: (product: Product, size: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  relatedProducts,
  currency,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBack,
  onOpenProduct,
  wishlist,
  onQuickAdd,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const firstInStock = product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0];
  const [selectedSize, setSelectedSize] = useState(firstInStock);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    const nextSize = product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0];
    setSelectedSize(nextSize);
    setQuantity(1);
    setAddedFeedback(false);
  }, [product]);

  const maxStock = product.stockBySize[selectedSize] ?? 0;

  const handleAdd = () => {
    if (maxStock <= 0) return;
    onAddToCart(product, selectedSize, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <main className="bg-[#0B0B0D] py-8 lg:py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-[#F4F4F4] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Collection
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Multi-Angle Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="aspect-[4/3] bg-[#141416] border border-[#222226] overflow-hidden">
              <SafeImage
                src={product.images[activeImageIdx] || product.images[0]}
                alt={`${product.name} angle ${activeImageIdx + 1}`}
                className="w-full h-full object-cover"
                fallbackLabel={product.name}
              />
            </div>

            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[4/3] overflow-hidden border transition-colors ${
                    activeImageIdx === idx
                      ? 'border-[#FF4B13]'
                      : 'border-[#27272A] opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                    fallbackLabel={`View ${idx + 1}`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-[#121214] border border-[#222226] p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.sku}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F4F4] mt-2">
                {product.name}
              </h1>
              <p className="text-sm text-[#A1A1AA] mt-1">{product.colorway}</p>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#F4F4F4]">
                  {formatPrice(product.priceUsd, currency)}
                </span>
                {product.compareAtUsd && product.compareAtUsd > product.priceUsd && (
                  <span className="font-mono text-sm tabular-nums text-[#71717A] line-through">
                    {formatPrice(product.compareAtUsd, currency)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-[#D4D4D8] leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div className="space-y-2.5 pt-2 border-t border-[#1E1E22]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Select Size
                </span>
                <span className="font-mono tabular-nums text-[#D5F52B]">
                  {maxStock > 0 ? `${maxStock} in stock` : 'Sold out in size'}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const stock = product.stockBySize[size] ?? 0;
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={stock <= 0}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`py-2.5 px-2 font-mono text-xs border transition-colors ${
                        active
                          ? 'bg-[#F4F4F4] border-[#F4F4F4] text-[#080808] font-bold'
                          : stock > 0
                            ? 'bg-[#0B0B0D] border-[#27272A] text-[#F4F4F4] hover:border-[#FF4B13]'
                            : 'bg-[#0B0B0D] border-[#1E1E22] text-[#52525B] line-through cursor-not-allowed'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#27272A] bg-[#0B0B0D] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-full flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F4]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums text-[#F4F4F4]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-full flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F4]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={maxStock <= 0}
                  onClick={handleAdd}
                  className="flex-1 h-12 bg-[#FF4B13] hover:bg-[#ff612f] disabled:bg-[#27272A] disabled:text-[#71717A] text-[#080808] font-display text-sm font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" /> Added to Bag
                    </>
                  ) : maxStock <= 0 ? (
                    'Out of Stock'
                  ) : (
                    `Add to Bag — ${formatPrice(product.priceUsd * quantity, currency)}`
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="w-full h-11 border border-[#27272A] hover:border-[#F4F4F4] text-xs font-semibold uppercase tracking-wider text-[#D4D4D8] flex items-center justify-center gap-2 transition-colors"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#FF4B13] text-[#FF4B13]' : ''}`} />
                {isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
              </button>
            </div>

            {/* Specs & Delivery */}
            <div className="pt-4 border-t border-[#1E1E22] space-y-3">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                Construction &amp; Materials
              </p>
              <ul className="space-y-1.5 text-xs text-[#D4D4D8] list-disc list-inside">
                {product.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <div className="pt-3 space-y-2 text-xs text-[#A1A1AA]">
                <p className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#FF4B13]" /> Free courier shipping over $150 · Dispatches in 24h
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FF4B13]" /> Authenticity serialized · 30-day size exchange
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#1E1E22]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F4F4F4] mb-6">
              Pair With From The Drop
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.slice(0, 4).map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  currency={currency}
                  isWishlisted={wishlist.includes(rel.id)}
                  onToggleWishlist={onToggleWishlist}
                  onOpenProduct={onOpenProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
