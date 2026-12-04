import {
  AUTHORIZED_BRANDS,
  CUSTOMER_REVIEWS,
  HERO_LOOKS,
  IMAGES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from './data/catalogData.js';

const RATES = {
  USD: { symbol: '$', rate: 1 },
  ZAR: { symbol: 'R', rate: 18.2 },
  GBP: { symbol: '£', rate: 0.79 },
};

const ORDER_STEPS = ['Confirmed', 'Packing', 'In Transit', 'Delivered'];

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(amountUsd) {
  const cfg = RATES[state.currency] || RATES.USD;
  return `${cfg.symbol}${Math.round(amountUsd * cfg.rate).toLocaleString('en-US')}`;
}

function normalizeImgPath(p) {
  return typeof p === 'string' && p.startsWith('/src/assets/') ? `.${p}` : p;
}

function normalizeProducts(list) {
  return (list || []).map((p) => ({
    ...p,
    images: Array.isArray(p.images) ? p.images.map(normalizeImgPath) : [IMAGES.hoodie],
  }));
}

const state = {
  products: normalizeProducts(loadLocal('ua_products', INITIAL_PRODUCTS)),
  orders: loadLocal('ua_orders', INITIAL_ORDERS),
  view: 'home',
  selectedProductId: INITIAL_PRODUCTS[0].id,
  pdpImageIdx: 0,
  pdpSelectedSize: INITIAL_PRODUCTS[0].sizes[0],
  pdpQuantity: 1,
  pdpAddedFeedback: false,
  heroSlide: 0,
  arrivalsPage: 0,
  accountTab: 'orders',
  trackOrderQuery: '',
  confirmedOrder: null,
  currency: loadLocal('ua_currency', 'USD'),
  cart: loadLocal('ua_cart', []),
  wishlist: loadLocal('ua_wishlist', []),
  promoCode: loadLocal('ua_promo', ''),
  profile: loadLocal('ua_profile', {
    name: '',
    email: '',
    phone: '',
    city: 'Harare',
    country: 'Zimbabwe',
    address: '',
    signedIn: false,
  }),
  filters: {
    category: 'All',
    collectionTag: 'all',
    brand: 'All',
    size: 'All',
    color: 'All',
    maxPriceUsd: 250,
    sortBy: 'newest',
    searchQuery: '',
  },
  checkoutForm: {
    deliveryMethod: 'standard',
    paymentMethod: 'card',
  },
};

const appMain = document.getElementById('app-main');
const cartDrawerRoot = document.getElementById('cart-drawer-root');
const cartDrawerPanel = document.getElementById('cart-drawer-panel');
const searchModalRoot = document.getElementById('search-modal-root');
const searchModalPanel = document.getElementById('search-modal-panel');
const policyModalRoot = document.getElementById('policy-modal-root');
const mobileDrawer = document.getElementById('mobile-drawer');

function cloneFilters(f) {
  return { ...f };
}

function makeSnapshot() {
  return {
    view: state.view,
    selectedProductId: state.selectedProductId,
    pdpImageIdx: state.pdpImageIdx,
    pdpSelectedSize: state.pdpSelectedSize,
    accountTab: state.accountTab,
    filters: cloneFilters(state.filters),
  };
}

function restoreSnapshot(snap) {
  if (!snap) return;
  state.view = snap.view || 'home';
  state.selectedProductId = snap.selectedProductId || INITIAL_PRODUCTS[0].id;
  state.pdpImageIdx = snap.pdpImageIdx || 0;
  state.pdpSelectedSize = snap.pdpSelectedSize || INITIAL_PRODUCTS[0].sizes[0];
  state.accountTab = snap.accountTab || 'orders';
  if (snap.filters) state.filters = cloneFilters(snap.filters);
  if (state.view !== 'checkout') state.confirmedOrder = null;
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('app-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 2400);
}

function updateHeaderCounts() {
  const cartCount = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartLabel = document.getElementById('cart-count-label');
  if (cartLabel) cartLabel.textContent = `(${cartCount})`;

  const wishlistBadge = document.getElementById('wishlist-badge');
  if (wishlistBadge) {
    wishlistBadge.textContent = String(state.wishlist.length);
    wishlistBadge.classList.toggle('hidden', state.wishlist.length === 0);
  }

  const currencySelect = document.getElementById('currency-select');
  if (currencySelect) currencySelect.value = state.currency;

  document.querySelectorAll('.nav-links .nav-link').forEach((btn) => {
    const nav = btn.getAttribute('data-nav');
    const cat = btn.getAttribute('data-cat');
    const tag = btn.getAttribute('data-tag');
    let isActive = false;
    if (nav === 'home' && state.view === 'home') {
      isActive = true;
    } else if (nav === 'catalog' && state.view === 'catalog') {
      if (tag === 'sale' && state.filters.collectionTag === 'sale') isActive = true;
      else if (tag === 'new' && state.filters.collectionTag === 'new' && state.filters.category === 'All') isActive = true;
      else if (cat && cat !== 'All' && state.filters.category === cat && state.filters.collectionTag === 'all') isActive = true;
    }
    btn.classList.toggle('active', isActive);
  });
}

function navigate(view, opts = null, push = true) {
  if (opts) {
    state.filters.category = opts.category || 'All';
    state.filters.collectionTag = opts.collectionTag || 'all';
    state.filters.brand = 'All';
    state.filters.searchQuery = '';
  }
  if (view !== 'checkout') {
    state.confirmedOrder = null;
  }
  state.view = view;
  mobileDrawer?.classList.add('hidden');
  document.getElementById('mobile-menu-toggle')?.setAttribute('aria-expanded', 'false');

  if (push && window.history && window.history.pushState) {
    const snap = makeSnapshot();
    try {
      window.history.pushState({ ssPage: true, snapshot: snap }, '', `#${view}`);
    } catch {
      // ignore if restricted
    }
  }

  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goBack() {
  if (!cartDrawerRoot.classList.contains('hidden')) {
    closeCartDrawer();
    return;
  }
  if (!searchModalRoot.classList.contains('hidden')) {
    searchModalRoot.classList.add('hidden');
    return;
  }
  if (!policyModalRoot.classList.contains('hidden')) {
    policyModalRoot.classList.add('hidden');
    return;
  }
  if (window.history.length > 1) {
    window.history.back();
  } else {
    navigate('home');
  }
}

function openProduct(productId) {
  const product = state.products.find((p) => p.id === productId) || state.products[0];
  state.selectedProductId = product.id;
  state.pdpImageIdx = 0;
  state.pdpSelectedSize = product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0];
  state.pdpQuantity = 1;
  state.pdpAddedFeedback = false;
  navigate('product');
}

function addToCart(productId, size, quantity = 1) {
  const idx = state.cart.findIndex((i) => i.productId === productId && i.size === size);
  if (idx >= 0) {
    state.cart[idx].quantity += quantity;
  } else {
    state.cart.push({ productId, size, quantity });
  }
  saveLocal('ua_cart', state.cart);
  updateHeaderCounts();
  openCartDrawer();
}

function toggleWishlist(productId) {
  if (state.wishlist.includes(productId)) {
    state.wishlist = state.wishlist.filter((id) => id !== productId);
  } else {
    state.wishlist.push(productId);
  }
  saveLocal('ua_wishlist', state.wishlist);
  updateHeaderCounts();
  render();
}

function renderProductCard(product) {
  const isWishlisted = state.wishlist.includes(product.id);
  const secondaryImage = product.images[1] || product.images[0];
  const discountPct =
    product.compareAtUsd && product.compareAtUsd > product.priceUsd
      ? Math.round(((product.compareAtUsd - product.priceUsd) / product.compareAtUsd) * 100)
      : 0;

  const badgeHtml =
    product.isSale && discountPct > 0
      ? `<span class="product-tag sale">-${discountPct}%</span>`
      : product.isNew
        ? `<span class="product-tag new">NEW</span>`
        : '';

  const sizeButtons = product.sizes
    .map((sz) => {
      const stock = product.stockBySize[sz] ?? 0;
      return `<button type="button" class="quick-size-btn" data-quick-size="${escapeHtml(sz)}" data-product-id="${escapeHtml(product.id)}" ${stock <= 0 ? 'disabled' : ''}>${escapeHtml(sz)}</button>`;
    })
    .join('');

  return `
    <article class="product-card" data-card-id="${escapeHtml(product.id)}">
      <div class="product-card-media">
        <button type="button" data-open-product="${escapeHtml(product.id)}" aria-label="View ${escapeHtml(product.name)}" style="width:100%;height:100%;display:block;">
          <img src="${escapeHtml(product.images[0])}" alt="${escapeHtml(product.name)} in ${escapeHtml(product.colorway)}" loading="lazy" />
          ${secondaryImage ? `<img src="${escapeHtml(secondaryImage)}" alt="${escapeHtml(product.name)} alternate view" class="product-img-secondary" loading="lazy" />` : ''}
        </button>
        ${badgeHtml}
        <button type="button" class="wishlist-btn ${isWishlisted ? 'saved' : ''}" data-toggle-wishlist="${escapeHtml(product.id)}" aria-label="Toggle wishlist for ${escapeHtml(product.name)}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWishlisted ? '#FF4B13' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
          </svg>
        </button>
        <div class="quick-add-bar" id="quick-bar-${escapeHtml(product.id)}">
          ${
            product.sizes.length === 1
              ? `<button type="button" class="quick-add-trigger" data-quick-size="${escapeHtml(product.sizes[0])}" data-product-id="${escapeHtml(product.id)}">+ Quick Add</button>`
              : `<button type="button" class="quick-add-trigger" data-expand-sizes="${escapeHtml(product.id)}">+ Select Size</button>
                 <div class="quick-size-list hidden" id="quick-sizes-${escapeHtml(product.id)}">${sizeButtons}</div>`
          }
        </div>
      </div>
      <div class="product-card-body">
        <div>
          <div class="product-meta-line">${escapeHtml(product.category)} &middot; ${escapeHtml(product.colorway)}</div>
          <button type="button" class="product-title-btn" data-open-product="${escapeHtml(product.id)}">${escapeHtml(product.name)}</button>
        </div>
        <div class="price-row">
          <span class="price-current">${formatPrice(product.priceUsd)}</span>
          ${product.compareAtUsd && product.compareAtUsd > product.priceUsd ? `<span class="price-compare">${formatPrice(product.compareAtUsd)}</span>` : ''}
        </div>
      </div>
    </article>
  `;
}

function renderHome() {
  const activeLook = HERO_LOOKS[state.heroSlide] || HERO_LOOKS[0];
  const featured = state.products.find((p) => p.id === activeLook.productId) || state.products[0];

  const newPool = state.products.filter((p) => p.isNew);
  const displayPool = newPool.length >= 6 ? newPool : state.products;
  const pageSize = 6;
  const maxPage = Math.max(0, Math.ceil(displayPool.length / pageSize) - 1);
  if (state.arrivalsPage > maxPage) state.arrivalsPage = maxPage;
  const visibleArrivals = displayPool.slice(state.arrivalsPage * pageSize, state.arrivalsPage * pageSize + pageSize);

  const categories = [
    { title: 'Sneakers', image: IMAGES.retroSneaker, count: `${state.products.filter((p) => p.category === 'Sneakers').length} Silhouettes` },
    { title: 'Hoodies', image: IMAGES.hoodie, count: `${state.products.filter((p) => p.category === 'Hoodies').length} Heavyweight Cuts` },
    { title: 'Accessories', image: IMAGES.runnerSneaker, count: `${state.products.filter((p) => p.category === 'Accessories').length} Carry & Slides` },
    { title: 'T-Shirts', image: IMAGES.teeCap, count: `${state.products.filter((p) => p.category === 'T-Shirts').length} 300GSM Tees` },
  ];

  return `
    <main>
      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy-col">
              <div>
                <p class="eyebrow-lime">Own The Streets &middot; Drop 04</p>
                <h1 class="hero-title">Built For <span class="accent">Movement</span></h1>
                <p class="hero-subtitle">Exclusive sneakers and heavyweight streetwear engineered for the culture. For the bold. For you.</p>
                <div class="hero-cta-row">
                  <button type="button" class="btn-primary" data-nav="catalog" data-cat="All" data-tag="new">Shop New Arrivals</button>
                  <button type="button" class="btn-secondary" data-nav="culture">Explore Looks</button>
                </div>
              </div>
              <div class="hero-slide-bar">
                <div class="slide-btn-group">
                  ${HERO_LOOKS.map(
                    (l, idx) =>
                      `<button type="button" class="slide-btn ${state.heroSlide === idx ? 'active' : ''}" data-hero-slide="${idx}">Look ${l.index}</button>`
                  ).join('')}
                </div>
                <span class="mono tabular-nums" style="font-size:12px;color:#71717A;">${activeLook.index} / 03</span>
              </div>
            </div>

            <div class="hero-media-col">
              <img src="${escapeHtml(activeLook.image)}" alt="${escapeHtml(activeLook.title)}" class="hero-media-img" />
              <div class="scrim-bottom"></div>
              ${
                featured
                  ? `<div class="hero-featured-overlay">
                      <div>
                        <p class="featured-kicker">Featured Piece</p>
                        <p class="featured-name">${escapeHtml(featured.name)}</p>
                        <p class="featured-meta">${escapeHtml(featured.colorway)} &middot; <span class="mono tabular-nums">${formatPrice(featured.priceUsd)}</span></p>
                      </div>
                      <button type="button" class="btn-chalk-sm" data-open-product="${escapeHtml(featured.id)}">Shop Piece</button>
                    </div>`
                  : ''
              }
            </div>
          </div>

          <div class="trust-strip">
            <div class="trust-item"><span class="trust-dot">&bull;</span><span>100% Authenticity Verified on Every Release</span></div>
            <div class="trust-item"><span class="trust-dot">&bull;</span><span>30-Day Unworn Size Exchange &amp; Easy Returns</span></div>
            <div class="trust-item"><span class="trust-dot">&bull;</span><span>Tracked Courier Dispatch &amp; Encrypted Checkout</span></div>
          </div>
        </div>
      </section>

      <section class="section-chalk">
        <div class="container">
          <div class="section-header-row">
            <div>
              <p class="section-kicker-dark">Curated Divisions</p>
              <h2 class="section-title-dark">Shop By Category</h2>
            </div>
            <button type="button" class="link-arrow-dark" data-nav="catalog" data-cat="All" data-tag="all">Browse Full Store &rarr;</button>
          </div>
          <div class="category-grid">
            ${categories
              .map(
                (cat) => `
              <button type="button" class="category-card" data-nav="catalog" data-cat="${escapeHtml(cat.title)}" data-tag="all">
                <img src="${escapeHtml(cat.image)}" alt="${escapeHtml(cat.title)} collection" loading="lazy" />
                <div class="scrim-bottom"></div>
                <div class="category-card-content">
                  <div>
                    <p class="category-count">${escapeHtml(cat.count)}</p>
                    <h3 class="category-name">${escapeHtml(cat.title)}</h3>
                  </div>
                  <span class="category-cta">Shop Now &rarr;</span>
                </div>
              </button>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="section-dark">
        <div class="container">
          <div class="section-header-row">
            <div>
              <p class="eyebrow-lime" style="margin-bottom:4px;">Weekly Rotation</p>
              <h2 class="section-title-light">New Arrivals</h2>
            </div>
            <div class="arrivals-controls">
              ${
                maxPage > 0
                  ? `<button type="button" class="arrow-btn" id="arrivals-prev" ${state.arrivalsPage === 0 ? 'disabled' : ''} aria-label="Previous new arrivals">&larr;</button>
                     <button type="button" class="arrow-btn" id="arrivals-next" ${state.arrivalsPage >= maxPage ? 'disabled' : ''} aria-label="Next new arrivals">&rarr;</button>`
                  : ''
              }
              <button type="button" class="link-arrow-light" data-nav="catalog" data-cat="All" data-tag="new">View All &rarr;</button>
            </div>
          </div>
          <div class="products-grid-6">
            ${visibleArrivals.map(renderProductCard).join('')}
          </div>
        </div>
      </section>

      <section class="sale-banner">
        <div class="container sale-banner-inner">
          <div>
            <p class="mono" style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.2em;margin:0;">Limited Time Archive Release</p>
            <h2 class="sale-title">Up To 40% Off</h2>
            <p class="sale-sub">On Select Archive Footwear, Heavyweight Hoodies &amp; Utility Gear</p>
          </div>
          <button type="button" class="btn-dark" data-nav="catalog" data-cat="All" data-tag="sale">Shop The Sale</button>
        </div>
      </section>

      <section class="culture-section">
        <div class="container culture-grid">
          <div class="culture-copy">
            <p class="eyebrow-orange">Brand Manifesto</p>
            <h2 class="culture-title">More Than A Brand. It&apos;s A Culture.</h2>
            <p class="culture-body">
              Born between concrete blocks and late-night studio sessions, Street Strides builds utilitarian footwear and 520gsm silhouettes meant to outlast trends. No artificial scarcity games—just honest heavyweight craft for the people shaping the city.
            </p>
            <div class="hero-cta-row">
              <button type="button" class="btn-primary" data-nav="account">Join The Block</button>
              <button type="button" class="btn-secondary" data-nav="culture">Our Story</button>
            </div>
          </div>

          <div class="culture-gallery">
            <div class="aspect-16-9">
              <img src="${escapeHtml(IMAGES.culture)}" alt="Street Strides editorial crew" loading="lazy" />
            </div>
            <div class="two-col-grid">
              <div class="aspect-16-9">
                <img src="${escapeHtml(IMAGES.retroSneaker)}" alt="Apex Sculpt High-Top studio detail" loading="lazy" />
              </div>
              <div class="aspect-16-9">
                <img src="${escapeHtml(IMAGES.teeCap)}" alt="Heavyweight tee and structured cap flat-lay" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section-chalk">
        <div class="container">
          <div class="section-header-row">
            <div>
              <p class="section-kicker-dark">Community Feedback</p>
              <h2 class="section-title-dark">Worn On Concrete</h2>
            </div>
          </div>
          <div class="reviews-grid">
            ${CUSTOMER_REVIEWS.map(
              (r) => `
              <article class="review-card">
                <div>
                  <div class="review-stars" aria-label="${r.rating} out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                  <p class="review-quote">&ldquo;${escapeHtml(r.quote)}&rdquo;</p>
                </div>
                <div class="review-author">
                  <p class="review-name">${escapeHtml(r.name)}</p>
                  <p class="review-item">${escapeHtml(r.location)} &middot; ${escapeHtml(r.purchasedItem)}</p>
                </div>
              </article>`
            ).join('')}
          </div>

          <div class="brands-strip">
            <p class="brands-strip-title">Authorized Divisions &amp; Stocked Labels</p>
            <div class="brands-grid">
              ${AUTHORIZED_BRANDS.map(
                (b) => `
                <button type="button" class="brand-tile" data-nav="catalog" data-cat="All" data-tag="brands">
                  <p class="brand-tile-name">${escapeHtml(b.name)}</p>
                  <p class="brand-tile-origin">${escapeHtml(b.origin)}</p>
                </button>`
              ).join('')}
            </div>
          </div>
        </div>
      </section>
    </main>
  `;
}

function getFilteredProducts() {
  const f = state.filters;
  return state.products
    .filter((p) => {
      if (f.collectionTag === 'new' && !p.isNew) return false;
      if (f.collectionTag === 'sale' && !p.isSale) return false;
      if (f.category !== 'All' && p.category !== f.category) return false;
      if (f.brand !== 'All' && p.brand !== f.brand) return false;
      if (f.color !== 'All' && p.colorFamily !== f.color) return false;
      if (f.size !== 'All' && !p.sizes.includes(f.size)) return false;
      if (p.priceUsd > f.maxPriceUsd) return false;
      if (f.searchQuery.trim()) {
        const q = f.searchQuery.toLowerCase();
        const hay = `${p.name} ${p.brand} ${p.category} ${p.colorway} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (f.sortBy === 'price-asc') return a.priceUsd - b.priceUsd;
      if (f.sortBy === 'price-desc') return b.priceUsd - a.priceUsd;
      if (f.sortBy === 'popular') return b.popularity - a.popularity;
      return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    });
}

