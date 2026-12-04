/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AccountPage } from './components/AccountPage';
import { AdminPortalPage } from './components/AdminPortalPage';
import { CartDrawer } from './components/CartDrawer';
import { CatalogPage } from './components/CatalogPage';
import { CheckoutPage } from './components/CheckoutPage';
import { ContactPage, CulturePage } from './components/CultureAndContactPages';
import { Footer } from './components/Footer';
import { HomepageSections } from './components/HomepageSections';
import { Navbar } from './components/Navbar';
import { ProductDetailPage } from './components/ProductDetailPage';
import { SearchModal } from './components/SearchModal';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from './data/seedCatalog';
import {
  CartItem,
  CatalogFilterState,
  CurrencyCode,
  CustomerProfile,
  Order,
  PageView,
  Product,
  ProductCategory,
} from './types/store';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [view, setView] = useState<PageView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(INITIAL_PRODUCTS[0].id);

  const [currency, setCurrency] = useState<CurrencyCode>(() => loadLocal<CurrencyCode>('ua_currency', 'USD'));
  const [cart, setCart] = useState<CartItem[]>(() => loadLocal<CartItem[]>('ua_cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadLocal<string[]>('ua_wishlist', []));
  const [promoCode, setPromoCode] = useState<string>(() => loadLocal<string>('ua_promo', ''));
  const [profile, setProfile] = useState<CustomerProfile>(() =>
    loadLocal<CustomerProfile>('ua_profile', {
      name: '',
      email: '',
      phone: '',
      city: 'Harare',
      country: 'Zimbabwe',
      address: '',
      signedIn: false,
    })
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [filters, setFilters] = useState<CatalogFilterState>({
    category: 'All',
    collectionTag: 'all',
    brand: 'All',
    size: 'All',
    color: 'All',
    maxPriceUsd: 250,
    sortBy: 'newest',
    searchQuery: '',
  });

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length) setProducts(data.products);
      })
      .catch(() => {});

    fetch('/api/orders')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.orders)) setOrders(data.orders);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('ua_currency', JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('ua_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ua_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('ua_promo', JSON.stringify(promoCode));
  }, [promoCode]);

  useEffect(() => {
    localStorage.setItem('ua_profile', JSON.stringify(profile));
  }, [profile]);

  const navigate = (
    nextView: PageView,
    opts?: { category?: ProductCategory | 'All'; collectionTag?: 'all' | 'new' | 'sale' | 'brands' }
  ) => {
    if (opts) {
      setFilters((prev) => ({
        ...prev,
        category: opts.category ?? 'All',
        collectionTag: opts.collectionTag ?? 'all',
        brand: 'All',
        searchQuery: '',
      }));
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProduct = (productId: string) => {
    setSelectedProductId(productId);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product, size: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { productId: product.id, size, quantity }];
    });
    setCartOpen(true);
  };

  const updateCartQuantity = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (productId: string, size: string) => {
    setCart((prev) => prev.filter((item) => !(item.productId === productId && item.size === size)));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];
  const relatedProducts = products.filter(
    (p) => p.id !== selectedProduct.id && (p.category === selectedProduct.category || p.isNew)
  );
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-[#F4F4F4]">
      <Navbar
        currency={currency}
        onChangeCurrency={setCurrency}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        isSignedIn={profile.signedIn}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="flex-1">
        {view === 'home' && (
          <HomepageSections
            products={products}
            currency={currency}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onOpenProduct={openProduct}
            onQuickAdd={(p, sz) => addToCart(p, sz, 1)}
            onNavigate={navigate}
          />
        )}

        {view === 'catalog' && (
          <CatalogPage
            products={products}
            filters={filters}
            onChangeFilters={setFilters}
            currency={currency}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onOpenProduct={openProduct}
            onQuickAdd={(p, sz) => addToCart(p, sz, 1)}
          />
        )}

        {view === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            relatedProducts={relatedProducts}
            currency={currency}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            onToggleWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onBack={() => navigate('catalog')}
            onOpenProduct={openProduct}
            wishlist={wishlist}
            onQuickAdd={(p, sz) => addToCart(p, sz, 1)}
          />
        )}

        {view === 'checkout' && (
          <CheckoutPage
            cart={cart}
            products={products}
            currency={currency}
            promoCode={promoCode}
            profile={profile}
            onOrderCreated={(order, updatedProducts) => {
              setOrders((prev) => [order, ...prev]);
              if (Array.isArray(updatedProducts) && updatedProducts.length > 0) {
                setProducts(updatedProducts);
              }
              setCart([]);
              setPromoCode('');
            }}
            onBackToStore={() => navigate('catalog')}
            onGoToAccount={() => navigate('account')}
          />
        )}

        {view === 'account' && (
          <AccountPage
            profile={profile}
            onSaveProfile={setProfile}
            orders={orders}
            products={products}
            wishlist={wishlist}
            currency={currency}
            onToggleWishlist={toggleWishlist}
            onOpenProduct={openProduct}
            onQuickAdd={(p, sz) => addToCart(p, sz, 1)}
          />
        )}

        {view === 'culture' && (
          <CulturePage onShopDrops={() => navigate('catalog', { category: 'All', collectionTag: 'new' })} />
        )}

        {view === 'contact' && <ContactPage />}

        {view === 'admin' && (
          <AdminPortalPage
            products={products}
            orders={orders}
            currency={currency}
            onProductCreated={(created) => setProducts((prev) => [created, ...prev])}
            onProductUpdated={(updated) =>
              setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
            }
            onOrderUpdated={(updated) =>
              setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
            }
          />
        )}
      </div>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={products}
        currency={currency}
        promoCode={promoCode}
        onApplyPromo={setPromoCode}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeCartItem}
        onCheckout={() => {
          setCartOpen(false);
          navigate('checkout');
        }}
        onBrowseStore={() => navigate('catalog', { category: 'All', collectionTag: 'all' })}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        currency={currency}
        onOpenProduct={openProduct}
        onSearchCatalog={(q) => {
          setFilters((prev) => ({
            ...prev,
            category: 'All',
            collectionTag: 'all',
            searchQuery: q,
          }));
          setView('catalog');
        }}
      />
    </div>
  );
}
