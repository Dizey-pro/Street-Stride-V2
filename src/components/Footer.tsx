import React, { useState } from 'react';
import { Check, Smartphone } from 'lucide-react';
import { PageView, ProductCategory } from '../types/store';

interface FooterProps {
  onNavigate: (
    view: PageView,
    opts?: { category?: ProductCategory | 'All'; collectionTag?: 'all' | 'new' | 'sale' | 'brands' }
  ) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState('');
  const [policyModal, setPolicyModal] = useState<'terms' | 'privacy' | 'refund' | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setSubStatus('error');
      setSubMessage('Enter a valid email address.');
      return;
    }
    setSubStatus('submitting');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('Subscription failed');
      setSubStatus('done');
      setSubMessage('Subscribed — drop alerts enabled.');
      setEmail('');
    } catch {
      setSubStatus('error');
      setSubMessage('Could not subscribe right now.');
    }
  };

  return (
    <footer className="bg-[#090909] text-[#D4D4D8] border-t border-[#1E1E22]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Col 1: Brand Info */}
        <div className="lg:col-span-3 space-y-4">
          <p className="font-display text-2xl font-bold tracking-[0.1em] uppercase text-[#F4F4F4]">
            URBAN ARCHIVES
          </p>
          <p className="text-xs leading-relaxed text-[#A1A1AA]">
            Independent streetwear, engineered sneakers, and heavyweight fleece essentials crafted for concrete movement. Flagship dispatch from Harare &amp; regional hubs.
          </p>
          <div className="flex items-center gap-4 text-xs font-mono uppercase text-[#A1A1AA] pt-1">
            <button type="button" onClick={() => onNavigate('culture')} className="hover:text-[#FF4B13]">
              Instagram
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onNavigate('culture')} className="hover:text-[#FF4B13]">
              TikTok
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#FF4B13]">
              WhatsApp
            </button>
          </div>
        </div>

        {/* Col 2: Newsletter */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#F4F4F4]">
            Drop Dispatch Alerts
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Early access to Friday sneaker drops, archive restocks, and private member codes.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 pt-1">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              aria-label="Newsletter email"
              className="flex-1 min-w-0 px-3 py-2.5 bg-[#141416] border border-[#27272A] text-xs text-[#F4F4F4] placeholder-[#71717A] focus:outline-none focus:border-[#FF4B13]"
            />
            <button
              type="submit"
              disabled={subStatus === 'submitting'}
              className="px-4 py-2.5 bg-[#FF4B13] hover:bg-[#ff612f] text-[#080808] font-display text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
            >
              {subStatus === 'submitting' ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
          {subMessage && (
            <p className={`text-xs flex items-center gap-1.5 ${subStatus === 'error' ? 'text-[#FF4B13]' : 'text-[#D5F52B]'}`}>
              {subStatus === 'done' && <Check className="w-3.5 h-3.5" />}
              {subMessage}
            </p>
          )}
        </div>

        {/* Col 3: Mobile Access */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#F4F4F4]">
            Mobile Access
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Save to your home screen for one-tap drop notifications and live order tracking.
          </p>
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="w-full px-3 py-2 bg-[#141416] border border-[#27272A] hover:border-[#F4F4F4] text-left text-xs flex items-center gap-2 transition-colors"
            >
              <Smartphone className="w-4 h-4 text-[#FF4B13]" />
              <span>Track Orders on Mobile</span>
            </button>
          </div>
        </div>

        {/* Col 4: Shop */}
        <div className="lg:col-span-2 space-y-2.5">
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#F4F4F4]">
            Shop
          </h3>
          <ul className="space-y-2 text-xs text-[#A1A1AA]">
            <li>
              <button type="button" onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'new' })} className="hover:text-[#F4F4F4]">
                New Arrivals
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('catalog', { category: 'Sneakers', collectionTag: 'all' })} className="hover:text-[#F4F4F4]">
                Sneakers
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('catalog', { category: 'Hoodies', collectionTag: 'all' })} className="hover:text-[#F4F4F4]">
                Hoodies &amp; Tees
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('catalog', { category: 'Accessories', collectionTag: 'all' })} className="hover:text-[#F4F4F4]">
                Accessories
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('catalog', { category: 'All', collectionTag: 'sale' })} className="text-[#FF4B13] hover:underline">
                Archive Sale
              </button>
            </li>
          </ul>
        </div>

        {/* Col 5: Help & Store Ops */}
        <div className="lg:col-span-2 space-y-2.5">
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#F4F4F4]">
            Help &amp; Store
          </h3>
          <ul className="space-y-2 text-xs text-[#A1A1AA]">
            <li>
              <button type="button" onClick={() => onNavigate('account')} className="hover:text-[#F4F4F4]">
                Order Tracking
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('culture')} className="hover:text-[#F4F4F4]">
                About Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#F4F4F4]">
                Contact &amp; FAQs
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#D5F52B]">
                Store Admin Portal
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#1A1A1D]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#71717A]">
          <p>© {new Date().getFullYear()} Urban Archives. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setPolicyModal('terms')} className="hover:text-[#F4F4F4]">
              Terms of Service
            </button>
            <button type="button" onClick={() => setPolicyModal('privacy')} className="hover:text-[#F4F4F4]">
              Privacy Policy
            </button>
            <button type="button" onClick={() => setPolicyModal('refund')} className="hover:text-[#F4F4F4]">
              Refund Policy
            </button>
          </div>
        </div>
      </div>

      {/* Simple Policy Modal */}
      {policyModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#121214] border border-[#27272A] max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-xl uppercase tracking-wide text-[#F4F4F4]">
                {policyModal === 'terms' ? 'Terms of Service' : policyModal === 'privacy' ? 'Privacy Policy' : 'Returns & Refund Policy'}
              </h4>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="text-xs uppercase font-mono text-[#A1A1AA] hover:text-[#F4F4F4]"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-[#D4D4D8] leading-relaxed">
              {policyModal === 'terms'
                ? 'All Urban Archives releases are limited-run garments and footwear. Orders are verified upon checkout and dispatched within 24–48 business hours. Promotional codes such as BLOCK15 apply once per order.'
                : policyModal === 'privacy'
                  ? 'We collect only the delivery and contact details needed to fulfill your order and send drop notifications if subscribed. Payment credentials are never stored directly on our servers.'
                  : 'Unworn items in original packaging with tags attached may be returned or exchanged for a different size within 30 days of delivery. Contact support with your UA order ID to arrange courier collection.'}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
};