function renderCatalog() {
  const f = state.filters;
  const filtered = getFilteredProducts();
  const title =
    f.collectionTag === 'sale'
      ? 'Archive Sale — Up to 40% Off'
      : f.collectionTag === 'new'
        ? 'New Arrivals'
        : f.collectionTag === 'brands'
          ? 'Authorized House Divisions'
          : f.category === 'All'
            ? 'All Collections'
            : f.category;

  const categories = ['All', 'Sneakers', 'Hoodies', 'T-Shirts', 'Accessories'];
  const brands = ['All', 'Street Strides', 'Apex Footwear', 'Concrete Studio', 'District Lab'];
  const colors = ['All', 'Black', 'Grey', 'Bone', 'Orange'];
  const sizes = ['All', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12', 'S', 'M', 'L', 'XL', 'XXL', 'ONE SIZE'];

  return `
    <main class="page-section">
      <div class="container">
        <div class="page-header">
          <div>
            <p class="eyebrow-orange">Street Strides Storefront</p>
            <h1 class="page-title">${escapeHtml(title)}</h1>
            <p class="page-subtitle">Engineered urban footwear, enzyme-washed cotton fleece, and everyday technical carry.</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="mono tabular-nums" style="font-size:12px;color:#A1A1AA;">${filtered.length} Products</span>
            <select id="catalog-sort" class="select-dark" style="width:auto;" aria-label="Sort products">
              <option value="newest" ${f.sortBy === 'newest' ? 'selected' : ''}>Sort: Newest Drop</option>
              <option value="popular" ${f.sortBy === 'popular' ? 'selected' : ''}>Sort: Popularity</option>
              <option value="price-asc" ${f.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-desc" ${f.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>
        </div>

        <div class="catalog-toolbar">
          <div class="tab-group">
            ${categories
              .map(
                (c) => `<button type="button" class="tab-btn ${f.category === c ? 'active' : ''}" data-filter-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
              )
              .join('')}
          </div>
          <div class="tab-group">
            <button type="button" class="tab-btn ${f.collectionTag === 'all' ? 'active-lime' : ''}" data-filter-tag="all">All Releases</button>
            <button type="button" class="tab-btn ${f.collectionTag === 'new' ? 'active-lime' : ''}" data-filter-tag="new">New Only</button>
            <button type="button" class="tab-btn ${f.collectionTag === 'sale' ? 'active-orange' : ''}" data-filter-tag="sale">On Sale</button>
          </div>
        </div>

        <div class="catalog-layout">
          <aside class="filter-panel">
            <div class="filter-panel-head">
              <span>Filters</span>
              <button type="button" id="reset-filters-btn" class="text-link-xs">Reset</button>
            </div>
            <div>
              <label class="filter-label" for="filter-keyword">Keyword</label>
              <input id="filter-keyword" type="text" class="input-dark" value="${escapeHtml(f.searchQuery)}" placeholder="Search model, colorway..." />
            </div>
            <div>
              <label class="filter-label" for="filter-brand">Division / Brand</label>
              <select id="filter-brand" class="select-dark">
                ${brands.map((b) => `<option value="${escapeHtml(b)}" ${f.brand === b ? 'selected' : ''}>${b === 'All' ? 'All Divisions' : escapeHtml(b)}</option>`).join('')}
              </select>
            </div>
            <div>
              <span class="filter-label">Color Family</span>
              <div class="chip-grid">
                ${colors.map((c) => `<button type="button" class="filter-chip ${f.color === c ? 'active' : ''}" data-filter-color="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
              </div>
            </div>
            <div>
              <span class="filter-label">Size</span>
              <div class="size-grid-3">
                ${sizes.map((s) => `<button type="button" class="filter-chip ${f.size === s ? 'active-light' : ''}" data-filter-size="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}
              </div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;" class="filter-label">
                <span>Max Price</span>
                <span class="tabular-nums" style="color:#F4F4F4;">${formatPrice(f.maxPriceUsd)}</span>
              </div>
              <input id="filter-max-price" type="range" min="40" max="250" step="5" value="${f.maxPriceUsd}" style="width:100%;accent-color:#FF4B13;" />
            </div>
          </aside>

          <div>
            ${
              filtered.length === 0
                ? `<div class="panel-box" style="text-align:center;padding:48px 24px;">
                    <h2 style="font-family:var(--font-display);font-size:24px;text-transform:uppercase;">No Pieces Match Your Filters</h2>
                    <p style="font-size:13px;color:#A1A1AA;margin:8px 0 20px;">Try widening your size, color family, or price ceiling.</p>
                    <button type="button" id="empty-reset-btn" class="btn-primary">Clear All Filters</button>
                  </div>`
                : `<div class="products-grid-3">${filtered.map(renderProductCard).join('')}</div>`
            }
          </div>
        </div>
      </div>
    </main>
  `;
}

function renderProductDetail() {
  const product = state.products.find((p) => p.id === state.selectedProductId) || state.products[0];
  const isWishlisted = state.wishlist.includes(product.id);
  const maxStock = product.stockBySize[state.pdpSelectedSize] ?? 0;
  const related = state.products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.isNew))
    .slice(0, 4);

  return `
    <main class="page-section">
      <div class="container">
        <button type="button" data-nav="catalog" class="text-link-xs mono" style="text-transform:uppercase;margin-bottom:20px;display:inline-block;">
          &larr; Back to Collection
        </button>

        <div class="pdp-grid">
          <div class="pdp-gallery">
            <div class="pdp-main-img">
              <img src="${escapeHtml(product.images[state.pdpImageIdx] || product.images[0])}" alt="${escapeHtml(product.name)}" />
            </div>
            <div class="pdp-thumbs">
              ${product.images
                .map(
                  (img, idx) => `
                <button type="button" class="pdp-thumb-btn ${state.pdpImageIdx === idx ? 'active' : ''}" data-pdp-img="${idx}">
                  <img src="${escapeHtml(img)}" alt="${escapeHtml(product.name)} angle ${idx + 1}" />
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="panel-box" style="display:flex;flex-direction:column;gap:20px;">
            <div>
              <p class="mono" style="font-size:11px;text-transform:uppercase;color:#A1A1AA;margin:0;">
                ${escapeHtml(product.brand)} &middot; ${escapeHtml(product.sku)}
              </p>
              <h1 style="font-family:var(--font-display);font-size:34px;text-transform:uppercase;margin:8px 0 4px;">${escapeHtml(product.name)}</h1>
              <p style="font-size:13px;color:#A1A1AA;margin:0;">${escapeHtml(product.colorway)}</p>
              <div class="price-row" style="margin-top:14px;">
                <span class="mono tabular-nums" style="font-size:24px;font-weight:700;">${formatPrice(product.priceUsd)}</span>
                ${product.compareAtUsd && product.compareAtUsd > product.priceUsd ? `<span class="price-compare">${formatPrice(product.compareAtUsd)}</span>` : ''}
              </div>
            </div>

            <p style="font-size:14px;color:#D4D4D8;margin:0;line-height:1.6;">${escapeHtml(product.description)}</p>

            <div style="border-top:1px solid #1E1E22;padding-top:16px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;">
                <span class="mono" style="color:#A1A1AA;text-transform:uppercase;">Select Size</span>
                <span class="mono tabular-nums" style="color:#D5F52B;">${maxStock > 0 ? `${maxStock} in stock` : 'Sold out'}</span>
              </div>
              <div class="pdp-size-grid">
                ${product.sizes
                  .map((sz) => {
                    const stock = product.stockBySize[sz] ?? 0;
                    return `<button type="button" class="pdp-size-btn ${state.pdpSelectedSize === sz ? 'active' : ''}" data-pdp-size="${escapeHtml(sz)}" ${stock <= 0 ? 'disabled' : ''}>${escapeHtml(sz)}</button>`;
                  })
                  .join('')}
              </div>
            </div>

            <div style="display:flex;gap:12px;align-items:center;">
              <div class="qty-stepper">
                <button type="button" id="pdp-qty-minus" aria-label="Decrease quantity">&minus;</button>
                <span class="tabular-nums">${state.pdpQuantity}</span>
                <button type="button" id="pdp-qty-plus" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" id="pdp-add-btn" class="btn-primary" style="flex:1;height:48px;" ${maxStock <= 0 ? 'disabled' : ''}>
                ${state.pdpAddedFeedback ? 'Added to Bag' : maxStock <= 0 ? 'Out of Stock' : `Add to Bag — ${formatPrice(product.priceUsd * state.pdpQuantity)}`}
              </button>
            </div>

            <button type="button" class="btn-secondary" style="width:100%;padding:12px;" data-toggle-wishlist="${escapeHtml(product.id)}">
              ${isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>

            <div style="border-top:1px solid #1E1E22;padding-top:16px;">
              <p class="mono" style="font-size:11px;text-transform:uppercase;color:#A1A1AA;margin:0 0 8px;">Construction &amp; Materials</p>
              <ul style="margin:0;padding-left:18px;font-size:12px;color:#D4D4D8;line-height:1.7;">
                ${product.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>

        ${
          related.length > 0
            ? `<section style="margin-top:64px;padding-top:44px;border-top:1px solid #1E1E22;">
                <h2 class="section-title-light" style="margin-bottom:24px;">Pair With From The Drop</h2>
                <div class="products-grid-4">${related.map(renderProductCard).join('')}</div>
              </section>`
            : ''
        }
      </div>
    </main>
  `;
}

function getCartMetrics() {
  const lineItems = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean);
  const subtotalUsd = lineItems.reduce((s, l) => s + l.product.priceUsd * l.quantity, 0);
  const promoUpper = (state.promoCode || '').trim().toUpperCase();
  const discountUsd =
    promoUpper === 'BLOCK15'
      ? Math.round(subtotalUsd * 0.15)
      : promoUpper === 'ARCHIVE10'
        ? Math.round(subtotalUsd * 0.1)
        : 0;
  const afterDiscount = Math.max(0, subtotalUsd - discountUsd);
  return { lineItems, subtotalUsd, promoUpper, discountUsd, afterDiscount };
}

function renderCartDrawer() {
  const { lineItems, subtotalUsd, promoUpper, discountUsd, afterDiscount } = getCartMetrics();
  const count = lineItems.reduce((s, l) => s + l.quantity, 0);
  const remaining = Math.max(0, 150 - afterDiscount);
  const pct = Math.min(100, Math.round((afterDiscount / 150) * 100));

  cartDrawerPanel.innerHTML = `
    <div class="drawer-head">
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0;">Your Bag (${count})</h2>
      <button type="button" id="close-cart-btn" class="icon-btn" aria-label="Close bag">&times;</button>
    </div>

    <div class="shipping-meter">
      <p style="font-size:12px;color:#D4D4D8;margin:0;">
        ${remaining === 0 ? 'You unlocked complimentary standard shipping.' : `Add ${formatPrice(remaining)} more for complimentary shipping.`}
      </p>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
    </div>

    <div class="drawer-items">
      ${
        lineItems.length === 0
          ? `<div style="text-align:center;padding:56px 12px;">
              <p style="font-family:var(--font-display);font-size:22px;text-transform:uppercase;margin:0 0 8px;">Your Bag Is Empty</p>
              <p style="font-size:12px;color:#A1A1AA;margin:0 0 20px;">Explore new drops across sneakers, 520gsm hoodies, and carry.</p>
              <button type="button" id="drawer-browse-btn" class="btn-primary">Continue Shopping</button>
            </div>`
          : lineItems
              .map(
                ({ product, size, quantity }) => `
              <div class="cart-item-row">
                <div class="cart-item-thumb">
                  <img src="${escapeHtml(product.images[0])}" alt="${escapeHtml(product.name)}" />
                </div>
                <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;">
                  <div style="display:flex;justify-content:space-between;gap:8px;">
                    <div style="min-width:0;">
                      <p style="font-size:13px;font-weight:600;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(product.name)}</p>
                      <p class="mono" style="font-size:11px;color:#A1A1AA;margin:2px 0 0;">${escapeHtml(product.colorway)} &middot; ${escapeHtml(size)}</p>
                    </div>
                    <button type="button" class="text-link-xs" data-remove-cart="${escapeHtml(product.id)}|${escapeHtml(size)}">Remove</button>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                    <div class="qty-stepper" style="height:30px;">
                      <button type="button" style="width:28px;" data-cart-delta="-1" data-cart-key="${escapeHtml(product.id)}|${escapeHtml(size)}">&minus;</button>
                      <span class="tabular-nums" style="width:28px;font-size:12px;">${quantity}</span>
                      <button type="button" style="width:28px;" data-cart-delta="1" data-cart-key="${escapeHtml(product.id)}|${escapeHtml(size)}">+</button>
                    </div>
                    <span class="mono tabular-nums" style="font-size:13px;font-weight:600;">${formatPrice(product.priceUsd * quantity)}</span>
                  </div>
                </div>
              </div>`
              )
              .join('')
      }
    </div>

    ${
      lineItems.length > 0
        ? `<div class="drawer-footer">
            <form id="promo-form" style="display:flex;gap:8px;">
              <input id="promo-input" type="text" class="input-dark mono" value="${escapeHtml(state.promoCode)}" placeholder="Promo code (try BLOCK15)" style="text-transform:uppercase;" />
              <button type="submit" class="btn-secondary" style="padding:8px 14px;font-size:12px;">Apply</button>
            </form>
            <div style="font-size:12px;display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;color:#A1A1AA;">
                <span>Subtotal</span><span class="mono tabular-nums" style="color:#F4F4F4;">${formatPrice(subtotalUsd)}</span>
              </div>
              ${
                discountUsd > 0
                  ? `<div style="display:flex;justify-content:space-between;color:#D5F52B;">
                      <span>Promo (${escapeHtml(promoUpper)})</span><span class="mono tabular-nums">-${formatPrice(discountUsd)}</span>
                    </div>`
                  : ''
              }
              <div style="display:flex;justify-content:space-between;color:#A1A1AA;">
                <span>Estimated Standard Shipping</span><span class="mono tabular-nums" style="color:#F4F4F4;">${remaining === 0 ? 'FREE' : formatPrice(14)}</span>
              </div>
            </div>
            <button type="button" id="proceed-checkout-btn" class="btn-primary full-width">
              Proceed to Checkout — ${formatPrice(afterDiscount)}
            </button>
          </div>`
        : ''
    }
  `;
}

function openCartDrawer() {
  renderCartDrawer();
  cartDrawerRoot.classList.remove('hidden');
  try {
    if (!window.history.state?.ssOverlay) {
      window.history.pushState({ ssOverlay: 'cart', snapshot: makeSnapshot() }, '', `#bag`);
    }
  } catch {
    // ignore
  }
}

function closeCartDrawer() {
  cartDrawerRoot.classList.add('hidden');
}

function renderSearchModal(query = '') {
  const q = query.trim().toLowerCase();
  const matches = q
    ? state.products.filter((p) => `${p.name} ${p.brand} ${p.category} ${p.colorway} ${p.sku}`.toLowerCase().includes(q))
    : state.products.slice(0, 4);

  searchModalPanel.innerHTML = `
    <form id="search-modal-form" style="display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #222226;">
      <span class="text-orange mono" style="font-size:12px;">SEARCH</span>
      <input id="search-modal-input" type="text" class="input-dark" style="border:none;padding:4px;" value="${escapeHtml(query)}" placeholder="Search sneakers, 520gsm hoodies, caps, SKUs..." autofocus />
      <button type="button" id="close-search-btn" class="text-link-xs">Close</button>
    </form>
    <div style="padding:16px;max-height:60vh;overflow-y:auto;">
      <p class="mono" style="font-size:11px;color:#71717A;text-transform:uppercase;margin:0 0 10px;">
        ${q ? `${matches.length} Results` : 'Popular Drops'}
      </p>
      ${matches
        .slice(0, 6)
        .map(
          (p) => `
        <button type="button" data-open-product="${escapeHtml(p.id)}" data-close-search="1" style="width:100%;display:flex;align-items:center;gap:12px;padding:8px;text-align:left;">
          <img src="${escapeHtml(p.images[0])}" alt="${escapeHtml(p.name)}" style="width:56px;height:46px;object-fit:cover;" />
          <div style="flex:1;min-width:0;">
            <p style="font-size:13px;font-weight:600;margin:0;">${escapeHtml(p.name)}</p>
            <p style="font-size:11px;color:#A1A1AA;margin:2px 0 0;">${escapeHtml(p.category)} &middot; ${escapeHtml(p.colorway)}</p>
          </div>
          <span class="mono tabular-nums" style="font-size:12px;">${formatPrice(p.priceUsd)}</span>
        </button>`
        )
        .join('')}
    </div>
  `;
}

function renderCheckout() {
  if (state.confirmedOrder) {
    const o = state.confirmedOrder;
    return `
      <main class="page-section">
        <div class="container" style="max-width:680px;">
          <div class="panel-box" style="padding:36px;display:flex;flex-direction:column;gap:20px;">
            <div>
              <p class="mono text-lime" style="font-size:12px;text-transform:uppercase;margin:0;">Order Confirmed</p>
              <h1 style="font-family:var(--font-display);font-size:32px;text-transform:uppercase;margin:4px 0 0;">
                Order #${escapeHtml(o.id)} — Preparing Shipment
              </h1>
            </div>
            <p style="font-size:14px;color:#D4D4D8;margin:0;">
              Thank you, ${escapeHtml(o.customerName)}. Receipt registered for <strong>${escapeHtml(o.customerEmail)}</strong>. Use Order ID <span class="mono text-orange">${escapeHtml(o.id)}</span> anytime to track dispatch.
            </p>
            <div style="border-top:1px solid #1E1E22;border-bottom:1px solid #1E1E22;padding:16px 0;display:flex;flex-direction:column;gap:10px;">
              ${o.items
                .map(
                  (i) => `
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span>${escapeHtml(i.name)} (${escapeHtml(i.size)}) &times; ${i.quantity}</span>
                  <span class="mono tabular-nums">${formatPrice(i.unitPriceUsd * i.quantity)}</span>
                </div>`
                )
                .join('')}
            </div>
            <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;">
              <span>Total Paid / Due</span>
              <span class="mono tabular-nums text-orange">${formatPrice(o.totalUsd)}</span>
            </div>
            <div class="hero-cta-row">
              <button type="button" class="btn-primary" data-nav="account">Track My Order</button>
              <button type="button" class="btn-secondary" data-nav="catalog">Continue Shopping</button>
            </div>
          </div>
        </div>
      </main>
    `;
  }

  const { lineItems, subtotalUsd, promoUpper, discountUsd, afterDiscount } = getCartMetrics();
  if (lineItems.length === 0) {
    return `
      <main class="page-section">
        <div class="container" style="text-align:center;padding:64px 16px;">
          <h1 style="font-family:var(--font-display);font-size:32px;text-transform:uppercase;">Your Bag Is Empty</h1>
          <p style="font-size:14px;color:#A1A1AA;margin:8px 0 24px;">Add sneakers or apparel to your bag before checking out.</p>
          <button type="button" class="btn-primary" data-nav="catalog">Browse Catalog</button>
        </div>
      </main>
    `;
  }

  const dm = state.checkoutForm.deliveryMethod;
  const pm = state.checkoutForm.paymentMethod;
  const shippingUsd = dm === 'pickup' ? 0 : dm === 'express' ? (afterDiscount >= 150 ? 12 : 24) : afterDiscount >= 150 ? 0 : 14;
  const totalUsd = afterDiscount + shippingUsd;

  return `
    <main class="page-section">
      <div class="container">
        <button type="button" data-nav="catalog" class="text-link-xs mono" style="text-transform:uppercase;margin-bottom:20px;display:inline-block;">
          &larr; Return to Store
        </button>
        <h1 class="page-title" style="margin-bottom:28px;">Secure Checkout</h1>

        <form id="checkout-form" class="split-12">
          <div style="display:flex;flex-direction:column;gap:24px;">
            <section class="panel-box">
              <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0 0 16px;">1. Customer &amp; Delivery Address</h2>
              <div class="form-grid-2">
                <div>
                  <label class="filter-label" for="co-name">Full Name *</label>
                  <input id="co-name" class="input-dark" required value="${escapeHtml(state.profile.name)}" placeholder="Tinashe Moyo" />
                </div>
                <div>
                  <label class="filter-label" for="co-email">Email Address *</label>
                  <input id="co-email" type="email" class="input-dark" required value="${escapeHtml(state.profile.email)}" placeholder="you@example.com" />
                </div>
                <div>
                  <label class="filter-label" for="co-phone">Phone / WhatsApp *</label>
                  <input id="co-phone" type="tel" class="input-dark" required value="${escapeHtml(state.profile.phone)}" placeholder="+263 77 123 4567" />
                </div>
                <div>
                  <label class="filter-label" for="co-country">Country / Region</label>
                  <select id="co-country" class="select-dark">
                    <option value="Zimbabwe" ${state.profile.country === 'Zimbabwe' ? 'selected' : ''}>Zimbabwe</option>
                    <option value="South Africa" ${state.profile.country === 'South Africa' ? 'selected' : ''}>South Africa</option>
                    <option value="United Kingdom" ${state.profile.country === 'United Kingdom' ? 'selected' : ''}>United Kingdom</option>
                    <option value="United States" ${state.profile.country === 'United States' ? 'selected' : ''}>United States</option>
                    <option value="International">Other International</option>
                  </select>
                </div>
                <div class="span-2">
                  <label class="filter-label" for="co-address">Street Address *</label>
                  <input id="co-address" class="input-dark" required value="${escapeHtml(state.profile.address)}" placeholder="14 Samora Machel Ave, Block 4" />
                </div>
                <div>
                  <label class="filter-label" for="co-city">City *</label>
                  <input id="co-city" class="input-dark" required value="${escapeHtml(state.profile.city || 'Harare')}" />
                </div>
              </div>
            </section>

            <section class="panel-box">
              <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0 0 16px;">2. Delivery Method</h2>
              <div class="option-grid-3">
                <button type="button" class="option-card ${dm === 'standard' ? 'active' : ''}" data-delivery="standard">
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;">
                    <span>Standard Courier</span><span class="mono text-orange">${afterDiscount >= 150 ? 'Free' : formatPrice(14)}</span>
                  </div>
                  <p style="font-size:11px;color:#A1A1AA;margin:4px 0 0;">3-5 Business Days</p>
                </button>
                <button type="button" class="option-card ${dm === 'express' ? 'active' : ''}" data-delivery="express">
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;">
                    <span>Express Dispatch</span><span class="mono text-orange">${formatPrice(afterDiscount >= 150 ? 12 : 24)}</span>
                  </div>
                  <p style="font-size:11px;color:#A1A1AA;margin:4px 0 0;">Next Business Day</p>
                </button>
                <button type="button" class="option-card ${dm === 'pickup' ? 'active' : ''}" data-delivery="pickup">
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;">
                    <span>Harare Pickup</span><span class="mono text-orange">Free</span>
                  </div>
                  <p style="font-size:11px;color:#A1A1AA;margin:4px 0 0;">Ready in 2 Hours</p>
                </button>
              </div>
            </section>

            <section class="panel-box">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0;">3. Payment Option</h2>
                <span class="mono" style="font-size:11px;color:#D5F52B;">Tokenized &middot; Zero Card Storage</span>
              </div>
              <div class="option-grid-3">
                <button type="button" class="option-card ${pm === 'card' ? 'active' : ''}" data-payment="card">
                  <p style="font-size:12px;font-weight:600;margin:0;">Visa / Mastercard</p>
                  <p style="font-size:11px;color:#A1A1AA;margin:4px 0 0;">Hosted gateway</p>
                </button>
                <button type="button" class="option-card ${pm === 'ecocash' ? 'active' : ''}" data-payment="ecocash">
                  <p style="font-size:12px;font-weight:600;margin:0;">EcoCash / Mobile</p>
                  <p style="font-size:11px;color:#A1A1AA;margin:4px 0 0;">Instant USSD push</p>
                </button>
                <button type="button" class="option-card ${pm === 'cod' ? 'active' : ''}" data-payment="cod">
                  <p style="font-size:12px;font-weight:600;margin:0;">Cash on Delivery</p>
                  <p style="font-size:11px;color:#A1A1AA;margin:4px 0 0;">Pay courier on arrival</p>
                </button>
              </div>
              ${
                pm === 'ecocash'
                  ? `<div style="margin-top:14px;">
                      <label class="filter-label" for="co-wallet">EcoCash / Mobile Wallet Number *</label>
                      <input id="co-wallet" type="tel" class="input-dark" style="max-width:280px;" placeholder="077 123 4567" required />
                    </div>`
                  : pm === 'cod'
                    ? `<p style="font-size:12px;color:#D5F52B;margin:14px 0 0;">Cash on Delivery verified: total due upon courier arrival is <span class="mono">${formatPrice(totalUsd)}</span>.</p>`
                    : `<p style="font-size:12px;color:#A1A1AA;margin:14px 0 0;">Payment is authorized via compliant external gateway tokenization—raw card details are never stored here.</p>`
              }
            </section>
          </div>

          <aside class="panel-box" style="display:flex;flex-direction:column;gap:16px;">
            <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0;">Order Summary</h2>
            <div style="display:flex;flex-direction:column;gap:12px;max-height:260px;overflow-y:auto;">
              ${lineItems
                .map(
                  ({ product, size, quantity }) => `
                <div style="display:flex;align-items:center;gap:12px;padding-bottom:10px;border-bottom:1px solid #1E1E22;">
                  <img src="${escapeHtml(product.images[0])}" alt="${escapeHtml(product.name)}" style="width:52px;height:52px;object-fit:cover;" />
                  <div style="flex:1;min-width:0;">
                    <p style="font-size:12px;font-weight:600;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(product.name)}</p>
                    <p class="mono" style="font-size:11px;color:#A1A1AA;margin:2px 0 0;">Size ${escapeHtml(size)} &middot; Qty ${quantity}</p>
                  </div>
                  <span class="mono tabular-nums" style="font-size:12px;">${formatPrice(product.priceUsd * quantity)}</span>
                </div>`
                )
                .join('')}
            </div>

            <div style="font-size:12px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;color:#A1A1AA;">
                <span>Subtotal</span><span class="mono tabular-nums" style="color:#F4F4F4;">${formatPrice(subtotalUsd)}</span>
              </div>
              ${
                discountUsd > 0
                  ? `<div style="display:flex;justify-content:space-between;color:#D5F52B;">
                      <span>Discount (${escapeHtml(promoUpper)})</span><span class="mono tabular-nums">-${formatPrice(discountUsd)}</span>
                    </div>`
                  : ''
              }
              <div style="display:flex;justify-content:space-between;color:#A1A1AA;">
                <span>Shipping</span><span class="mono tabular-nums" style="color:#F4F4F4;">${shippingUsd === 0 ? 'FREE' : formatPrice(shippingUsd)}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;padding-top:10px;border-top:1px solid #1E1E22;">
                <span>Total</span><span class="mono tabular-nums text-orange">${formatPrice(totalUsd)}</span>
              </div>
            </div>

            <p id="checkout-error" class="text-orange" style="font-size:12px;margin:0;"></p>
            <button type="submit" id="checkout-submit-btn" class="btn-primary full-width">
              Complete Order — ${formatPrice(totalUsd)}
            </button>
          </aside>
        </form>
      </div>
    </main>
  `;
}

function renderAccount() {
  const wishlisted = state.products.filter((p) => state.wishlist.includes(p.id));
  const filteredOrders = state.trackOrderQuery.trim()
    ? state.orders.filter((o) => o.id.toUpperCase().includes(state.trackOrderQuery.trim().toUpperCase()))
    : state.orders;

  return `
    <main class="page-section">
      <div class="container" style="display:flex;flex-direction:column;gap:28px;">
        <div class="page-header">
          <div>
            <p class="eyebrow-orange">Member Portal</p>
            <h1 class="page-title">${state.profile.signedIn && state.profile.name ? `Welcome, ${escapeHtml(state.profile.name)}` : 'My Account & Orders'}</h1>
          </div>
          <div class="tab-group">
            <button type="button" class="tab-btn ${state.accountTab === 'orders' ? 'active' : ''}" data-account-tab="orders">Orders (${state.orders.length})</button>
            <button type="button" class="tab-btn ${state.accountTab === 'wishlist' ? 'active' : ''}" data-account-tab="wishlist">Wishlist (${wishlisted.length})</button>
            <button type="button" class="tab-btn ${state.accountTab === 'profile' ? 'active' : ''}" data-account-tab="profile">Profile</button>
          </div>
        </div>

        ${
          state.accountTab === 'orders'
            ? `<div style="display:flex;flex-direction:column;gap:18px;">
                <div class="panel-box" style="padding:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
                  <p style="font-size:12px;color:#D4D4D8;margin:0;">Track dispatch status in real time. Try searching sample order <span class="mono text-lime">UA-1042</span>.</p>
                  <input id="track-order-input" type="text" class="input-dark mono" style="max-width:240px;text-transform:uppercase;" value="${escapeHtml(state.trackOrderQuery)}" placeholder="Lookup Order ID (UA-1042)" />
                </div>
                ${
                  filteredOrders.length === 0
                    ? `<div class="panel-box" style="text-align:center;color:#A1A1AA;">No orders found matching that ID.</div>`
                    : filteredOrders
                        .map((order) => {
                          const stepIdx = ORDER_STEPS.indexOf(order.status);
                          return `
                            <article class="panel-box" style="display:flex;flex-direction:column;gap:18px;">
                              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #1E1E22;">
                                <div>
                                  <p class="mono" style="font-size:14px;font-weight:700;margin:0;">Order #${escapeHtml(order.id)}</p>
                                  <p style="font-size:12px;color:#A1A1AA;margin:4px 0 0;">${new Date(order.createdAt).toLocaleDateString()} &middot; ${escapeHtml(order.city)}, ${escapeHtml(order.country)}</p>
                                </div>
                                <div style="text-align:right;">
                                  <span class="mono text-orange" style="font-size:11px;text-transform:uppercase;padding:4px 8px;border:1px solid rgba(255,75,19,0.4);">${escapeHtml(order.status)}</span>
                                  <p class="mono tabular-nums" style="font-size:14px;font-weight:700;margin:6px 0 0;">${formatPrice(order.totalUsd)}</p>
                                </div>
                              </div>
                              <div class="order-steps-grid">
                                ${ORDER_STEPS.map(
                                  (st, idx) => `
                                  <div>
                                    <div class="step-bar ${idx <= stepIdx ? 'done' : ''}"></div>
                                    <p class="mono" style="font-size:11px;text-transform:uppercase;margin:0;color:${idx <= stepIdx ? '#F4F4F4' : '#71717A'};">${st}</p>
                                  </div>`
                                ).join('')}
                              </div>
                              <div style="display:flex;flex-direction:column;gap:6px;">
                                ${order.items
                                  .map(
                                    (i) => `
                                  <div style="display:flex;justify-content:space-between;font-size:12px;color:#D4D4D8;">
                                    <span>${escapeHtml(i.name)} (${escapeHtml(i.size)}) &times; ${i.quantity}</span>
                                    <span class="mono tabular-nums">${formatPrice(i.unitPriceUsd * i.quantity)}</span>
                                  </div>`
                                  )
                                  .join('')}
                              </div>
                            </article>`;
                        })
                        .join('')
                }
              </div>`
            : state.accountTab === 'wishlist'
              ? wishlisted.length === 0
                ? `<div class="panel-box" style="text-align:center;padding:48px;">
                    <h2 style="font-family:var(--font-display);font-size:24px;text-transform:uppercase;margin:0 0 8px;">No Saved Pieces Yet</h2>
                    <p style="font-size:12px;color:#A1A1AA;margin:0;">Tap the heart icon on any drop to save it for later.</p>
                  </div>`
                : `<div class="products-grid-4">${wishlisted.map(renderProductCard).join('')}</div>`
              : `<form id="profile-form" class="panel-box" style="max-width:560px;display:flex;flex-direction:column;gap:16px;">
                  <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0;">Customer Profile &amp; Saved Address</h2>
                  <div class="form-grid-2">
                    <div>
                      <label class="filter-label" for="prof-name">Full Name</label>
                      <input id="prof-name" class="input-dark" value="${escapeHtml(state.profile.name)}" />
                    </div>
                    <div>
                      <label class="filter-label" for="prof-email">Email</label>
                      <input id="prof-email" type="email" class="input-dark" value="${escapeHtml(state.profile.email)}" />
                    </div>
                    <div>
                      <label class="filter-label" for="prof-phone">Phone</label>
                      <input id="prof-phone" class="input-dark" value="${escapeHtml(state.profile.phone)}" />
                    </div>
                    <div>
                      <label class="filter-label" for="prof-city">City</label>
                      <input id="prof-city" class="input-dark" value="${escapeHtml(state.profile.city)}" />
                    </div>
                    <div class="span-2">
                      <label class="filter-label" for="prof-address">Default Street Address</label>
                      <input id="prof-address" class="input-dark" value="${escapeHtml(state.profile.address)}" />
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:14px;">
                    <button type="submit" class="btn-primary">Save Account Details</button>
                    <span id="profile-saved-msg" class="text-lime" style="font-size:12px;"></span>
                  </div>
                </form>`
        }
      </div>
    </main>
  `;
}

function renderCulture() {
  return `
    <main class="page-section">
      <div class="container" style="display:flex;flex-direction:column;gap:40px;">
        <div style="max-width:740px;">
          <p class="eyebrow-orange">About Street Strides</p>
          <h1 class="page-title" style="line-height:0.95;">Designed Between Concrete Blocks &amp; Late Studio Sessions</h1>
          <p style="font-size:16px;color:#D4D4D8;margin-top:16px;">
            Street Strides started with one clear goal: bring heavyweight 520gsm fleece, full-grain court footwear, and utilitarian carry directly to our local and global street community without inflated luxury markups.
          </p>
        </div>

        <div class="aspect-16-9">
          <img src="${escapeHtml(IMAGES.culture)}" alt="Street Strides editorial squad" />
        </div>

        <div class="reviews-grid">
          <div class="panel-box">
            <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0 0 8px;">01. Material Integrity</h2>
            <p style="font-size:13px;color:#A1A1AA;margin:0;">Every fleece hoodie starts with enzyme-washed 520gsm French terry. Footwear uses full-grain leather and high-abrasion cupsoles.</p>
          </div>
          <div class="panel-box">
            <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0 0 8px;">02. Friday Drop Cadence</h2>
            <p style="font-size:13px;color:#A1A1AA;margin:0;">Numbered seasonal capsules release every Friday in controlled quantities so craft and quality control stay uncompromised.</p>
          </div>
          <div class="panel-box">
            <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0 0 8px;">03. Local &amp; Global Dispatch</h2>
            <p style="font-size:13px;color:#A1A1AA;margin:0;">From Harare flagship pickup to regional courier routes and worldwide express, every parcel ships tracked and serialized.</p>
          </div>
        </div>

        <div>
          <button type="button" class="btn-primary" data-nav="catalog" data-cat="All" data-tag="new">Shop Latest Collection</button>
        </div>
      </div>
    </main>
  `;
}

function renderContact() {
  return `
    <main class="page-section">
      <div class="container split-12">
        <div style="display:flex;flex-direction:column;gap:20px;">
          <div>
            <p class="eyebrow-orange">Customer Support</p>
            <h1 class="page-title">Contact &amp; Flagship Hub</h1>
            <p class="page-subtitle">Questions on sneaker sizing, courier timelines, or wholesale collaborations? Reach our studio team directly.</p>
          </div>
          <div class="panel-box" style="display:flex;flex-direction:column;gap:14px;font-size:13px;">
            <div><strong>Harare Flagship &amp; Dispatch</strong><br /><span style="color:#A1A1AA;">14 Samora Machel Ave, Block 4, Harare</span></div>
            <div><strong>Dispatch &amp; Pickup Hours</strong><br /><span style="color:#A1A1AA;">Mon-Sat: 09:00 - 18:00 CAT</span></div>
            <div><strong>Support Desk</strong><br /><span style="color:#A1A1AA;">support@streetstrides.store</span></div>
          </div>
        </div>

        <form id="contact-form" class="panel-box" style="display:flex;flex-direction:column;gap:14px;">
          <h2 style="font-family:var(--font-display);font-size:22px;text-transform:uppercase;margin:0;">Send A Message</h2>
          <div class="form-grid-2">
            <div>
              <label class="filter-label" for="ct-name">Your Name *</label>
              <input id="ct-name" class="input-dark" required />
            </div>
            <div>
              <label class="filter-label" for="ct-email">Email Address *</label>
              <input id="ct-email" type="email" class="input-dark" required />
            </div>
          </div>
          <div>
            <label class="filter-label" for="ct-topic">Topic</label>
            <select id="ct-topic" class="select-dark">
              <option>Sizing &amp; Product Enquiry</option>
              <option>Order Status &amp; Delivery</option>
              <option>Returns &amp; Size Exchange</option>
              <option>Stockist &amp; Press</option>
            </select>
          </div>
          <div>
            <label class="filter-label" for="ct-msg">Message *</label>
            <textarea id="ct-msg" rows="4" class="textarea-dark" required></textarea>
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <button type="submit" class="btn-primary">Send Enquiry</button>
            <span id="contact-feedback" class="text-lime" style="font-size:12px;"></span>
          </div>
        </form>
      </div>
    </main>
  `;
}

function renderAdmin() {
  const gross = state.orders.reduce((s, o) => s + o.totalUsd, 0);
  return `
    <main class="page-section">
      <div class="container" style="display:flex;flex-direction:column;gap:32px;">
        <div class="page-header">
          <div>
            <p class="mono text-lime" style="font-size:12px;text-transform:uppercase;margin:0;">Store Operations Console</p>
            <h1 class="page-title">Inventory &amp; Order Management</h1>
          </div>
          <div style="display:flex;gap:24px;" class="mono">
            <div><span style="font-size:11px;color:#71717A;display:block;">Active SKUs</span><strong class="tabular-nums" style="font-size:18px;">${state.products.length}</strong></div>
            <div><span style="font-size:11px;color:#71717A;display:block;">Orders</span><strong class="tabular-nums" style="font-size:18px;">${state.orders.length}</strong></div>
            <div><span style="font-size:11px;color:#71717A;display:block;">Gross Sales</span><strong class="tabular-nums text-orange" style="font-size:18px;">${formatPrice(gross)}</strong></div>
          </div>
        </div>

        <form id="admin-add-product" class="panel-box" style="display:flex;flex-direction:column;gap:14px;">
          <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;margin:0;">+ Add New Drop Product</h2>
          <div class="form-grid-2">
            <div>
              <label class="filter-label" for="adm-name">Product Name *</label>
              <input id="adm-name" class="input-dark" required placeholder="e.g. Tarmac Cargo Hoodie" />
            </div>
            <div>
              <label class="filter-label" for="adm-cat">Category</label>
              <select id="adm-cat" class="select-dark">
                <option value="Sneakers">Sneakers</option>
                <option value="Hoodies">Hoodies</option>
                <option value="T-Shirts">T-Shirts</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div>
              <label class="filter-label" for="adm-color">Colorway</label>
              <input id="adm-color" class="input-dark" value="Obsidian Black" />
            </div>
            <div>
              <label class="filter-label" for="adm-price">Price (USD) *</label>
              <input id="adm-price" type="number" min="1" class="input-dark mono" value="110" required />
            </div>
            <div class="span-2">
              <label class="filter-label" for="adm-desc">Description</label>
              <input id="adm-desc" class="input-dark" placeholder="Heavyweight fabric & construction notes..." />
            </div>
          </div>
          <div>
            <button type="submit" class="btn-primary">Publish Product</button>
          </div>
        </form>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Flags</th>
              </tr>
            </thead>
            <tbody>
              ${state.products
                .map((p) => {
                  const totalStock = Object.values(p.stockBySize).reduce((a, b) => a + b, 0);
                  return `
                  <tr>
                    <td class="mono" style="color:#A1A1AA;">${escapeHtml(p.sku)}</td>
                    <td style="font-weight:600;">${escapeHtml(p.name)}</td>
                    <td style="color:#A1A1AA;">${escapeHtml(p.category)}</td>
                    <td class="mono tabular-nums">${formatPrice(p.priceUsd)}</td>
                    <td class="mono tabular-nums text-lime">${totalStock}</td>
                    <td>
                      <button type="button" class="filter-chip ${p.isNew ? 'active-light' : ''}" data-admin-toggle="${escapeHtml(p.id)}|isNew">NEW</button>
                      <button type="button" class="filter-chip ${p.isSale ? 'active' : ''}" data-admin-toggle="${escapeHtml(p.id)}|isSale">SALE</button>
                    </td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Destination</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.orders
                .map(
                  (o) => `
                <tr>
                  <td class="mono" style="font-weight:700;">${escapeHtml(o.id)}</td>
                  <td>${escapeHtml(o.customerName)}</td>
                  <td style="color:#A1A1AA;">${escapeHtml(o.city)}, ${escapeHtml(o.country)}</td>
                  <td class="mono" style="text-transform:uppercase;color:#A1A1AA;">${escapeHtml(o.paymentMethod)}</td>
                  <td class="mono tabular-nums">${formatPrice(o.totalUsd)}</td>
                  <td>
                    <select class="select-dark mono" style="width:auto;" data-admin-order-status="${escapeHtml(o.id)}">
                      ${ORDER_STEPS.map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                    </select>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  `;
}

function renderSubnavBar() {
  if (state.view === 'home') return '';
  let label = state.view;
  if (state.view === 'catalog') {
    label = state.filters.collectionTag === 'sale'
      ? 'Sale'
      : state.filters.collectionTag === 'new'
        ? 'New Arrivals'
        : state.filters.category === 'All'
          ? 'All Collections'
          : state.filters.category;
  } else if (state.view === 'product') {
    const prod = state.products.find((p) => p.id === state.selectedProductId);
    label = prod ? prod.name : 'Product';
  } else if (state.view === 'culture') {
    label = 'Brand Culture';
  } else if (state.view === 'account') {
    label = 'My Account';
  } else if (state.view === 'admin') {
    label = 'Store Admin';
  }

  return `
    <div class="subnav-bar">
      <div class="container subnav-inner">
        <button type="button" class="back-action-btn" data-go-back="1" aria-label="Go back">
          &larr; Back
        </button>
        <nav class="subnav-trail" aria-label="Breadcrumb">
          <button type="button" data-nav="home">Home</button>
          <span aria-hidden="true">/</span>
          <span class="subnav-current">${escapeHtml(label)}</span>
        </nav>
      </div>
    </div>
  `;
}

function render() {
  updateHeaderCounts();
  let html = '';
  if (state.view === 'home') html = renderHome();
  else if (state.view === 'catalog') html = renderCatalog();
  else if (state.view === 'product') html = renderProductDetail();
  else if (state.view === 'checkout') html = renderCheckout();
  else if (state.view === 'account') html = renderAccount();
  else if (state.view === 'culture') html = renderCulture();
  else if (state.view === 'contact') html = renderContact();
  else if (state.view === 'admin') html = renderAdmin();
  appMain.innerHTML = `${renderSubnavBar()}${html}`;

  if (!cartDrawerRoot.classList.contains('hidden')) {
    renderCartDrawer();
  }
}

// Global Event Delegation
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-go-back]')) {
    goBack();
    return;
  }

  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    const view = navBtn.getAttribute('data-nav');
    const cat = navBtn.getAttribute('data-cat');
    const tag = navBtn.getAttribute('data-tag');
    if (cat || tag) {
      navigate(view, { category: cat || 'All', collectionTag: tag || 'all' });
    } else {
      navigate(view);
    }
    return;
  }

  const openProdBtn = e.target.closest('[data-open-product]');
  if (openProdBtn) {
    if (openProdBtn.hasAttribute('data-close-search')) {
      searchModalRoot.classList.add('hidden');
    }
    openProduct(openProdBtn.getAttribute('data-open-product'));
    return;
  }

  const wishBtn = e.target.closest('[data-toggle-wishlist]');
  if (wishBtn) {
    toggleWishlist(wishBtn.getAttribute('data-toggle-wishlist'));
    return;
  }

  const expandBtn = e.target.closest('[data-expand-sizes]');
  if (expandBtn) {
    const id = expandBtn.getAttribute('data-expand-sizes');
    expandBtn.classList.add('hidden');
    document.getElementById(`quick-sizes-${id}`)?.classList.remove('hidden');
    document.getElementById(`quick-bar-${id}`)?.classList.add('open');
    return;
  }

  const quickSizeBtn = e.target.closest('[data-quick-size]');
  if (quickSizeBtn) {
    const prodId = quickSizeBtn.getAttribute('data-product-id');
    const size = quickSizeBtn.getAttribute('data-quick-size');
    addToCart(prodId, size, 1);
    return;
  }

  const heroSlideBtn = e.target.closest('[data-hero-slide]');
  if (heroSlideBtn) {
    state.heroSlide = Number(heroSlideBtn.getAttribute('data-hero-slide'));
    render();
    return;
  }

  if (e.target.closest('#arrivals-prev')) {
    state.arrivalsPage = Math.max(0, state.arrivalsPage - 1);
    render();
    return;
  }
  if (e.target.closest('#arrivals-next')) {
    state.arrivalsPage += 1;
    render();
    return;
  }

  const filterCat = e.target.closest('[data-filter-cat]');
  if (filterCat) {
    state.filters.category = filterCat.getAttribute('data-filter-cat');
    render();
    return;
  }

  const filterTag = e.target.closest('[data-filter-tag]');
  if (filterTag) {
    state.filters.collectionTag = filterTag.getAttribute('data-filter-tag');
    render();
    return;
  }

  const filterColor = e.target.closest('[data-filter-color]');
  if (filterColor) {
    state.filters.color = filterColor.getAttribute('data-filter-color');
    render();
    return;
  }

  const filterSize = e.target.closest('[data-filter-size]');
  if (filterSize) {
    state.filters.size = filterSize.getAttribute('data-filter-size');
    render();
    return;
  }

  if (e.target.closest('#reset-filters-btn') || e.target.closest('#empty-reset-btn')) {
    state.filters = {
      category: 'All',
      collectionTag: 'all',
      brand: 'All',
      size: 'All',
      color: 'All',
      maxPriceUsd: 250,
      sortBy: 'newest',
      searchQuery: '',
    };
    render();
    return;
  }

  const pdpImgBtn = e.target.closest('[data-pdp-img]');
  if (pdpImgBtn) {
    state.pdpImageIdx = Number(pdpImgBtn.getAttribute('data-pdp-img'));
    render();
    return;
  }

  const pdpSizeBtn = e.target.closest('[data-pdp-size]');
  if (pdpSizeBtn) {
    state.pdpSelectedSize = pdpSizeBtn.getAttribute('data-pdp-size');
    state.pdpQuantity = 1;
    render();
    return;
  }

  if (e.target.closest('#pdp-qty-minus')) {
    state.pdpQuantity = Math.max(1, state.pdpQuantity - 1);
    render();
    return;
  }

  if (e.target.closest('#pdp-qty-plus')) {
    const product = state.products.find((p) => p.id === state.selectedProductId);
    const maxStock = product?.stockBySize[state.pdpSelectedSize] ?? 1;
    state.pdpQuantity = Math.min(Math.max(1, maxStock), state.pdpQuantity + 1);
    render();
    return;
  }

  if (e.target.closest('#pdp-add-btn')) {
    state.pdpAddedFeedback = true;
    addToCart(state.selectedProductId, state.pdpSelectedSize, state.pdpQuantity);
    render();
    return;
  }

  if (e.target.closest('#open-cart-btn')) {
    openCartDrawer();
    return;
  }

  if (e.target.closest('#close-cart-btn') || e.target.id === 'cart-scrim') {
    closeCartDrawer();
    return;
  }

  if (e.target.closest('#drawer-browse-btn')) {
    closeCartDrawer();
    navigate('catalog', { category: 'All', collectionTag: 'all' });
    return;
  }

  const cartDeltaBtn = e.target.closest('[data-cart-delta]');
  if (cartDeltaBtn) {
    const delta = Number(cartDeltaBtn.getAttribute('data-cart-delta'));
    const [prodId, size] = cartDeltaBtn.getAttribute('data-cart-key').split('|');
    state.cart = state.cart
      .map((item) =>
        item.productId === prodId && item.size === size ? { ...item, quantity: item.quantity + delta } : item
      )
      .filter((item) => item.quantity > 0);
    saveLocal('ua_cart', state.cart);
    updateHeaderCounts();
    renderCartDrawer();
    return;
  }

  const removeCartBtn = e.target.closest('[data-remove-cart]');
  if (removeCartBtn) {
    const [prodId, size] = removeCartBtn.getAttribute('data-remove-cart').split('|');
    state.cart = state.cart.filter((item) => !(item.productId === prodId && item.size === size));
    saveLocal('ua_cart', state.cart);
    updateHeaderCounts();
    renderCartDrawer();
    return;
  }

  if (e.target.closest('#proceed-checkout-btn')) {
    closeCartDrawer();
    navigate('checkout');
    return;
  }

  if (e.target.closest('#open-search-btn')) {
    renderSearchModal('');
    searchModalRoot.classList.remove('hidden');
    document.getElementById('search-modal-input')?.focus();
    try {
      if (!window.history.state?.ssOverlay) {
        window.history.pushState({ ssOverlay: 'search', snapshot: makeSnapshot() }, '', '#search');
      }
    } catch {
      // ignore
    }
    return;
  }

  if (e.target.closest('#close-search-btn') || e.target.id === 'search-modal-root') {
    searchModalRoot.classList.add('hidden');
    return;
  }

  const deliveryBtn = e.target.closest('[data-delivery]');
  if (deliveryBtn) {
    state.checkoutForm.deliveryMethod = deliveryBtn.getAttribute('data-delivery');
    render();
    return;
  }

  const paymentBtn = e.target.closest('[data-payment]');
  if (paymentBtn) {
    state.checkoutForm.paymentMethod = paymentBtn.getAttribute('data-payment');
    render();
    return;
  }

  const accountTabBtn = e.target.closest('[data-account-tab]');
  if (accountTabBtn) {
    state.accountTab = accountTabBtn.getAttribute('data-account-tab');
    render();
    return;
  }

  const policyBtn = e.target.closest('[data-policy]');
  if (policyBtn) {
    const kind = policyBtn.getAttribute('data-policy');
    const titleEl = document.getElementById('policy-modal-title');
    const bodyEl = document.getElementById('policy-modal-body');
    titleEl.textContent =
      kind === 'terms' ? 'Terms of Service' : kind === 'privacy' ? 'Privacy Policy' : 'Returns & Refund Policy';
    bodyEl.textContent =
      kind === 'terms'
        ? 'All Street Strides releases are limited-run garments and footwear. Orders are verified upon checkout and dispatched within 24-48 business hours. Promotional codes such as BLOCK15 apply once per order.'
        : kind === 'privacy'
          ? 'We collect only the delivery and contact details needed to fulfill your order and send drop notifications if subscribed. Payment credentials are never stored directly on our servers.'
          : 'Unworn items in original packaging with tags attached may be returned or exchanged for a different size within 30 days of delivery. Contact support with your UA order ID to arrange courier collection.';
    policyModalRoot.classList.remove('hidden');
    try {
      if (!window.history.state?.ssOverlay) {
        window.history.pushState({ ssOverlay: 'policy', snapshot: makeSnapshot() }, '', '#policy');
      }
    } catch {
      // ignore
    }
    return;
  }

  if (e.target.closest('#policy-modal-close') || e.target.id === 'policy-modal-root') {
    policyModalRoot.classList.add('hidden');
    return;
  }

  const adminToggle = e.target.closest('[data-admin-toggle]');
  if (adminToggle) {
    const [prodId, field] = adminToggle.getAttribute('data-admin-toggle').split('|');
    const p = state.products.find((item) => item.id === prodId);
    if (!p) return;
    const payload = { [field]: !p[field] };
    if (field === 'isSale' && !p.isSale && !p.compareAtUsd) {
      payload.compareAtUsd = Math.round(p.priceUsd * 1.35);
    }
    let updatedProduct = { ...p, ...payload };
    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.product) updatedProduct = data.product;
      }
    } catch {
      // static host fallback
    }
    state.products = normalizeProducts(state.products.map((item) => (item.id === prodId ? updatedProduct : item)));
    saveLocal('ua_products', state.products);
    render();
  }
});

