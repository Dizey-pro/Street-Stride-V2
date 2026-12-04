import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from './src/data/seedCatalog';
import { Order, OrderStatus, Product } from './src/types/store';

interface PersistedStore {
  products: Product[];
  orders: Order[];
  newsletter: { email: string; subscribedAt: string }[];
  contacts: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      newsletter: [],
      contacts: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as PersistedStore;
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
      parsed.products = INITIAL_PRODUCTS;
    }
    if (!Array.isArray(parsed.orders)) {
      parsed.orders = INITIAL_ORDERS;
    }
    if (!Array.isArray(parsed.newsletter)) parsed.newsletter = [];
    if (!Array.isArray(parsed.contacts)) parsed.contacts = [];
    return parsed;
  } catch {
    const fallback: PersistedStore = {
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      newsletter: [],
      contacts: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/products', (_req, res) => {
    const store = ensureStore();
    res.json({ products: store.products });
  });

  app.post('/api/products', (req, res) => {
    const body = req.body as Partial<Product>;
    if (!body.name || !body.category || typeof body.priceUsd !== 'number') {
      res.status(400).json({ error: 'Name, category, and priceUsd are required.' });
      return;
    }
    const store = ensureStore();
    const id = `ua-${Date.now().toString(36)}`;
    const sizes = Array.isArray(body.sizes) && body.sizes.length > 0 ? body.sizes : ['S', 'M', 'L', 'XL'];
    const stockBySize: Record<string, number> = {};
    for (const s of sizes) {
      stockBySize[s] = body.stockBySize?.[s] ?? 10;
    }
    const created: Product = {
      id,
      sku: body.sku || `UA-${Math.floor(100 + Math.random() * 899)}`,
      name: String(body.name).trim(),
      brand: String(body.brand || 'Urban Archives').trim(),
      category: body.category,
      colorway: String(body.colorway || 'Obsidian Black').trim(),
      colorFamily: body.colorFamily || 'Black',
      priceUsd: Math.max(1, Number(body.priceUsd)),
      compareAtUsd: body.compareAtUsd ? Number(body.compareAtUsd) : undefined,
      isNew: Boolean(body.isNew ?? true),
      isSale: Boolean(body.isSale ?? false),
      popularity: 90,
      description: String(body.description || 'Limited Urban Archives seasonal drop.').trim(),
      details: Array.isArray(body.details) && body.details.length > 0 ? body.details : ['Heavyweight archive construction'],
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ['./src/assets/images/product_hoodie_heavy_1796342584404.jpg'],
      sizes,
      stockBySize,
      svgVariant: body.svgVariant || 'hoodie',
    };
    store.products.unshift(created);
    writeStore(store);
    res.status(201).json({ product: created });
  });

  app.patch('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body as Partial<Product>;
    const store = ensureStore();
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = store.products[idx];
    const updated: Product = {
      ...existing,
      name: updates.name !== undefined ? String(updates.name) : existing.name,
      priceUsd: updates.priceUsd !== undefined ? Math.max(1, Number(updates.priceUsd)) : existing.priceUsd,
      compareAtUsd: updates.compareAtUsd !== undefined ? Number(updates.compareAtUsd) || undefined : existing.compareAtUsd,
      isNew: updates.isNew !== undefined ? Boolean(updates.isNew) : existing.isNew,
      isSale: updates.isSale !== undefined ? Boolean(updates.isSale) : existing.isSale,
      stockBySize: updates.stockBySize ? { ...existing.stockBySize, ...updates.stockBySize } : existing.stockBySize,
    };
    store.products[idx] = updated;
    writeStore(store);
    res.json({ product: updated });
  });

  app.get('/api/orders', (req, res) => {
    const store = ensureStore();
    const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const orderId = typeof req.query.id === 'string' ? req.query.id.trim().toUpperCase() : '';
    let orders = store.orders;
    if (orderId) {
      orders = orders.filter((o) => o.id.toUpperCase() === orderId);
    } else if (email) {
      orders = orders.filter((o) => o.customerEmail.toLowerCase() === email);
    }
    res.json({ orders });
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body as Omit<Order, 'id' | 'createdAt' | 'status'>;
    if (!body.customerName || !body.customerEmail || !Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Missing required customer or line item details.' });
      return;
    }
    const store = ensureStore();
    let subtotalUsd = 0;
    const verifiedItems = [];

    for (const item of body.items) {
      const product = store.products.find((p) => p.id === item.productId);
      if (!product) {
        res.status(400).json({ error: `Unknown product ${item.productId}.` });
        return;
      }
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      const available = product.stockBySize[item.size] ?? 0;
      if (available > 0) {
        product.stockBySize[item.size] = Math.max(0, available - qty);
      }
      subtotalUsd += product.priceUsd * qty;
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        colorway: product.colorway,
        size: item.size,
        quantity: qty,
        unitPriceUsd: product.priceUsd,
        image: product.images[0],
      });
    }

    const promoUpper = (body.promoCode || '').trim().toUpperCase();
    let discountUsd = 0;
    if (promoUpper === 'BLOCK15') {
      discountUsd = Math.round(subtotalUsd * 0.15);
    } else if (promoUpper === 'ARCHIVE10') {
      discountUsd = Math.round(subtotalUsd * 0.1);
    }

    const shippingUsd =
      body.deliveryMethod === 'pickup'
        ? 0
        : body.deliveryMethod === 'express'
          ? subtotalUsd - discountUsd >= 150
            ? 12
            : 24
          : subtotalUsd - discountUsd >= 150
            ? 0
            : 14;

    const totalUsd = Math.max(0, subtotalUsd - discountUsd + shippingUsd);
    const orderNum = 1043 + store.orders.length;
    const order: Order = {
      id: `UA-${orderNum}`,
      createdAt: new Date().toISOString(),
      customerName: String(body.customerName).trim(),
      customerEmail: String(body.customerEmail).trim(),
      customerPhone: String(body.customerPhone || '').trim(),
      address: String(body.address || '').trim(),
      city: String(body.city || '').trim(),
      country: String(body.country || 'Zimbabwe').trim(),
      deliveryMethod: body.deliveryMethod || 'standard',
      paymentMethod: body.paymentMethod || 'card',
      promoCode: promoUpper || undefined,
      discountUsd,
      shippingUsd,
      subtotalUsd,
      totalUsd,
      status: 'Confirmed',
      items: verifiedItems,
    };

    store.orders.unshift(order);
    writeStore(store);
    res.status(201).json({ order, products: store.products });
  });

  app.patch('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body as { status: OrderStatus };
    const valid: OrderStatus[] = ['Confirmed', 'Packing', 'In Transit', 'Delivered'];
    if (!valid.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const store = ensureStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    store.orders[idx].status = status;
    writeStore(store);
    res.json({ order: store.orders[idx] });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const store = ensureStore();
    if (!store.newsletter.some((n) => n.email === email)) {
      store.newsletter.push({ email, subscribedAt: new Date().toISOString() });
      writeStore(store);
    }
    res.status(201).json({ ok: true, email });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body as Record<string, string>;
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    const store = ensureStore();
    store.contacts.unshift({
      id: `MSG-${Date.now().toString(36).toUpperCase()}`,
      name: name.trim(),
      email: email.trim(),
      subject: (subject || 'General Enquiry').trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    writeStore(store);
    res.status(201).json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Archives store listening on http://localhost:${PORT}`);
  });
}

startServer();
