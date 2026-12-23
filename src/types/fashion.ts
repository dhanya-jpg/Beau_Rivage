export type Department = 'women' | 'men' | 'footwear' | 'accessories';

export type CategorySlug =
  | 'tailoring'
  | 'knitwear'
  | 'denim'
  | 'outerwear'
  | 'dresses'
  | 'shirts'
  | 'streetwear'
  | 'active'
  | 'footwear'
  | 'bags'
  | 'watches'
  | 'eyewear';

export type StyleEditSlug =
  | 'quiet-luxury'
  | 'riviera-linen'
  | 'monochrome-atelier'
  | 'avant-garde'
  | 'smart-casual'
  | 'resort-evening'
  | 'indie-heritage'
  | 'new-arrivals';

export type GarmentSilhouette =
  | 'blazer'
  | 'trench'
  | 'dress'
  | 'knit'
  | 'shirt'
  | 'trouser'
  | 'denim'
  | 'overshirt'
  | 'skirt'
  | 'loafer'
  | 'sneaker'
  | 'tote'
  | 'scarf';

export interface ColorVariant {
  name: string;
  hex: string;
  secondaryHex: string;
  buttonHex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  department: Department;
  category: CategorySlug;
  niche: string;
  styleEdits: StyleEditSlug[];
  price: number; // INR strictly between 3000 and 10000
  compareAtPrice?: number;
  fabric: string;
  origin: string;
  fit: string;
  silhouette: GarmentSilhouette;
  imageUrl: string;
  colors: ColorVariant[];
  sizes: string[];
  rating: number;
  reviewCount: number;
  isNewArrival: boolean;
  isBestseller: boolean;
  badge?: string;
  description: string;
  details: string[];
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

export interface CatalogFilterState {
  search: string;
  department: Department | 'all';
  category: CategorySlug | 'all';
  niche: string | 'all';
  styleEdit: StyleEditSlug | 'all';
  color: string | 'all';
  size: string | 'all';
  fabric: string | 'all';
  minPrice: number;
  maxPrice: number;
  sortBy: SortOption;
}

export interface BagLineItem {
  id: string; // `${productId}__${colorName}__${size}`
  productId: string;
  slug: string;
  name: string;
  category: string;
  silhouette: GarmentSilhouette;
  imageUrl?: string;
  colorName: string;
  colorHex: string;
  secondaryHex: string;
  buttonHex: string;
  size: string;
  price: number;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  line1: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi' | 'cod';

export type PaymentGatewayBrand = 'razorpay' | 'stripe' | 'cashfree';

export type ShippingSpeed = 'standard' | 'express';

export interface EmailReceiptSummary {
  sentTo: string;
  subject: string;
  deliveryMode: 'smtp' | 'gmail_api' | 'ethereal' | 'inbox_preview';
  deliveryNote?: string;
  messageId: string;
  previewUrl?: string;
  htmlContent: string;
  textContent: string;
  sentAtIso: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  authorName: string;
  rating: number;
  fitFeedback: 'runs-small' | 'true-to-size' | 'relaxed';
  headline: string;
  comment: string;
  craftsmanshipRating: number;
  packagingRating: number;
  deliveryRating: number;
  createdAtIso: string;
}

export interface CustomerOrderItem {
  productId: string;
  slug: string;
  name: string;
  category?: string;
  fabric?: string;
  imageUrl?: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  quantity: number;
  estimatedDeliveryDate?: string;
  estimatedDeliveryLabel?: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail?: string;
  paymentGateway?: PaymentGatewayBrand;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'cod_pending';
  paymentReference: string;
  orderStatus: 'confirmed' | 'preparing' | 'dispatched' | 'delivered';
  shippingSpeed?: ShippingSpeed;
  estimatedDeliveryDate?: string;
  estimatedDeliveryLabel?: string;
  dispatchByLabel?: string;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  items: CustomerOrderItem[];
  shippingAddress: ShippingAddress;
  emailReceipt?: EmailReceiptSummary;
  createdAtIso: string;
}

export interface PageMeta {
  path: string;
  title: string;
  eyebrow: string;
  description: string;
  group: 'department' | 'category' | 'edit' | 'maison' | 'care' | 'account';
  heroImage?: string;
}

export type CurrencyCode = 'INR' | 'USD' | 'CAD' | 'AUD' | 'EUR' | 'GBP';

export interface SignInAlertSummary {
  channel: 'email' | 'sms';
  target: string;
  provider: string;
  action: 'signin' | 'signup';
  deliveryMode: 'smtp' | 'gmail_api' | 'twilio' | 'unconfigured' | 'cooldown';
  deliveryNote: string;
  sentAtIso: string;
  subject?: string;
  htmlContent?: string;
  textContent?: string;
}