// Input & Change Handlers
document.addEventListener('input', (e) => {
  if (e.target.id === 'filter-keyword') {
    state.filters.searchQuery = e.target.value;
    render();
    const el = document.getElementById('filter-keyword');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  } else if (e.target.id === 'filter-max-price') {
    state.filters.maxPriceUsd = Number(e.target.value);
    render();
  } else if (e.target.id === 'search-modal-input') {
    const val = e.target.value;
    renderSearchModal(val);
    const el = document.getElementById('search-modal-input');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  } else if (e.target.id === 'track-order-input') {
    state.trackOrderQuery = e.target.value;
    render();
    const el = document.getElementById('track-order-input');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }
});

document.addEventListener('change', async (e) => {
  if (e.target.id === 'currency-select') {
    state.currency = e.target.value;
    saveLocal('ua_currency', state.currency);
    render();
  } else if (e.target.id === 'catalog-sort') {
    state.filters.sortBy = e.target.value;
    render();
  } else if (e.target.id === 'filter-brand') {
    state.filters.brand = e.target.value;
    render();
  } else if (e.target.hasAttribute('data-admin-order-status')) {
    const orderId = e.target.getAttribute('data-admin-order-status');
    const status = e.target.value;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.order) {
          state.orders = state.orders.map((o) => (o.id === orderId ? data.order : o));
          saveLocal('ua_orders', state.orders);
          render();
          return;
        }
      }
    } catch {
      // static host fallback
    }
    state.orders = state.orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    saveLocal('ua_orders', state.orders);
    render();
  }
});

