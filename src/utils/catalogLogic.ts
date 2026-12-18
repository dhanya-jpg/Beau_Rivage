import { COLOR_FAMILY_OPTIONS } from '../data/catalog';
import type {
  BagLineItem,
  CatalogFilterState,
  CategorySlug,
  CustomerOrder,
  Department,
  PaymentMethod,
  Product,
  ShippingAddress,
  ShippingSpeed,
} from '../types/fashion';

export const DEFAULT_FILTERS: CatalogFilterState = {
  search: '',
  department: 'all',
  category: 'all',
  niche: 'all',
  styleEdit: 'all',
  color: 'all',
  size: 'all',
  fabric: 'all',
  minPrice: 3000,
  maxPrice: 10000,
  sortBy: 'featured',
};

export interface CategoryOption {
  slug: CategorySlug | 'all';
  label: string;
}

export const CATEGORY_LABELS_BY_DEPT: Record<Department | 'all', CategoryOption[]> = {
  all: [
    { slug: 'all', label: 'All Categories' },
    { slug: 'tailoring', label: 'Tailoring & Blazers' },
    { slug: 'outerwear', label: 'Coats & Outerwear' },
    { slug: 'knitwear', label: 'Cashmere & Knitwear' },
    { slug: 'dresses', label: 'Silk Dresses & Skirts' },
    { slug: 'shirts', label: 'Linen & Poplin Shirts' },
    { slug: 'denim', label: 'Selvedge Denim' },
    { slug: 'streetwear', label: 'Overshirts & Streetwear' },
    { slug: 'active', label: 'Resort & Club Polos' },
    { slug: 'footwear', label: 'Artisanal Footwear' },
    { slug: 'bags', label: 'Leather Bags & Silk' },
    { slug: 'watches', label: 'Maison Horology' },
    { slug: 'eyewear', label: 'Acetate Eyewear' },
  ],
  women: [
    { slug: 'all', label: 'All Womenswear' },
    { slug: 'dresses', label: 'Silk Dresses & Skirts' },
    { slug: 'tailoring', label: 'Sculpted Blazers & Suiting' },
    { slug: 'outerwear', label: 'Trench Coats & Capes' },
    { slug: 'knitwear', label: 'Cashmere & Cardigans' },
    { slug: 'shirts', label: 'Silk & Poplin Blouses' },
    { slug: 'denim', label: 'Wide-Leg Column Denim' },
    { slug: 'active', label: 'Riviera Palazzo & Lounge' },
    { slug: 'streetwear', label: 'Draped Atelier Tunics' },
  ],
  men: [
    { slug: 'all', label: 'All Menswear' },
    { slug: 'tailoring', label: 'Savile Blazers & Trousers' },
    { slug: 'outerwear', label: 'Overcoats, Chore & Leather' },
    { slug: 'shirts', label: 'Belgian Linen & Oxford' },
    { slug: 'knitwear', label: 'Merino & Cashmere Knits' },
    { slug: 'denim', label: 'Okayama Selvedge Denim' },
    { slug: 'streetwear', label: 'Melton Overshirts & Tees' },
    { slug: 'active', label: 'Riviera Golf & Knit Polos' },
  ],
  footwear: [
    { slug: 'all', label: 'All Footwear' },
    { slug: 'footwear', label: 'Loafers, Heels & Court Sneakers' },
  ],
  accessories: [
    { slug: 'all', label: 'All Accoutrements' },
    { slug: 'bags', label: 'Top-Handle Bags & Silk Scarves' },
    { slug: 'watches', label: 'Automatic & Dress Watches' },
    { slug: 'eyewear', label: 'Polarized Sunglasses' },
  ],
};

export function getDepartmentNiches(products: Product[], department: Department | 'all'): string[] {
  const scoped = department === 'all' ? products : products.filter((p) => p.department === department);
  return Array.from(new Set(scoped.map((p) => p.niche))).sort();
}

