import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, Smartphone, Truck } from 'lucide-react';
import {
  CartItem,
  CurrencyCode,
  CustomerProfile,
  DeliveryMethod,
  Order,
  PaymentMethod,
  Product,
} from '../types/store';
import { formatPrice } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface CheckoutPageProps {
  cart: CartItem[];
  products: Product[];
  currency: CurrencyCode;
  promoCode: string;
  profile: CustomerProfile;
  onOrderCreated: (order: Order, updatedProducts: Product[]) => void;
  onBackToStore: () => void;
  onGoToAccount: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cart,
  products,
  currency,
  promoCode,
  profile,
  onOrderCreated,
  onBackToStore,
  onGoToAccount,
}) => {
  const [name, setName] = useState(profile.name || '');
  const [email, setEmail] = useState(profile.email || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [address, setAddress] = useState(profile.address || '');
  const [city, setCity] = useState(profile.city || 'Harare');
  const [country, setCountry] = useState(profile.country || 'Zimbabwe');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [mobileWalletPhone, setMobileWalletPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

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
  const shippingUsd =
    deliveryMethod === 'pickup'
      ? 0
      : deliveryMethod === 'express'
        ? afterDiscount >= 150
          ? 12
          : 24
        : afterDiscount >= 150
          ? 0
          : 14;
  const totalUsd = afterDiscount + shippingUsd;

  if (confirmedOrder) {
    return (
      <main className="bg-[#0B0B0D] py-14 min-h-[75vh]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 bg-[#121214] border border-[#222226] p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[#D5F52B]">
            <CheckCircle2 className="w-7 h-7 shrink-0" />
            <div>
              <p className="font-mono text-xs uppercase tracking-widest">Order Confirmed</p>
              <h1 className="font-display text-3xl font-bold uppercase text-[#F4F4F4]">
                Order #{confirmedOrder.id} — Preparing Shipment
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#D4D4D8] leading-relaxed">
            Thank you, {confirmedOrder.customerName}. A confirmation receipt has been registered for{' '}
            <span className="text-[#F4F4F4] font-medium">{confirmedOrder.customerEmail}</span>. Use your Order ID{' '}
            <span className="font-mono text-[#FF4B13]">{confirmedOrder.id}</span> anytime to track dispatch progress.
          </p>

          <div className="border-t border-b border-[#1E1E22] py-4 space-y-3">
            {confirmedOrder.items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-[#F4F4F4] font-medium">
                    {item.name} × {item.quantity}
                  </p>
                  <p className="text-xs font-mono text-[#A1A1AA]">
                    {item.colorway} · Size {item.size}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-[#F4F4F4]">
                  {formatPrice(item.unitPriceUsd * item.quantity, currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#A1A1AA]">
              <span>Delivery Address</span>
              <span className="text-[#F4F4F4]">
                {confirmedOrder.address}, {confirmedOrder.city}, {confirmedOrder.country}
              </span>
            </div>
            <div className="flex justify-between text-[#A1A1AA]">
              <span>Payment Method</span>
              <span className="uppercase font-mono text-[#F4F4F4]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#F4F4F4] pt-2">
              <span>Total Paid / Due</span>
              <span className="font-mono tabular-nums text-[#FF4B13]">
                {formatPrice(confirmedOrder.totalUsd, currency)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToAccount}
              className="px-6 py-3 bg-[#FF4B13] text-[#080808] font-display text-xs font-bold uppercase tracking-wider"
            >
              Track My Order
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="px-6 py-3 border border-[#3F3F46] text-[#F4F4F4] font-display text-xs font-semibold uppercase tracking-wider"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setErrorMsg('Please fill in all required shipping and contact fields.');
      return;
    }
    if (paymentMethod === 'ecocash' && !mobileWalletPhone.trim()) {
      setErrorMsg('Enter your mobile money wallet number to authorize checkout.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          address,
          city,
          country,
          deliveryMethod,
          paymentMethod,
          promoCode: promoCode || undefined,
          items: lineItems.map((i) => ({
            productId: i.product.id,
            size: i.size,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed.');
      setConfirmedOrder(data.order);
      onOrderCreated(data.order, data.products);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  if (lineItems.length === 0) {
    return (
      <main className="bg-[#0B0B0D] py-16 min-h-[70vh]">
        <div className="max-w-xl mx-auto px-4 text-center space-y-4">
          <h1 className="font-display text-3xl uppercase text-[#F4F4F4]">Your Bag Is Empty</h1>
          <p className="text-sm text-[#A1A1AA]">Add sneakers or apparel to your bag before checking out.</p>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-6 py-3 bg-[#FF4B13] text-[#080808] font-display text-xs font-bold uppercase tracking-wider"
          >
            Browse Catalog
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#0B0B0D] py-10 lg:py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-[#F4F4F4] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Store
        </button>

        <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#F4F4F4] mb-8">
          Secure Checkout
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-8">
            {/* Customer & Shipping */}
            <section className="bg-[#121214] border border-[#222226] p-6 space-y-4">
              <h2 className="font-display text-xl uppercase tracking-wide text-[#F4F4F4]">
                1. Customer &amp; Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tinashe Moyo"
                    className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+263 77 123 4567"
                    className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">Country / Region</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  >
                    <option value="Zimbabwe">Zimbabwe</option>
                    <option value="South Africa">South Africa</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="United States">United States</option>
                    <option value="International">Other International</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#A1A1AA] mb-1">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 Samora Machel Ave, Apartment 4B"
                    className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Harare"
                    className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  />
                </div>
              </div>
            </section>

            {/* Delivery Method */}
            <section className="bg-[#121214] border border-[#222226] p-6 space-y-4">
              <h2 className="font-display text-xl uppercase tracking-wide text-[#F4F4F4]">
                2. Delivery Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'standard' as DeliveryMethod,
                    title: 'Standard Courier',
                    eta: '3–5 Business Days',
                    cost: afterDiscount >= 150 ? 'Free' : formatPrice(14, currency),
                  },
                  {
                    id: 'express' as DeliveryMethod,
                    title: 'Express Dispatch',
                    eta: 'Next Business Day',
                    cost: formatPrice(afterDiscount >= 150 ? 12 : 24, currency),
                  },
                  {
                    id: 'pickup' as DeliveryMethod,
                    title: 'Harare Flagship Pickup',
                    eta: 'Ready in 2 Hours',
                    cost: 'Free',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMethod(opt.id)}
                    className={`p-4 text-left border transition-colors ${
                      deliveryMethod === opt.id
                        ? 'border-[#FF4B13] bg-[#18181B]'
                        : 'border-[#27272A] bg-[#0B0B0D] hover:border-[#3F3F46]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#F4F4F4]">{opt.title}</span>
                      <span className="font-mono text-xs text-[#FF4B13]">{opt.cost}</span>
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] mt-1">{opt.eta}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-[#121214] border border-[#222226] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl uppercase tracking-wide text-[#F4F4F4]">
                  3. Payment Option
                </h2>
                <span className="text-[11px] font-mono text-[#A1A1AA] flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#D5F52B]" /> Tokenized · Zero Card Storage
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 text-left border transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-[#FF4B13] bg-[#18181B]'
                      : 'border-[#27272A] bg-[#0B0B0D]'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[#FF4B13] mb-2" />
                  <p className="text-xs font-semibold text-[#F4F4F4]">Visa / Mastercard</p>
                  <p className="text-[11px] text-[#A1A1AA] mt-0.5">Hosted secure gateway</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('ecocash')}
                  className={`p-4 text-left border transition-colors ${
                    paymentMethod === 'ecocash'
                      ? 'border-[#FF4B13] bg-[#18181B]'
                      : 'border-[#27272A] bg-[#0B0B0D]'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-[#FF4B13] mb-2" />
                  <p className="text-xs font-semibold text-[#F4F4F4]">EcoCash / Mobile Money</p>
                  <p className="text-[11px] text-[#A1A1AA] mt-0.5">Instant USSD push prompt</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 text-left border transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#FF4B13] bg-[#18181B]'
                      : 'border-[#27272A] bg-[#0B0B0D]'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#FF4B13] mb-2" />
                  <p className="text-xs font-semibold text-[#F4F4F4]">Cash on Delivery</p>
                  <p className="text-[11px] text-[#A1A1AA] mt-0.5">Pay courier upon arrival</p>
                </button>
              </div>

              {paymentMethod === 'card' && (
                <p className="text-xs text-[#A1A1AA] bg-[#0B0B0D] border border-[#27272A] p-3">
                  Your payment is authorized via compliant external gateway tokenization—Urban Archives never collects or stores raw card numbers.
                </p>
              )}
              {paymentMethod === 'ecocash' && (
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">EcoCash / Mobile Wallet Number *</label>
                  <input
                    type="tel"
                    value={mobileWalletPhone}
                    onChange={(e) => setMobileWalletPhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="w-full sm:w-72 px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4] focus:outline-none focus:border-[#FF4B13]"
                  />
                </div>
              )}
              {paymentMethod === 'cod' && (
                <p className="text-xs text-[#D5F52B] bg-[#0B0B0D] border border-[#27272A] p-3">
                  Cash on Delivery verified: total due upon courier arrival is{' '}
                  <span className="font-mono font-bold">{formatPrice(totalUsd, currency)}</span>. Orders over $150 qualify for free standard dispatch.
                </p>
              )}
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-[#121214] border border-[#222226] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-xl uppercase tracking-wide text-[#F4F4F4]">
              Order Summary
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {lineItems.map(({ product, size, quantity }) => (
                <div key={`${product.id}-${size}`} className="flex items-center gap-3 pb-3 border-b border-[#1E1E22]">
                  <div className="w-14 h-14 bg-[#18181B] shrink-0 overflow-hidden">
                    <SafeImage src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#F4F4F4] truncate">{product.name}</p>
                    <p className="text-[11px] font-mono text-[#A1A1AA]">
                      Size {size} · Qty {quantity}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#F4F4F4]">
                    {formatPrice(product.priceUsd * quantity, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#F4F4F4]">{formatPrice(subtotalUsd, currency)}</span>
              </div>
              {discountUsd > 0 && (
                <div className="flex justify-between text-[#D5F52B]">
                  <span>Discount ({upperPromo})</span>
                  <span className="font-mono tabular-nums">-{formatPrice(discountUsd, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-[#F4F4F4]">
                  {shippingUsd === 0 ? 'FREE' : formatPrice(shippingUsd, currency)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#F4F4F4] pt-3 border-t border-[#1E1E22]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#FF4B13]">{formatPrice(totalUsd, currency)}</span>
              </div>
            </div>

            {errorMsg && <p className="text-xs text-[#FF4B13] font-medium">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#FF4B13] hover:bg-[#ff612f] disabled:opacity-60 text-[#080808] font-display text-sm font-bold uppercase tracking-[0.14em] transition-colors"
            >
              {submitting ? 'Confirming Order...' : `Complete Order — ${formatPrice(totalUsd, currency)}`}
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
};
