import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../data/catalog';
import { ALL_STATIC_PATHS } from '../data/pages';
import {
  CATEGORY_LABELS_BY_DEPT,
  DEFAULT_FILTERS,
  buildBagItemId,
  calculateBagTotals,
  filterAndSortProducts,
  getDepartmentNiches,
  validatePaymentInput,
} from './catalogLogic';

test('every product price is strictly between 3000 and 10000 INR and has >= 3 color variants', () => {
  assert.ok(CATALOG.length >= 36, `Expected at least 36 products, got ${CATALOG.length}`);
  for (const p of CATALOG) {
    assert.ok(
      p.price >= 3000 && p.price <= 10000,
      `Product ${p.id} price ${p.price} outside 3k-10k range`
    );
    assert.ok(
      p.colors.length >= 3,
      `Product ${p.id} must have at least 3 working color variants`
    );
    assert.ok(
      p.imageUrl.startsWith('https://'),
      `Product ${p.id} imageUrl must be a valid https URL`
    );
    assert.ok(
      p.niche.trim().length > 2,
      `Product ${p.id} must specify a fashion niche`
    );
  }
});

test('every catalog product has a completely unique imageUrl (zero duplicated images)', () => {
  const seen = new Set<string>();
  for (const p of CATALOG) {
    assert.ok(!seen.has(p.imageUrl), `Duplicate imageUrl detected on ${p.id}: ${p.imageUrl}`);
    seen.add(p.imageUrl);
  }
  assert.equal(seen.size, CATALOG.length);
});

test('men and women have distinct department category lists and deep niches', () => {
  const womenSlugs = CATEGORY_LABELS_BY_DEPT.women.map((c) => c.slug);
  const menSlugs = CATEGORY_LABELS_BY_DEPT.men.map((c) => c.slug);
  assert.ok(womenSlugs.includes('dresses'));
  assert.ok(!menSlugs.includes('dresses'));
  assert.notEqual(
    JSON.stringify(CATEGORY_LABELS_BY_DEPT.women),
    JSON.stringify(CATEGORY_LABELS_BY_DEPT.men)
  );
  assert.ok(getDepartmentNiches(CATALOG, 'men').length >= 4);
  assert.ok(getDepartmentNiches(CATALOG, 'women').length >= 4);
});

test('page directory spans 30 to 40+ navigable routes', () => {
  const uniquePaths = new Set(ALL_STATIC_PATHS);
  assert.ok(
    uniquePaths.size >= 36,
    `Expected at least 36 unique static routes, got ${uniquePaths.size}`
  );
});

test('price-asc and price-desc sorting orders items accurately', () => {
  const asc = filterAndSortProducts(CATALOG, { ...DEFAULT_FILTERS, sortBy: 'price-asc' });
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i].price >= asc[i - 1].price);
  }
  const desc = filterAndSortProducts(CATALOG, { ...DEFAULT_FILTERS, sortBy: 'price-desc' });
  for (let i = 1; i < desc.length; i++) {
    assert.ok(desc[i].price <= desc[i - 1].price);
  }
});

test('multi-facet filtering by styleEdit, color family, niche, and search works', () => {
  const quiet = filterAndSortProducts(CATALOG, {
    ...DEFAULT_FILTERS,
    styleEdit: 'quiet-luxury',
    color: 'Ivory & Chalk',
  });
  assert.ok(quiet.length > 0);
  for (const p of quiet) {
    assert.ok(p.styleEdits.includes('quiet-luxury'));
  }

  const tailoring = filterAndSortProducts(CATALOG, {
    ...DEFAULT_FILTERS,
    niche: 'Savile Tailoring',
  });
  assert.ok(tailoring.length >= 2);

  const linenSearch = filterAndSortProducts(CATALOG, {
    ...DEFAULT_FILTERS,
    search: 'Belgian Linen',
  });
  assert.ok(linenSearch.length >= 3);
});

test('calculateBagTotals enforces free shipping threshold at 5000 INR', () => {
  const under = calculateBagTotals([{ price: 3190, quantity: 1 }]);
  assert.equal(under.subtotal, 3190);
  assert.equal(under.shipping, 199);
  assert.equal(under.freeShippingRemaining, 1810);

  const over = calculateBagTotals([{ price: 5490, quantity: 1 }]);
  assert.equal(over.subtotal, 5490);
  assert.equal(over.shipping, 0);
  assert.equal(over.freeShippingRemaining, 0);
  assert.equal(over.total, 5490 + Math.round(5490 * 0.05));
});

test('buildBagItemId generates valid Firestore document IDs', () => {
  const id = buildBagItemId('br-w-01', 'Riviera Burgundy', 'UK 8');
  assert.match(id, /^[a-zA-Z0-9_\-]+$/);
});

test('validatePaymentInput validates UPI and Card details', () => {
  assert.equal(validatePaymentInput({ method: 'upi', upiId: 'arjun@okicici' }).valid, true);
  assert.equal(validatePaymentInput({ method: 'upi', upiId: 'invalid' }).valid, false);
  assert.equal(
    validatePaymentInput({
      method: 'card',
      cardNumber: '4242 4242 4242 4242',
      cardExpiry: '12/29',
      cardCvv: '842',
    }).valid,
    true
  );
  assert.equal(
    validatePaymentInput({
      method: 'card',
      cardNumber: '1234',
      cardExpiry: '12/29',
      cardCvv: '842',
    }).valid,
    false
  );
});