// Form Submissions
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'newsletter-form') {
    e.preventDefault();
    const emailInput = document.getElementById('newsletter-email');
    const msgEl = document.getElementById('newsletter-msg');
    const email = emailInput?.value.trim() || '';
    if (!email || !email.includes('@')) {
      msgEl.textContent = 'Enter a valid email address.';
      msgEl.className = 'form-feedback text-orange';
      return;
    }
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
    } catch {
      // static host fallback
    }
    const list = loadLocal('ua_newsletter', []);
    if (!list.includes(email)) {
      list.push(email);
      saveLocal('ua_newsletter', list);
    }
    msgEl.textContent = 'Subscribed — drop alerts enabled.';
    msgEl.className = 'form-feedback text-lime';
    emailInput.value = '';
  } else if (e.target.id === 'promo-form') {
    e.preventDefault();
    state.promoCode = document.getElementById('promo-input')?.value || '';
    saveLocal('ua_promo', state.promoCode);
    renderCartDrawer();
  } else if (e.target.id === 'search-modal-form') {
    e.preventDefault();
    const q = document.getElementById('search-modal-input')?.value || '';
    searchModalRoot.classList.add('hidden');
    state.filters.category = 'All';
    state.filters.collectionTag = 'all';
    state.filters.searchQuery = q;
    navigate('catalog');
  } else if (e.target.id === 'checkout-form') {
    e.preventDefault();
    const errEl = document.getElementById('checkout-error');
    const btn = document.getElementById('checkout-submit-btn');
    const payload = {
      customerName: document.getElementById('co-name').value.trim(),
      customerEmail: document.getElementById('co-email').value.trim(),
      customerPhone: document.getElementById('co-phone').value.trim(),
      country: document.getElementById('co-country').value,
      address: document.getElementById('co-address').value.trim(),
      city: document.getElementById('co-city').value.trim(),
      deliveryMethod: state.checkoutForm.deliveryMethod,
      paymentMethod: state.checkoutForm.paymentMethod,
      promoCode: state.promoCode || undefined,
      items: state.cart.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
    };

    if (btn) btn.disabled = true;
    let createdOrder = null;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.order) {
          createdOrder = data.order;
          if (Array.isArray(data.products)) state.products = normalizeProducts(data.products);
        }
      }
    } catch {
      // static host fallback below
    }

    if (!createdOrder) {
      const { lineItems, subtotalUsd, discountUsd, afterDiscount } = getCartMetrics();
      if (lineItems.length === 0) {
        if (errEl) errEl.textContent = 'Your bag is empty.';
        if (btn) btn.disabled = false;
        return;
      }
      const dm = payload.deliveryMethod;
      const shippingUsd = dm === 'pickup' ? 0 : dm === 'express' ? (afterDiscount >= 150 ? 12 : 24) : afterDiscount >= 150 ? 0 : 14;
      createdOrder = {
        id: `UA-${1043 + state.orders.length}`,
        createdAt: new Date().toISOString(),
        ...payload,
        discountUsd,
        shippingUsd,
        subtotalUsd,
        totalUsd: afterDiscount + shippingUsd,
        status: 'Confirmed',
        items: lineItems.map((l) => ({
          productId: l.product.id,
          name: l.product.name,
          colorway: l.product.colorway,
          size: l.size,
          quantity: l.quantity,
          unitPriceUsd: l.product.priceUsd,
          image: l.product.images[0],
        })),
      };
    }

    state.confirmedOrder = createdOrder;
    state.orders = [createdOrder, ...state.orders];
    state.cart = [];
    state.promoCode = '';
    saveLocal('ua_orders', state.orders);
    saveLocal('ua_products', state.products);
    saveLocal('ua_cart', []);
    saveLocal('ua_promo', '');
    render();
  } else if (e.target.id === 'profile-form') {
    e.preventDefault();
    state.profile = {
      name: document.getElementById('prof-name').value.trim(),
      email: document.getElementById('prof-email').value.trim(),
      phone: document.getElementById('prof-phone').value.trim(),
      city: document.getElementById('prof-city').value.trim(),
      country: state.profile.country || 'Zimbabwe',
      address: document.getElementById('prof-address').value.trim(),
      signedIn: true,
    };
    saveLocal('ua_profile', state.profile);
    const msg = document.getElementById('profile-saved-msg');
    if (msg) msg.textContent = 'Profile saved locally.';
  } else if (e.target.id === 'contact-form') {
    e.preventDefault();
    const feedback = document.getElementById('contact-feedback');
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('ct-name').value,
          email: document.getElementById('ct-email').value,
          subject: document.getElementById('ct-topic').value,
          message: document.getElementById('ct-msg').value,
        }),
      });
    } catch {
      // static host fallback
    }
    if (feedback) feedback.textContent = 'Enquiry logged — we reply within 24h.';
    e.target.reset();
  } else if (e.target.id === 'admin-add-product') {
    e.preventDefault();
    const cat = document.getElementById('adm-cat').value;
    const img =
      cat === 'Sneakers'
        ? IMAGES.retroSneaker
        : cat === 'Hoodies'
          ? IMAGES.hoodie
          : cat === 'T-Shirts'
            ? IMAGES.teeCap
            : IMAGES.runnerSneaker;
    const sizes =
      cat === 'Sneakers'
        ? ['US 8', 'US 9', 'US 10', 'US 11']
        : cat === 'Accessories'
          ? ['ONE SIZE']
          : ['S', 'M', 'L', 'XL'];

    const newProdPayload = {
      name: document.getElementById('adm-name').value.trim(),
      brand: 'Street Strides',
      category: cat,
      colorway: document.getElementById('adm-color').value.trim() || 'Obsidian Black',
      colorFamily: 'Black',
      priceUsd: Math.max(1, Number(document.getElementById('adm-price').value)),
      description: document.getElementById('adm-desc').value.trim() || 'Limited Street Strides seasonal drop.',
      details: ['Heavyweight archive construction'],
      images: [img],
      sizes,
      isNew: true,
      isSale: false,
      popularity: 90,
    };

    let created = null;
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProdPayload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.product) created = data.product;
      }
    } catch {
      // static host fallback
    }
    if (!created) {
      const stockBySize = {};
      for (const s of sizes) stockBySize[s] = 10;
      created = {
        ...newProdPayload,
        id: `ua-${Date.now().toString(36)}`,
        sku: `UA-${Math.floor(100 + Math.random() * 899)}`,
        stockBySize,
      };
    }
    state.products = normalizeProducts([created, ...state.products]);
    saveLocal('ua_products', state.products);
    render();
  }
});

