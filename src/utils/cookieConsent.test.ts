import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  createCookieConsent,
  parseCookieConsent,
} from './cookieConsent';

test('createCookieConsent always enforces essential=true and records timestamp', () => {
  const fixed = new Date('2026-12-23T12:00:00.000Z');
  const consent = createCookieConsent(true, false, fixed);
  assert.equal(consent.essential, true);
  assert.equal(consent.preferences, true);
  assert.equal(consent.analytics, false);
  assert.equal(consent.version, 1);
  assert.equal(consent.decidedAtIso, '2026-12-23T12:00:00.000Z');
  assert.equal(COOKIE_CONSENT_STORAGE_KEY, 'br_cookie_consent_v1');
});

test('parseCookieConsent validates stored JSON and rejects corrupted values', () => {
  const valid = JSON.stringify({
    essential: true,
    preferences: true,
    analytics: false,
    decidedAtIso: '2026-12-23T12:00:00.000Z',
    version: 1,
  });
  const parsed = parseCookieConsent(valid);
  assert.ok(parsed);
  assert.equal(parsed.essential, true);
  assert.equal(parsed.preferences, true);
  assert.equal(parsed.analytics, false);

  // Even if essential is tampered to false, parser normalizes it to true
  const tampered = JSON.stringify({
    essential: false,
    preferences: false,
    analytics: true,
    decidedAtIso: '2026-12-23T12:00:00.000Z',
    version: 1,
  });
  assert.equal(parseCookieConsent(tampered)?.essential, true);

  assert.equal(parseCookieConsent(null), null);
  assert.equal(parseCookieConsent(''), null);
  assert.equal(parseCookieConsent('{bad json'), null);
  assert.equal(parseCookieConsent(JSON.stringify({ version: 2 })), null);
});
