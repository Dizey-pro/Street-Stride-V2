export type ProductCategory = 'Sneakers' | 'Hoodies' | 'T-Shirts' | 'Accessories';

export type CurrencyCode = 'USD' | 'ZAR' | 'GBP';

export type PageView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'culture'
  | 'contact'
  | 'admin';

export type SortOption = 'newest' | 'popular' | 'price-asc' | 'price-desc';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  colorway: string;
  colorFamily: 'Black' | 'Grey' | 'Bone' | 'Orange';
  priceUsd: number;
  compareAtUsd?: number;
  isNew: boolean;
  isSale: boolean;
  popularity: number;
  description: string;
  details: string[];
  images: string[];
  sizes: string[];
  stockBySize: Record<string, number>;
  svgVariant?: 'high-top' | 'runner' | 'hoodie' | 'tee' | 'cap' | 'slides' | 'crossbody';
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export type OrderStatus = 'Confirmed' | 'Packing' | 'In Transit' | 'Delivered';

export type DeliveryMethod = 'standard' | 'express' | 'pickup';
export type PaymentMethod = 'card' | 'ecocash' | 'cod';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  colorway: string;
  size: string;
  quantity: number;
  unitPriceUsd: number;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  country: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  discountUsd: number;
  shippingUsd: number;
  subtotalUsd: number;
  totalUsd: number;
  status: OrderStatus;
  items: OrderItemSnapshot[];
}

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  address: string;
  signedIn: boolean;
}

export interface CustomerReview {
  id: string;
  name: string;
  location: string;
  purchasedItem: string;
  rating: number;
  quote: string;
}

export interface CatalogFilterState {
  category: ProductCategory | 'All';
  collectionTag: 'all' | 'new' | 'sale' | 'brands';
  brand: string;
  size: string;
  color: string;
  maxPriceUsd: number;
  sortBy: SortOption;
  searchQuery: string;
}
