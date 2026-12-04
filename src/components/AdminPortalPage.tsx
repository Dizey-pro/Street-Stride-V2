import React, { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import {
  HOODIE_IMAGE,
  RETRO_SNEAKER_IMAGE,
  RUNNER_SNEAKER_IMAGE,
  TEE_CAP_IMAGE,
} from '../data/seedCatalog';
import { CurrencyCode, Order, OrderStatus, Product, ProductCategory } from '../types/store';
import { formatPrice } from '../utils/currency';

interface AdminPortalPageProps {
  products: Product[];
  orders: Order[];
  currency: CurrencyCode;
  onProductCreated: (product: Product) => void;
  onProductUpdated: (product: Product) => void;
  onOrderUpdated: (order: Order) => void;
}

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  products,
  orders,
  currency,
  onProductCreated,
  onProductUpdated,
  onOrderUpdated,
}) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Urban Archives');
  const [category, setCategory] = useState<ProductCategory>('Hoodies');
  const [colorway, setColorway] = useState('Obsidian Black');
  const [priceUsd, setPriceUsd] = useState(110);
  const [description, setDescription] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  const imageForCategory = (cat: ProductCategory): string => {
    if (cat === 'Sneakers') return RETRO_SNEAKER_IMAGE;
    if (cat === 'Hoodies') return HOODIE_IMAGE;
    if (cat === 'T-Shirts') return TEE_CAP_IMAGE;
    return RUNNER_SNEAKER_IMAGE;
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSavingNew(true);
    try {
      const sizes = category === 'Sneakers' ? ['US 8', 'US 9', 'US 10', 'US 11'] : category === 'Accessories' ? ['ONE SIZE'] : ['S', 'M', 'L', 'XL'];
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          brand,
          category,
          colorway,
          priceUsd: Number(priceUsd),
          description: description || 'Limited Urban Archives seasonal drop.',
          images: [imageForCategory(category)],
          sizes,
          isNew: true,
          isSale: false,
        }),
      });
      const data = await res.json();
      if (res.ok && data.product) {
        onProductCreated(data.product);
        setName('');
        setDescription('');
      }
    } finally {
      setSavingNew(false);
    }
  };

  const toggleProductFlag = async (p: Product, field: 'isNew' | 'isSale') => {
    const nextVal = !p[field];
    const payload: Partial<Product> = { [field]: nextVal };
    if (field === 'isSale' && nextVal && !p.compareAtUsd) {
      payload.compareAtUsd = Math.round(p.priceUsd * 1.35);
    }
    const res = await fetch(`/api/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      onProductUpdated(data.product);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      onOrderUpdated(data.order);
    }
  };

  const totalRevenueUsd = orders.reduce((s, o) => s + o.totalUsd, 0);

  return (
    <main className="bg-[#0B0B0D] min-h-[75vh] py-10 lg:py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="pb-6 border-b border-[#1E1E22] flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#D5F52B]">
              Store Operations Console
            </p>
            <h1 className="font-display text-4xl font-bold uppercase text-[#F4F4F4] mt-1">
              Inventory &amp; Order Management
            </h1>
          </div>
          <div className="flex items-center gap-6 font-mono text-xs">
            <div>
              <span className="text-[#71717A] block">Active SKUs</span>
              <span className="text-lg font-bold tabular-nums text-[#F4F4F4]">{products.length}</span>
            </div>
            <div>
              <span className="text-[#71717A] block">Total Orders</span>
              <span className="text-lg font-bold tabular-nums text-[#F4F4F4]">{orders.length}</span>
            </div>
            <div>
              <span className="text-[#71717A] block">Gross Sales</span>
              <span className="text-lg font-bold tabular-nums text-[#FF4B13]">
                {formatPrice(totalRevenueUsd, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Add Product Form */}
        <section className="bg-[#121214] border border-[#222226] p-6 space-y-4">
          <h2 className="font-display text-xl uppercase text-[#F4F4F4] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#FF4B13]" /> Add New Drop Product
          </h2>
          <form onSubmit={handleCreateProduct} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs text-[#A1A1AA] mb-1">Product Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tarmac Cargo Hoodie"
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              >
                <option value="Sneakers">Sneakers</option>
                <option value="Hoodies">Hoodies</option>
                <option value="T-Shirts">T-Shirts</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Colorway</label>
              <input
                type="text"
                value={colorway}
                onChange={(e) => setColorway(e.target.value)}
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Price (USD)</label>
              <input
                type="number"
                min={1}
                value={priceUsd}
                onChange={(e) => setPriceUsd(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm font-mono text-[#F4F4F4]"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-5">
              <label className="block text-xs text-[#A1A1AA] mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Material weight, fit profile, and construction notes..."
                className="w-full px-3 py-2 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              />
            </div>
            <button
              type="submit"
              disabled={savingNew}
              className="h-10 px-5 bg-[#FF4B13] hover:bg-[#ff612f] text-[#080808] font-display text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> {savingNew ? 'Saving...' : 'Publish'}
            </button>
          </form>
        </section>

        {/* Product Table */}
        <section className="bg-[#121214] border border-[#222226] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#18181B] text-[#A1A1AA] font-mono uppercase">
              <tr>
                <th className="p-3.5">SKU</th>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Total Stock</th>
                <th className="p-3.5">Flags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1E22]">
              {products.map((p) => {
                const totalStock = Object.values(p.stockBySize).reduce((a, b) => a + b, 0);
                return (
                  <tr key={p.id} className="hover:bg-[#161619]">
                    <td className="p-3.5 font-mono text-[#A1A1AA]">{p.sku}</td>
                    <td className="p-3.5 font-medium text-[#F4F4F4]">{p.name}</td>
                    <td className="p-3.5 text-[#A1A1AA]">{p.category}</td>
                    <td className="p-3.5 font-mono tabular-nums text-[#F4F4F4]">
                      {formatPrice(p.priceUsd, currency)}
                    </td>
                    <td className="p-3.5 font-mono tabular-nums text-[#D5F52B]">{totalStock}</td>
                    <td className="p-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleProductFlag(p, 'isNew')}
                        className={`px-2 py-1 font-mono text-[11px] border ${
                          p.isNew ? 'bg-[#D5F52B] text-[#080808] border-[#D5F52B] font-bold' : 'border-[#27272A] text-[#71717A]'
                        }`}
                      >
                        NEW
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleProductFlag(p, 'isSale')}
                        className={`px-2 py-1 font-mono text-[11px] border ${
                          p.isSale ? 'bg-[#FF4B13] text-[#080808] border-[#FF4B13] font-bold' : 'border-[#27272A] text-[#71717A]'
                        }`}
                      >
                        SALE
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Orders Management */}
        <section className="bg-[#121214] border border-[#222226] overflow-x-auto">
          <div className="p-4 border-b border-[#1E1E22]">
            <h2 className="font-display text-xl uppercase text-[#F4F4F4]">Customer Orders</h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#18181B] text-[#A1A1AA] font-mono uppercase">
              <tr>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Destination</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1E22]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#161619]">
                  <td className="p-3.5 font-mono font-bold text-[#F4F4F4]">{order.id}</td>
                  <td className="p-3.5 text-[#D4D4D8]">{order.customerName}</td>
                  <td className="p-3.5 text-[#A1A1AA]">
                    {order.city}, {order.country}
                  </td>
                  <td className="p-3.5 font-mono uppercase text-[#A1A1AA]">{order.paymentMethod}</td>
                  <td className="p-3.5 font-mono tabular-nums text-[#F4F4F4]">
                    {formatPrice(order.totalUsd, currency)}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="px-2.5 py-1.5 bg-[#080808] border border-[#27272A] text-xs font-mono text-[#F4F4F4]"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Packing">Packing</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
};
