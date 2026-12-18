import assert from 'node:assert/strict';
import test from 'node:test';
import {
  base64UrlToUtf8,
  encodeGmailRawMessage,
  extractGmailHeader,
  formatDriveBytes,
  utf8ToBase64Url,
} from './workspaceApi.ts';

test('UTF-8 base64url round-trip preserves INR symbols and Unicode text', () => {
  const sample = 'Beau Rivage Order BR-2026 — Total ₹9,440 · Delivered Dec 24';
  const encoded = utf8ToBase64Url(sample);
  assert.equal(encoded.includes('+'), false);
  assert.equal(encoded.includes('/'), false);
  assert.equal(encoded.includes('='), false);
  assert.equal(base64UrlToUtf8(encoded), sample);
});

test('encodeGmailRawMessage builds multipart MIME message with UTF-8 Subject and HTML', () => {
  const raw = encodeGmailRawMessage({
    to: 'dev.dave3033@gmail.com',
    subject: 'Beau Rivage Order Confirmed — ₹9,440',
    textBody: 'Your Beau Rivage order arrives Thursday.',
    htmlBody: '<h1>Order Confirmed</h1><p>Total ₹9,440</p>',
  });
  const decoded = base64UrlToUtf8(raw);
  assert.match(decoded, /To: dev\.dave3033@gmail\.com/);
  assert.match(decoded, /Subject: =\?UTF-8\?B\?/);
  assert.match(decoded, /Content-Type: multipart\/alternative/);
  assert.match(decoded, /Total ₹9,440/);
});

test('extractGmailHeader reads case-insensitive email headers and formats Drive sizes', () => {
  const headers = [
    { name: 'subject', value: 'Atelier Invoice' },
    { name: 'From', value: 'concierge@beaurivage.maison' },
  ];
  assert.equal(extractGmailHeader(headers, 'Subject'), 'Atelier Invoice');
  assert.equal(extractGmailHeader(headers, 'FROM'), 'concierge@beaurivage.maison');
  assert.equal(formatDriveBytes('2048'), '2.0 KB');
  assert.equal(formatDriveBytes(undefined), '—');
});