// Header static controls
document.getElementById('dismiss-announcement')?.addEventListener('click', () => {
  document.getElementById('announcement-bar')?.classList.add('hidden');
});

document.getElementById('mobile-menu-toggle')?.addEventListener('click', (e) => {
  const hidden = mobileDrawer.classList.toggle('hidden');
  e.currentTarget.setAttribute('aria-expanded', String(!hidden));
  if (!hidden) {
    try {
      if (!window.history.state?.ssOverlay) {
        window.history.pushState({ ssOverlay: 'menu', snapshot: makeSnapshot() }, '', '#menu');
      }
    } catch {
      // ignore
    }
  }
});

document.getElementById('footer-year').textContent = String(new Date().getFullYear());

// Initialize browser history guard so phone Back steps inside the app and never accidentally exits
function initHistoryGuard() {
  try {
    const initialSnap = makeSnapshot();
    window.history.replaceState({ ssSentinel: true, snapshot: initialSnap }, '', '#home');
    window.history.pushState({ ssPage: true, snapshot: initialSnap }, '', '#home');
  } catch {
    // ignore if sandbox blocks history API
  }
}

window.addEventListener('popstate', (event) => {
  // 1. Close open overlays/drawers first on phone Back
  let closedOverlay = false;
  if (!cartDrawerRoot.classList.contains('hidden')) {
    closeCartDrawer();
    closedOverlay = true;
  }
  if (!searchModalRoot.classList.contains('hidden')) {
    searchModalRoot.classList.add('hidden');
    closedOverlay = true;
  }
  if (!policyModalRoot.classList.contains('hidden')) {
    policyModalRoot.classList.add('hidden');
    closedOverlay = true;
  }
  if (!mobileDrawer.classList.contains('hidden')) {
    mobileDrawer.classList.add('hidden');
    document.getElementById('mobile-menu-toggle')?.setAttribute('aria-expanded', 'false');
    closedOverlay = true;
  }
  if (closedOverlay) {
    if (event.state?.ssSentinel) {
      try {
        window.history.pushState({ ssPage: true, snapshot: makeSnapshot() }, '', `#${state.view}`);
      } catch {
        // ignore
      }
    }
    return;
  }

  // 2. If we hit the bottom sentinel, keep user inside Street Strides instead of exiting
  if (event.state?.ssSentinel) {
    if (state.view !== 'home') {
      restoreSnapshot({
        view: 'home',
        selectedProductId: state.selectedProductId,
        pdpImageIdx: 0,
        pdpSelectedSize: state.pdpSelectedSize,
        accountTab: 'orders',
        filters: state.filters,
      });
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Street Strides Home · Use navigation to browse');
    }
    try {
      window.history.pushState({ ssPage: true, snapshot: makeSnapshot() }, '', '#home');
    } catch {
      // ignore
    }
    return;
  }

  // 3. Otherwise restore previous page snapshot cleanly
  if (event.state?.snapshot) {
    restoreSnapshot(event.state.snapshot);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (state.view !== 'home') {
    navigate('home', null, true);
  }
});

initHistoryGuard();

// Hydrate live backend catalog & orders when server is present
Promise.all([
  fetch('/api/products').then((r) => (r.ok ? r.json() : null)).catch(() => null),
  fetch('/api/orders').then((r) => (r.ok ? r.json() : null)).catch(() => null),
]).then(([prodData, orderData]) => {
  if (prodData?.products?.length) {
    state.products = normalizeProducts(prodData.products);
    saveLocal('ua_products', state.products);
  }
  if (Array.isArray(orderData?.orders)) {
    state.orders = orderData.orders;
    saveLocal('ua_orders', state.orders);
  }
  render();
});

render();
