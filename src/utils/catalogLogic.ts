import { COLOR_FAMILY_OPTIONS } from '../data/catalog';
import type { BagLineItem, CatalogFilterState, CategorySlug, Department, Product } from '../types/fashion';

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
export const TAX_RATE = 0.05; // 5% included/transparent luxury apparel GST summary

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

export function calculateBagTotals(items: Pick<BagLineItem, 'price' | 'quantity'>[]): BagTotals {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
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

export function validatePaymentInput(params: {
  method: 'upi' | 'card' | 'netbanking' | 'cod';
  upiId?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  bankName?: string;
}): { valid: boolean; error?: string } {
  if (params.method === 'upi') {
    const upi = (params.upiId ?? '').trim();
    if (!/^[a-zA-Z0-9._\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
      return { valid: false, error: 'Enter a valid UPI ID (e.g., name@okaxis).' };
    }
    return { valid: true };
  }
  if (params.method === 'card') {
    const digits = (params.cardNumber ?? '').replace(/\s+/g, '');
    if (!/^\d{15,16}$/.test(digits)) {
      return { valid: false, error: 'Enter a valid 15 or 16-digit card number.' };
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((params.cardExpiry ?? '').trim())) {
      return { valid: false, error: 'Enter expiry as MM/YY.' };
    }
    if (!/^\d{3,4}$/.test((params.cardCvv ?? '').trim())) {
      return { valid: false, error: 'Enter a 3 or 4-digit CVV.' };
    }
    return { valid: true };
  }
  if (params.method === 'netbanking') {
    if (!(params.bankName ?? '').trim()) {
      return { valid: false, error: 'Select a bank to proceed.' };
    }
    return { valid: true };
  }
  return { valid: true };
}
