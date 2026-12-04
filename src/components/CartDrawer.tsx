import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, CurrencyCode, Product } from '../types/store';
import { formatPrice } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  currency: CurrencyCode;
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onCheckout: () => void;
  onBrowseStore: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  currency,
  promoCode,
  onApplyPromo,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onBrowseStore,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);

  if (!isOpen) return null;

  const lineItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is { productId: string; size: string; quantity: number; product: Product } => x !== null);

  const subtotalUsd = lineItems.reduce((sum, l) => sum + l.product.priceUsd * l.quantity, 0);
  const upperPromo = promoCode.trim().toUpperCase();
  const discountUsd =
    upperPromo === 'BLOCK15'
      ? Math.round(subtotalUsd * 0.15)
      : upperPromo === 'ARCHIVE10'
        ? Math.round(subtotalUsd * 0.1)
        : 0;
  const afterDiscount = Math.max(0, subtotalUsd - discountUsd);
  const freeShippingThreshold = 150;
  const remainingForFree = Math.max(0, freeShippingThreshold - afterDiscount);
  const progressPct = Math.min(100, Math.round((afterDiscount / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-md bg-[#101012] border-l border-[#222226] flex flex-col h-full">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#1E1E22] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#FF4B13]" />
            <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#F4F4F4]">
              Your Bag ({lineItems.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        <div className="px-5 py-3 bg-[#151518] border-b border-[#1E1E22] space-y-1.5">
          <p className="text-xs text-[#D4D4D8]">
            {remainingForFree === 0
              ? 'You unlocked complimentary standard shipping.'
              : `Add ${formatPrice(remainingForFree, currency)} more for complimentary shipping.`}
          </p>
          <div className="h-1.5 w-full bg-[#27272A] overflow-hidden">
            <div className="h-full bg-[#FF4B13] transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {lineItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-display text-xl uppercase text-[#F4F4F4]">Your Bag Is Empty</p>
              <p className="text-xs text-[#A1A1AA]">Explore new drops across sneakers, 520gsm hoodies, and carry.</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseStore();
                }}
                className="px-6 py-3 bg-[#FF4B13] text-[#080808] font-display text-xs font-bold uppercase tracking-wider"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            lineItems.map(({ product, size, quantity }) => (
              <div
                key={`${product.id}-${size}`}
                className="flex gap-3.5 pb-4 border-b border-[#1E1E22]"
              >
                <div className="w-20 h-20 bg-[#18181B] border border-[#27272A] shrink-0 overflow-hidden">
                  <SafeImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={product.name}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F4F4F4] truncate">{product.name}</p>
                      <p className="text-[11px] font-mono text-[#A1A1AA] mt-0.5">
                        {product.colorway} · Size {size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id, size)}
                      aria-label={`Remove ${product.name}`}
                      className="text-[#71717A] hover:text-[#FF4B13] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-[#27272A]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, size, -1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F4]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs tabular-nums text-[#F4F4F4]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, size, 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F4]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#F4F4F4]">
                      {formatPrice(product.priceUsd * quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout */}
        {lineItems.length > 0 && (
          <div className="p-5 bg-[#0B0B0D] border-t border-[#1E1E22] space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onApplyPromo(promoInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (try BLOCK15)"
                className="flex-1 px-3 py-2 bg-[#161618] border border-[#27272A] text-xs font-mono uppercase text-[#F4F4F4] placeholder-[#71717A] focus:outline-none focus:border-[#FF4B13]"
              />
              <button
                type="submit"
                className="px-4 py-2 border border-[#3F3F46] hover:border-[#F4F4F4] text-xs font-mono uppercase text-[#F4F4F4]"
              >
                Apply
              </button>
            </form>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#F4F4F4]">{formatPrice(subtotalUsd, currency)}</span>
              </div>
              {discountUsd > 0 && (
                <div className="flex justify-between text-[#D5F52B]">
                  <span>Promo ({upperPromo})</span>
                  <span className="font-mono tabular-nums">-{formatPrice(discountUsd, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Estimated Standard Shipping</span>
                <span className="font-mono tabular-nums text-[#F4F4F4]">
                  {remainingForFree === 0 ? 'FREE' : formatPrice(14, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 bg-[#FF4B13] hover:bg-[#ff612f] text-[#080808] font-display text-sm font-bold uppercase tracking-[0.14em] transition-colors"
            >
              Proceed to Checkout — {formatPrice(afterDiscount, currency)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
