import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../data/catalog';
import { ALL_STATIC_PATHS } from '../data/pages';
import {
  DEFAULT_FILTERS,
  buildBagItemId,
  calculateBagTotals,
  filterAndSortProducts,
  validatePaymentInput,
} from './catalogLogic';

test('every product price is strictly between 3000 and 10000 INR and has >= 3 color variants', () => {
  assert.ok(CATALOG.length >= 24, 'Expected at least 24 products in catalog');
  for (const p of CATALOG) {
    assert.ok(
      p.price >= 3000 && p.price <= 10000,
      `Product ${p.id} price ${p.price} outside 3k-10k range`
    );
    assert.ok(
      p.colors.length >= 3,
      `Product ${p.id} must have at least 3 working color variants`
    );
  }
});

test('page directory spans 30 to 40+ navigable routes', () => {
  const uniquePaths = new Set(ALL_STATIC_PATHS);
  assert.ok(
    uniquePaths.size >= 34,
    `Expected at least 34 unique static routes, got ${uniquePaths.size}`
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

test('multi-facet filtering by styleEdit, color family, and search works', () => {
  const quiet = filterAndSortProducts(CATALOG, {
    ...DEFAULT_FILTERS,
    styleEdit: 'quiet-luxury',
    color: 'Ivory & Chalk',
  });
  assert.ok(quiet.length > 0);
  for (const p of quiet) {
    assert.ok(p.styleEdits.includes('quiet-luxury'));
  }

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