export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 199;
export const EXPRESS_SHIPPING_FEE = 299;
export const TAX_RATE = 0.05; // 5% transparent luxury apparel GST summary

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState
): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.department !== 'all' && product.department !== filters.department) {
      return false;
    }
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }
    if (filters.niche !== 'all' && product.niche !== filters.niche) {
      return false;
    }
    if (
      filters.styleEdit !== 'all' &&
      !product.styleEdits.includes(filters.styleEdit)
    ) {
      return false;
    }
    if (filters.fabric !== 'all' && product.fabric !== filters.fabric) {
      return false;
    }
    if (filters.size !== 'all' && !product.sizes.includes(filters.size)) {
      return false;
    }
    if (filters.color !== 'all') {
      const family = COLOR_FAMILY_OPTIONS.find((c) => c.label === filters.color);
      const hasMatchingColor = product.colors.some((variant) => {
        if (family) {
          return family.match.some((kw) =>
            variant.name.toLowerCase().includes(kw.toLowerCase())
          );
        }
        return variant.name.toLowerCase().includes(filters.color.toLowerCase());
      });
      if (!hasMatchingColor) return false;
    }
    if (product.price < filters.minPrice || product.price > filters.maxPrice) {
      return false;
    }
    if (query) {
      const haystack = [
        product.name,
        product.subtitle,
        product.fabric,
        product.category,
        product.niche,
        product.department,
        ...product.styleEdits,
        ...product.colors.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      break;
    case 'newest':
      sorted.sort((a, b) => {
        if (a.isNewArrival !== b.isNewArrival) return a.isNewArrival ? -1 : 1;
        return b.rating - a.rating;
      });
      break;
    case 'rating':
      sorted.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
      );
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        if (a.isBestseller !== b.isBestseller) return a.isBestseller ? -1 : 1;
        if (a.isNewArrival !== b.isNewArrival) return a.isNewArrival ? -1 : 1;
        return a.id.localeCompare(b.id);
      });
      break;
  }

  return sorted;
}

export interface BagTotals {
  itemCount: number;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
}

export function calculateBagTotals(
  items: Pick<BagLineItem, 'price' | 'quantity'>[],
  shippingSpeed: ShippingSpeed = 'standard'
): BagTotals {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );
  const shipping =
    subtotal === 0
      ? 0
      : shippingSpeed === 'express'
        ? EXPRESS_SHIPPING_FEE
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shipping + tax;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    shipping,
    tax,
    total,
    freeShippingRemaining,
  };
}

