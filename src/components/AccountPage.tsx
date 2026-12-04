import React, { useState } from 'react';
import { Heart, Package, Search, User } from 'lucide-react';
import { CurrencyCode, CustomerProfile, Order, OrderStatus, Product } from '../types/store';
import { formatPrice } from '../utils/currency';
import { ProductCard } from './ProductCard';

interface AccountPageProps {
  profile: CustomerProfile;
  onSaveProfile: (next: CustomerProfile) => void;
  orders: Order[];
  products: Product[];
  wishlist: string[];
  currency: CurrencyCode;
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

const ORDER_STEPS: OrderStatus[] = ['Confirmed', 'Packing', 'In Transit', 'Delivered'];

export const AccountPage: React.FC<AccountPageProps> = ({
  profile,
  onSaveProfile,
  orders,
  products,
  wishlist,
  currency,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'profile'>('orders');
  const [trackInput, setTrackInput] = useState('');
  const [draft, setDraft] = useState<CustomerProfile>(profile);
  const [savedMsg, setSavedMsg] = useState(false);

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));
  const filteredOrders = trackInput.trim()
    ? orders.filter((o) => o.id.toUpperCase().includes(trackInput.trim().toUpperCase()))
    : orders;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ ...draft, signedIn: true });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <main className="bg-[#0B0B0D] min-h-[75vh] py-10 lg:py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="pb-6 border-b border-[#1E1E22] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4B13]">
              Member Portal
            </p>
            <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#F4F4F4] mt-1">
              {profile.signedIn && profile.name ? `Welcome, ${profile.name}` : 'My Account & Orders'}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'orders' as const, label: `Orders (${orders.length})`, icon: Package },
              { id: 'wishlist' as const, label: `Wishlist (${wishlistedProducts.length})`, icon: Heart },
              { id: 'profile' as const, label: 'Profile', icon: User },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border transition-colors ${
                  tab === item.id
                    ? 'bg-[#F4F4F4] text-[#080808] border-[#F4F4F4]'
                    : 'bg-[#121214] text-[#A1A1AA] border-[#27272A] hover:text-[#F4F4F4]'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ORDERS & TRACKING */}
        {tab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#121214] border border-[#1E1E22] p-4">
              <p className="text-xs text-[#D4D4D8]">
                Track dispatch status in real time. Try searching sample order <span className="font-mono text-[#D5F52B]">UA-1042</span>.
              </p>
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#71717A]" />
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Lookup Order ID (e.g. UA-1042)"
                  className="px-3 py-2 bg-[#080808] border border-[#27272A] text-xs font-mono uppercase text-[#F4F4F4] placeholder-[#52525B] focus:outline-none focus:border-[#FF4B13]"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-[#121214] border border-[#1E1E22] p-10 text-center text-sm text-[#A1A1AA]">
                No orders found matching that ID.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const stepIdx = ORDER_STEPS.indexOf(order.status);
                  return (
                    <article key={order.id} className="bg-[#121214] border border-[#222226] p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1E1E22]">
                        <div>
                          <p className="font-mono text-sm font-bold text-[#F4F4F4]">
                            Order #{order.id}
                          </p>
                          <p className="text-xs text-[#A1A1AA] mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString()} · {order.city}, {order.country}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-mono text-xs uppercase px-2.5 py-1 bg-[#FF4B13]/15 text-[#FF4B13] border border-[#FF4B13]/40">
                            {order.status}
                          </span>
                          <p className="font-mono text-sm font-bold tabular-nums text-[#F4F4F4] mt-1.5">
                            {formatPrice(order.totalUsd, currency)}
                          </p>
                        </div>
                      </div>

                      {/* 4-Stage Fulfillment Bar */}
                      <div className="grid grid-cols-4 gap-2">
                        {ORDER_STEPS.map((st, idx) => (
                          <div key={st} className="space-y-1.5">
                            <div
                              className={`h-1.5 ${
                                idx <= stepIdx ? 'bg-[#FF4B13]' : 'bg-[#27272A]'
                              }`}
                            />
                            <p
                              className={`text-[11px] font-mono uppercase ${
                                idx <= stepIdx ? 'text-[#F4F4F4]' : 'text-[#71717A]'
                              }`}
                            >
                              {st}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2 pt-2">
                        {order.items.map((item) => (
                          <div key={`${item.productId}-${item.size}`} className="flex items-center justify-between text-xs text-[#D4D4D8]">
                            <span>
                              {item.name} ({item.size}) × {item.quantity}
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatPrice(item.unitPriceUsd * item.quantity, currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* WISHLIST */}
        {tab === 'wishlist' && (
          <div>
            {wishlistedProducts.length === 0 ? (
              <div className="bg-[#121214] border border-[#1E1E22] p-12 text-center space-y-2">
                <p className="font-display text-2xl uppercase text-[#F4F4F4]">No Saved Pieces Yet</p>
                <p className="text-xs text-[#A1A1AA]">Tap the heart icon on any drop to save it for later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {wishlistedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    isWishlisted={true}
                    onToggleWishlist={onToggleWishlist}
                    onOpenProduct={onOpenProduct}
                    onQuickAdd={onQuickAdd}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="max-w-xl bg-[#121214] border border-[#222226] p-6 space-y-4">
            <h2 className="font-display text-xl uppercase text-[#F4F4F4]">Customer Profile &amp; Saved Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A1A1AA] mb-1">Full Name</label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A1A1AA] mb-1">Email</label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A1A1AA] mb-1">Phone</label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A1A1AA] mb-1">City</label>
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#A1A1AA] mb-1">Default Street Address</label>
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                  className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#FF4B13] text-[#080808] font-display text-xs font-bold uppercase tracking-wider"
              >
                Save Account Details
              </button>
              {savedMsg && <span className="text-xs text-[#D5F52B]">Profile saved locally.</span>}
            </div>
          </form>
        )}
      </div>
    </main>
  );
};
