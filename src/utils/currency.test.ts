import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURRENCY_LIST,
  convertFromINR,
  formatCurrency,
  formatCurrencyCompact,
  formatCurrencyRange,
  normalizeCurrency,
} from './currency.ts';
import {
  buildSignInEmailPayload,
  buildSignInSmsBody,
  formatAuthProviderLabel,
  isValidE164Phone,
  maskEmailAddress,
  maskPhoneNumber,
  normalizePhoneToE164,
} from './signInAlert.ts';

test('supports exactly INR, USD, CAD, AUD, EUR, and GBP', () => {
  const codes = CURRENCY_LIST.map((c) => c.code);
  assert.deepEqual(codes, ['INR', 'USD', 'CAD', 'AUD', 'EUR', 'GBP']);
});

test('convertFromINR preserves INR exactly and converts foreign currencies', () => {
  assert.equal(convertFromINR(5000, 'INR'), 5000);
  assert.equal(convertFromINR(5000, 'USD'), 59.5);
  assert.equal(convertFromINR(5000, 'CAD'), 82.5);
  assert.equal(convertFromINR(5000, 'AUD'), 91);
  assert.equal(convertFromINR(5000, 'EUR'), 55);
  assert.equal(convertFromINR(5000, 'GBP'), 47);
});

test('normalizeCurrency falls back to INR on invalid values', () => {
  assert.equal(normalizeCurrency('EUR'), 'EUR');
  assert.equal(normalizeCurrency('JPY'), 'INR');
  assert.equal(normalizeCurrency(null), 'INR');
});

test('formatCurrency displays currency symbol and expected precision', () => {
  assert.match(formatCurrency(6500, 'INR'), /6,500/);
  assert.match(formatCurrency(6500, 'USD'), /^\$77\.35$/);
  assert.match(formatCurrency(6500, 'EUR'), /€71\.50/);
  assert.match(formatCurrency(6500, 'GBP'), /£61\.10/);
  assert.match(formatCurrency(6500, 'CAD'), /^CA\$107\.25$/);
  assert.match(formatCurrency(6500, 'AUD'), /^A\$118\.30$/);
});

test('formatCurrencyCompact and formatCurrencyRange produce concise labels', () => {
  assert.match(formatCurrencyCompact(5000, 'USD'), /^\$60$/);
  assert.match(formatCurrencyRange(3000, 10000, 'GBP'), /£28.*£94/);
});

test('sign-in alert helpers normalize and validate E.164 phone numbers', () => {
  assert.equal(normalizePhoneToE164('98765 43210', '+91'), '+919876543210');
  assert.equal(normalizePhoneToE164('+1 (415) 555-2671', '+91'), '+14155552671');
  assert.equal(isValidE164Phone('+919876543210'), true);
  assert.equal(isValidE164Phone('9876543210'), false);
  assert.equal(isValidE164Phone('+01234'), false);
});

test('sign-in alert masking and provider labels behave cleanly', () => {
  assert.equal(maskPhoneNumber('+919876543210'), '+91••••3210');
  assert.equal(maskEmailAddress('client@example.com'), 'cl***@example.com');
  assert.equal(formatAuthProviderLabel('google.com'), 'Google Account');
  assert.equal(formatAuthProviderLabel('phone'), 'Phone Number (SMS OTP)');
  assert.equal(formatAuthProviderLabel('password'), 'Email & Password');
});

test('buildSignInEmailPayload escapes untrusted name and includes method', () => {
  const payload = buildSignInEmailPayload({
    recipientEmail: 'alice@example.com',
    displayName: '<script>alert(1)</script>',
    signInProvider: 'google.com',
    action: 'signin',
    timestampIso: '2026-12-22T10:00:00.000Z',
    appOrigin: 'https://beaurivage.example',
  });
  assert.match(payload.subject, /Google Account/);
  assert.equal(payload.htmlContent.includes('<script>'), false);
  assert.equal(payload.htmlContent.includes('&lt;script&gt;'), true);
  assert.match(payload.textContent, /alice@example\.com/);
});

test('buildSignInSmsBody includes masked phone and action', () => {
  const body = buildSignInSmsBody({
    displayName: 'Aarav',
    action: 'signup',
    phoneNumber: '+919876543210',
    timestampIso: '2026-12-22T10:00:00.000Z',
  });
  assert.match(body, /Aarav/);
  assert.match(body, /new account registration/);
  assert.match(body, /\+91••••3210/);
});