export function buildBagItemId(productId: string, colorName: string, size: string): string {
  const sanitize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${sanitize(productId)}_${sanitize(colorName)}_${sanitize(size)}`;
}

export function addBusinessDays(startDate: Date, businessDays: number): Date {
  const cursor = new Date(startDate.getTime());
  let remaining = Math.max(0, Math.floor(businessDays));
  while (remaining > 0) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() !== 0) {
      remaining -= 1;
    }
  }
  return cursor;
}

export function calculateEstimatedDelivery(
  orderDate: Date,
  shippingSpeed: ShippingSpeed = 'standard',
  category?: string
): {
  iso: string;
  label: string;
  shortLabel: string;
  dispatchByLabel: string;
} {
  const isBespokeCut = category === 'tailoring' || category === 'outerwear';
  const transitDays =
    shippingSpeed === 'express' ? (isBespokeCut ? 2 : 1) : isBespokeCut ? 5 : 4;
  const deliveryDate = addBusinessDays(orderDate, transitDays);
  const dispatchDate = addBusinessDays(orderDate, 1);

  const label = deliveryDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const shortLabel = deliveryDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const dispatchByLabel = dispatchDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return {
    iso: deliveryDate.toISOString(),
    label,
    shortLabel,
    dispatchByLabel,
  };
}

export function detectCardBrand(cardNumber: string): 'Visa' | 'Mastercard' | 'RuPay' | 'Amex' | 'Card' {
  const digits = cardNumber.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function isValidLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 15 || digits.length > 16) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isValidFutureExpiry(expiry: string): boolean {
  const match = expiry.trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) return false;
  const expMonth = Number(match[1]);
  const expYear = 2000 + Number(match[2]);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return expYear > currentYear || (expYear === currentYear && expMonth >= currentMonth);
}

export function validateShippingAddress(addr: Partial<ShippingAddress>): {
  valid: boolean;
  error?: string;
} {
  if (!addr.fullName || addr.fullName.trim().length < 2) {
    return { valid: false, error: 'Enter recipient full name (at least 2 characters).' };
  }
  const phoneDigits = (addr.phone ?? '').replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return { valid: false, error: 'Enter a valid 10-digit mobile number for courier updates.' };
  }
  if (addr.email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr.email.trim())) {
    return { valid: false, error: 'Enter a valid email address for your order & review mail.' };
  }
  if (!addr.line1 || addr.line1.trim().length < 5) {
    return { valid: false, error: 'Enter your complete street / house / suite address.' };
  }
  if (!addr.city || addr.city.trim().length < 2) {
    return { valid: false, error: 'Enter your delivery city.' };
  }
  if (!addr.state || addr.state.trim().length < 2) {
    return { valid: false, error: 'Enter or select your state.' };
  }
  const pin = (addr.postalCode ?? '').trim();
  if (!/^[a-zA-Z0-9\-\s]{4,12}$/.test(pin)) {
    return { valid: false, error: 'Enter a valid PIN / postal code.' };
  }
  return { valid: true };
}

export function validatePaymentInput(params: {
  method: PaymentMethod;
  upiMode?: 'id' | 'qr';
  upiId?: string;
  cardHolder?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  bankName?: string;
  walletProvider?: string;
  walletHandle?: string;
  emiProvider?: string;
  emiPhone?: string;
}): { valid: boolean; error?: string } {
  if (params.method === 'upi') {
    if (params.upiMode === 'qr') {
      return { valid: true };
    }
    const upi = (params.upiId ?? '').trim();
    if (!/^[a-zA-Z0-9._\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
      return { valid: false, error: 'Enter a valid UPI ID (e.g., name@okaxis) or switch to QR Scan.' };
    }
    return { valid: true };
  }
  if (params.method === 'card') {
    if ((params.cardHolder ?? 'Cardholder').trim().length < 2) {
      return { valid: false, error: 'Enter cardholder name as printed on the card.' };
    }
    const digits = (params.cardNumber ?? '').replace(/\s+/g, '');
    if (!/^\d{15,16}$/.test(digits) || !isValidLuhn(digits)) {
      return { valid: false, error: 'Enter a valid 15 or 16-digit card number.' };
    }
    if (!isValidFutureExpiry(params.cardExpiry ?? '')) {
      return { valid: false, error: 'Enter a valid unexpired card date (MM/YY).' };
    }
    if (!/^\d{3,4}$/.test((params.cardCvv ?? '').trim())) {
      return { valid: false, error: 'Enter a valid 3 or 4-digit CVV.' };
    }
    return { valid: true };
  }
  if (params.method === 'netbanking') {
    if (!(params.bankName ?? '').trim()) {
      return { valid: false, error: 'Select a participating bank to proceed.' };
    }
    return { valid: true };
  }
  if (params.method === 'wallet') {
    if (!(params.walletProvider ?? '').trim()) {
      return { valid: false, error: 'Select a digital wallet provider.' };
    }
    const handle = (params.walletHandle ?? '').trim();
    const digits = handle.replace(/\D/g, '');
    if (handle.length < 4 && digits.length < 10) {
      return { valid: false, error: 'Enter your wallet mobile number or linked email.' };
    }
    return { valid: true };
  }
  if (params.method === 'emi') {
    if (!(params.emiProvider ?? '').trim()) {
      return { valid: false, error: 'Select an EMI or Pay Later partner.' };
    }
    const digits = (params.emiPhone ?? '').replace(/\D/g, '');
    if (digits.length < 10) {
      return { valid: false, error: 'Enter your 10-digit mobile number for instant EMI eligibility.' };
    }
    return { valid: true };
  }
  return { valid: true };
}

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOrderEmailPayload(
  order: CustomerOrder,
  recipientEmail: string,
  appOrigin: string
): { subject: string; htmlContent: string; textContent: string } {
  const safeOrigin = /^https?:\/\//i.test(appOrigin) ? appOrigin.replace(/\/+$/, '') : '';
  const reviewUrl = `${safeOrigin}/order/${encodeURIComponent(order.id)}#review`;
  const deliveryHeadline = order.estimatedDeliveryLabel || 'In 4 Business Days';
  const subject = `Beau Rivage Order Confirmed (${order.orderNumber}) — Expected Delivery ${deliveryHeadline}`;

  const itemRowsHtml = order.items
    .map((item) => {
      const itemDelivery = item.estimatedDeliveryLabel || deliveryHeadline;
      return `
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid #e6dfd5;">
            <div style="font-weight:600;color:#1b1512;font-size:14px;">${escapeHtml(item.name)}</div>
            <div style="font-size:12px;color:#6c6055;margin-top:4px;">
              Size ${escapeHtml(item.size)} · Qty ${item.quantity}${item.fabric ? ` · ${escapeHtml(item.fabric)}` : ''}
            </div>
            <div style="font-size:12px;color:#9d5d2b;margin-top:4px;font-weight:600;">
              Estimated Delivery: ${escapeHtml(itemDelivery)}
            </div>
          </td>
          <td style="padding:14px 0;border-bottom:1px solid #e6dfd5;text-align:right;font-family:monospace;font-size:14px;color:#1b1512;vertical-align:top;">
            ${escapeHtml(formatINR(item.price * item.quantity))}
          </td>
        </tr>`;
    })
    .join('');

  const htmlContent = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f7f3ec;font-family:Georgia,serif;color:#1b1512;">
    <table role="presentation" style="max-width:640px;margin:0 auto;width:100%;background:#ffffff;border:1px solid #e6dfd5;border-collapse:collapse;">
      <tr>
        <td style="background:#17120f;color:#fbf8f3;padding:28px 32px;border-bottom:1px solid #2e2621;">
          <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#c69d58;">Beau Rivage Maison</div>
          <h1 style="margin:8px 0 4px;font-size:26px;font-weight:500;">Order Confirmed — ${escapeHtml(order.orderNumber)}</h1>
          <p style="margin:0;font-size:13px;color:#cfc4b4;font-family:sans-serif;">
            Settled via ${escapeHtml((order.paymentGateway || 'razorpay').toUpperCase())} (${escapeHtml(order.paymentMethod.toUpperCase())}) · Ref ${escapeHtml(order.paymentReference)}
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;font-family:sans-serif;">
          <div style="background:#f8f4ed;border:1px solid #e6dfd5;padding:16px 20px;margin-bottom:24px;">
            <div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#9d5d2b;font-weight:700;">Guaranteed Delivery Window</div>
            <div style="font-size:17px;font-weight:600;color:#1b1512;margin-top:4px;">Arriving by ${escapeHtml(deliveryHeadline)}</div>
            <div style="font-size:12px;color:#6c6055;margin-top:4px;">
              Courier Dispatch: ${escapeHtml(order.dispatchByLabel || 'Within 24 Hours')} · ${order.shippingSpeed === 'express' ? 'Express Priority Air' : 'Insured Atelier Courier'}
            </div>
          </div>

          <h2 style="font-size:12px;letter-spacing:1.8px;text-transform:uppercase;color:#6c6055;margin:0 0 8px;">Ordered Pieces (${order.items.length})</h2>
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            ${itemRowsHtml}
          </table>

          <table role="presentation" style="width:100%;border-collapse:collapse;margin-top:18px;font-size:13px;color:#52473e;">
            <tr><td style="padding:4px 0;">Subtotal</td><td style="text-align:right;font-family:monospace;">${escapeHtml(formatINR(order.subtotal))}</td></tr>
            <tr><td style="padding:4px 0;">Insured Courier</td><td style="text-align:right;font-family:monospace;">${order.shipping === 0 ? 'Complimentary' : escapeHtml(formatINR(order.shipping))}</td></tr>
            <tr><td style="padding:4px 0;">GST (5%)</td><td style="text-align:right;font-family:monospace;">${escapeHtml(formatINR(order.tax))}</td></tr>
            <tr>
              <td style="padding:10px 0 0;border-top:1px solid #e6dfd5;font-weight:700;color:#1b1512;font-size:15px;">Total (${order.paymentStatus === 'paid' ? 'Paid' : 'Pay on Delivery'})</td>
              <td style="padding:10px 0 0;border-top:1px solid #e6dfd5;text-align:right;font-family:monospace;font-weight:700;color:#1b1512;font-size:15px;">${escapeHtml(formatINR(order.total))}</td>
            </tr>
          </table>

          <div style="margin-top:24px;padding-top:18px;border-top:1px solid #e6dfd5;font-size:13px;line-height:1.6;">
            <div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#6c6055;font-weight:700;margin-bottom:6px;">Delivery Destination</div>
            <strong>${escapeHtml(order.shippingAddress.fullName)}</strong><br/>
            ${escapeHtml(order.shippingAddress.line1)}${order.shippingAddress.landmark ? `, ${escapeHtml(order.shippingAddress.landmark)}` : ''}<br/>
            ${escapeHtml(order.shippingAddress.city)}, ${escapeHtml(order.shippingAddress.state)} ${escapeHtml(order.shippingAddress.postalCode)}<br/>
            Mobile: ${escapeHtml(order.shippingAddress.phone)}
          </div>

          <div style="margin-top:28px;background:#17120f;color:#fbf8f3;padding:24px;text-align:center;">
            <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#c69d58;">Tell Us How Everything Felt</div>
            <h3 style="margin:8px 0;font-family:Georgia,serif;font-size:20px;font-weight:500;">Review Your Garments, Packaging &amp; Delivery</h3>
            <p style="margin:0 0 18px;font-size:13px;color:#cfc4b4;line-height:1.5;">
              Your feedback on textile weight, stitching finish, fit accuracy, packaging, and courier delivery helps our Biella &amp; Paris ateliers craft better batches.
            </p>
            <a href="${escapeHtml(reviewUrl)}" style="display:inline-block;padding:12px 26px;background:#b46331;color:#fbf8f3;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;">
              Review Items &amp; Experience
            </a>
          </div>

          <p style="margin:20px 0 0;font-size:11px;color:#7b6f64;text-align:center;">
            Sent to ${escapeHtml(recipientEmail)} · Beau Rivage Concierge · Mumbai · New Delhi · Paris
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const itemsText = order.items
    .map(
      (i) =>
        `- ${i.name} (Size ${i.size}, Qty ${i.quantity}) — ${formatINR(i.price * i.quantity)} | Delivery: ${i.estimatedDeliveryLabel || deliveryHeadline}`
    )
    .join('\n');

  const textContent = `BEAU RIVAGE MAISON — ORDER CONFIRMED (${order.orderNumber})
Recipient Email: ${recipientEmail}
Payment: ${order.paymentMethod.toUpperCase()} via ${(order.paymentGateway || 'razorpay').toUpperCase()} (${order.paymentStatus === 'paid' ? 'Paid' : 'COD Pending'}) | Ref: ${order.paymentReference}
Expected Delivery Date: ${deliveryHeadline} (${order.shippingSpeed === 'express' ? 'Express Priority Air' : 'Insured Courier'})

ORDERED ITEMS:
${itemsText}

TOTALS:
Subtotal: ${formatINR(order.subtotal)}
Courier: ${order.shipping === 0 ? 'Complimentary' : formatINR(order.shipping)}
GST (5%): ${formatINR(order.tax)}
Total: ${formatINR(order.total)}

DELIVERY ADDRESS:
${order.shippingAddress.fullName}
${order.shippingAddress.line1}${order.shippingAddress.landmark ? `, ${order.shippingAddress.landmark}` : ''}
${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}
Phone: ${order.shippingAddress.phone}

REVIEW EVERYTHING:
Please rate and review your ordered items, craftsmanship, packaging, and delivery here:
${reviewUrl}
`;

  return { subject, htmlContent, textContent };
}

