import React, { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { CurrencyCode, Product } from '../types/store';
import { formatPrice } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  currency: CurrencyCode;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  const [hovered, setHovered] = useState(false);
  const [showSizes, setShowSizes] = useState(false);

  const secondaryImage = product.images[1] || product.images[0];
  const discountPct =
    product.compareAtUsd && product.compareAtUsd > product.priceUsd
      ? Math.round(((product.compareAtUsd - product.priceUsd) / product.compareAtUsd) * 100)
      : 0;

  return (
    <article
      className="group flex flex-col bg-[#161618] border border-[#262629] transition-transform duration-200 hover:-translate-y-0.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setShowSizes(false);
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#121214]">
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-[#FF4B13]"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={hovered && secondaryImage ? secondaryImage : product.images[0]}
            alt={`${product.name} in ${product.colorway}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            fallbackLabel={product.name}
          />
        </button>

        {/* Single clean corner tag (no pill clusters) */}
        {(product.isSale && discountPct > 0) ? (
          <span className="absolute top-3 left-3 bg-[#FF4B13] text-[#080808] font-display text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5">
            -{discountPct}%
          </span>
        ) : product.isNew ? (
          <span className="absolute top-3 left-3 bg-[#D5F52B] text-[#080808] font-display text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5">
            NEW
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2.5 right-2.5 w-10 h-10 flex items-center justify-center bg-[#080808]/75 text-[#F4F4F4] hover:text-[#FF4B13] transition-colors focus-visible:outline-2 focus-visible:outline-[#FF4B13]"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#FF4B13] text-[#FF4B13]' : ''}`} />
        </button>

        {/* Quick-Add Size Drawer Overlay on Desktop Hover / Toggle */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-[#080808]/92 border-t border-[#262629] p-2.5 transition-all duration-200 ${
            showSizes ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto'
          }`}
        >
          {!showSizes ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (product.sizes.length === 1) {
                  onQuickAdd(product, product.sizes[0]);
                } else {
                  setShowSizes(true);
                }
              }}
              className="w-full py-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F4F4F4] hover:text-[#FF4B13] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              {product.sizes.length === 1 ? 'Quick Add' : 'Select Size'}
            </button>
          ) : (
            <div className="flex flex-wrap gap-1 justify-center">
              {product.sizes.map((size) => {
                const stock = product.stockBySize[size] ?? 0;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={stock <= 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAdd(product, size);
                      setShowSizes(false);
                    }}
                    className={`px-2 py-1 text-[11px] font-mono tabular-nums border transition-colors ${
                      stock > 0
                        ? 'border-[#3F3F46] text-[#F4F4F4] hover:border-[#FF4B13] hover:bg-[#FF4B13] hover:text-[#080808]'
                        : 'border-[#27272A] text-[#52525B] line-through cursor-not-allowed'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA] uppercase tracking-wider">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.colorway}</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="mt-1 text-left font-sans text-[15px] font-semibold text-[#F4F4F4] hover:text-[#FF4B13] transition-colors line-clamp-1"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-baseline gap-2 pt-1">
          <span className="font-mono text-[15px] font-semibold tabular-nums text-[#F4F4F4]">
            {formatPrice(product.priceUsd, currency)}
          </span>
          {product.compareAtUsd && product.compareAtUsd > product.priceUsd && (
            <span className="font-mono text-xs tabular-nums text-[#71717A] line-through">
              {formatPrice(product.compareAtUsd, currency)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
