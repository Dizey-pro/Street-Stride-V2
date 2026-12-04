import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { CurrencyCode, Product } from '../types/store';
import { formatPrice } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  currency: CurrencyCode;
  onOpenProduct: (id: string) => void;
  onSearchCatalog: (query: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  currency,
  onOpenProduct,
  onSearchCatalog,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? products.filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${p.colorway} ${p.sku}`.toLowerCase().includes(q)
      )
    : products.slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-start justify-center pt-16 px-4" role="dialog" aria-modal="true" aria-label="Search Store">
      <div className="bg-[#121214] border border-[#27272A] w-full max-w-2xl overflow-hidden">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchCatalog(query);
            onClose();
          }}
          className="flex items-center gap-3 px-4 py-3.5 border-b border-[#222226]"
        >
          <Search className="w-5 h-5 text-[#FF4B13] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sneakers, 520gsm hoodies, caps, SKUs..."
            className="flex-1 bg-transparent text-sm text-[#F4F4F4] placeholder-[#71717A] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="text-[#A1A1AA] hover:text-[#F4F4F4] p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#71717A] px-1">
            {q ? `${matches.length} Results` : 'Popular Drops'}
          </p>
          {matches.slice(0, 6).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onOpenProduct(p.id);
                onClose();
              }}
              className="w-full flex items-center gap-3 p-2 hover:bg-[#1A1A1E] text-left transition-colors"
            >
              <div className="w-14 h-12 bg-[#18181B] shrink-0 overflow-hidden">
                <SafeImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#F4F4F4] truncate">{p.name}</p>
                <p className="text-xs text-[#A1A1AA] truncate">
                  {p.category} · {p.colorway}
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#F4F4F4] shrink-0">
                {formatPrice(p.priceUsd, currency)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
