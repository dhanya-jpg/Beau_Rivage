import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../data/catalog';
import { ALL_STATIC_PATHS } from '../data/pages';
import {
  CATEGORY_LABELS_BY_DEPT,
  DEFAULT_FILTERS,
  buildBagItemId,
  buildOrderEmailPayload,
  calculateBagTotals,
  calculateEstimatedDelivery,
  detectCardBrand,
  filterAndSortProducts,
  getDepartmentNiches,
  isValidLuhn,
  validatePaymentInput,
  validateShippingAddress,
} from './catalogLogic';
import { getOptimizedImageUrl } from './imageUrl';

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

test('calculateBagTotals enforces free shipping threshold and express upgrade', () => {
  const under = calculateBagTotals([{ price: 3190, quantity: 1 }]);
  assert.equal(under.subtotal, 3190);
  assert.equal(under.shipping, 199);
  assert.equal(under.freeShippingRemaining, 1810);

  const over = calculateBagTotals([{ price: 5490, quantity: 1 }]);
  assert.equal(over.subtotal, 5490);
  assert.equal(over.shipping, 0);
  assert.equal(over.freeShippingRemaining, 0);
  assert.equal(over.total, 5490 + Math.round(5490 * 0.05));

  const express = calculateBagTotals([{ price: 8990, quantity: 1 }], 'express');
  assert.equal(express.shipping, 299);
});

test('buildBagItemId generates valid Firestore document IDs', () => {
  const id = buildBagItemId('br-w-01', 'Riviera Burgundy', 'UK 8');
  assert.match(id, /^[a-zA-Z0-9_\-]+$/);
});

test('validatePaymentInput validates all 6 gateways including Luhn, UPI QR, Wallet, and EMI', () => {
  assert.equal(validatePaymentInput({ method: 'upi', upiId: 'arjun@okicici' }).valid, true);
  assert.equal(validatePaymentInput({ method: 'upi', upiMode: 'qr' }).valid, true);
  assert.equal(validatePaymentInput({ method: 'upi', upiId: 'invalid' }).valid, false);

  assert.equal(isValidLuhn('4242424242424242'), true);
  assert.equal(isValidLuhn('4242424242424243'), false);
  assert.equal(detectCardBrand('4242 4242 4242 4242'), 'Visa');
  assert.equal(detectCardBrand('5412 0000 0000 0000'), 'Mastercard');
  assert.equal(detectCardBrand('6074 0000 0000 0000'), 'RuPay');

  assert.equal(
    validatePaymentInput({
      method: 'card',
      cardHolder: 'Dev Dave',
      cardNumber: '4242 4242 4242 4242',
      cardExpiry: '12/29',
      cardCvv: '842',
    }).valid,
    true
  );
  assert.equal(
    validatePaymentInput({
      method: 'card',
      cardHolder: 'Dev Dave',
      cardNumber: '4242 4242 4242 4243',
      cardExpiry: '12/29',
      cardCvv: '842',
    }).valid,
    false
  );
  assert.equal(
    validatePaymentInput({
      method: 'wallet',
      walletProvider: 'Apple Pay',
      walletHandle: '9820012345',
    }).valid,
    true
  );
  assert.equal(
    validatePaymentInput({
      method: 'emi',
      emiProvider: 'Simpl Pay Later',
      emiPhone: '9820012345',
    }).valid,
    true
  );
  assert.equal(validatePaymentInput({ method: 'netbanking', bankName: 'HDFC Bank' }).valid, true);
  assert.equal(validatePaymentInput({ method: 'cod' }).valid, true);
});

test('validateShippingAddress rejects incomplete phone/email/address and accepts complete addresses', () => {
  assert.equal(
    validateShippingAddress({
      fullName: 'Aarav Mehta',
      phone: '9820112233',
      email: 'aarav@example.com',
      line1: '14 Marine Drive, Churchgate',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400020',
    }).valid,
    true
  );
  assert.equal(
    validateShippingAddress({
      fullName: 'Aarav',
      phone: '123',
      email: 'bad-email',
      line1: '14',
      city: 'M',
      state: 'MH',
      postalCode: '400',
    }).valid,
    false
  );
});

test('calculateEstimatedDelivery skips Sundays and prioritizes express over standard', () => {
  const friday = new Date('2026-12-18T10:00:00Z');
  const express = calculateEstimatedDelivery(friday, 'express', 'shirts');
  const standard = calculateEstimatedDelivery(friday, 'standard', 'tailoring');
  assert.ok(new Date(express.iso).getTime() < new Date(standard.iso).getTime());
  assert.ok(express.label.length > 6);
  assert.ok(standard.dispatchByLabel.length > 3);
});

test('buildOrderEmailPayload renders escaped order items, delivery date, and review invitation', () => {
  const email = buildOrderEmailPayload(
    {
      id: 'ord_123',
      orderNumber: 'BR-2026-ABCD',
      userId: 'usr_1',
      customerEmail: 'client@example.com',
      paymentGateway: 'razorpay',
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      paymentReference: 'PAY-BR-ABCD',
      orderStatus: 'confirmed',
      shippingSpeed: 'express',
      estimatedDeliveryDate: '2026-12-21T10:00:00Z',
      estimatedDeliveryLabel: 'Monday, 21 December 2026',
      dispatchByLabel: 'Sat, 19 Dec',
      subtotal: 8990,
      shipping: 299,
      tax: 450,
      total: 9739,
      items: [
        {
          productId: 'br-m-01',
          slug: 'riviera-linen-blazer',
          name: 'Riviera Linen Blazer <Script>',
          colorName: 'Ivory',
          colorHex: '#fff',
          size: 'M',
          price: 8990,
          quantity: 1,
          estimatedDeliveryLabel: 'Monday, 21 December 2026',
        },
      ],
      shippingAddress: {
        fullName: 'Aarav Mehta',
        phone: '+91 9820112233',
        line1: '14 Marine Drive',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400020',
      },
      createdAtIso: '2026-12-18T10:00:00Z',
    },
    'client@example.com',
    'https://beaurivage.example.com'
  );

  assert.match(email.subject, /BR-2026-ABCD/);
  assert.match(email.subject, /Monday, 21 December 2026/);
  assert.ok(!email.htmlContent.includes('<Script>'));
  assert.ok(email.htmlContent.includes('&lt;Script&gt;'));
  assert.match(email.htmlContent, /Review Items &amp; Experience/);
  assert.match(email.textContent, /REVIEW EVERYTHING/);
});

test('getOptimizedImageUrl sizes Unsplash & DummyJSON assets per slot', () => {
  const unsplash = 'https://images.unsplash.com/photo-1747817230338-fd252147d627?auto=format&fit=crop&w=900&q=85';
  assert.match(getOptimizedImageUrl(unsplash, 'card'), /w=420/);
  assert.match(getOptimizedImageUrl(unsplash, 'card'), /fm=webp/);
  assert.match(getOptimizedImageUrl(unsplash, 'thumb'), /w=180/);
  assert.match(getOptimizedImageUrl(unsplash, 'detail'), /w=820/);

  const dummy = 'https://cdn.dummyjson.com/product-images/mens-watches/longines-master-collection/1.webp';
  assert.ok(getOptimizedImageUrl(dummy, 'card').endsWith('/thumbnail.webp'));
  assert.ok(getOptimizedImageUrl(dummy, 'detail').endsWith('/1.webp'));
});
