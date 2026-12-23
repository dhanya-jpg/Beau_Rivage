import assert from 'node:assert/strict';
import test from 'node:test';
import {
  base64UrlToUtf8,
  buildOrderGoogleDocText,
  encodeGmailRawMessage,
  extractGmailHeader,
  extractGoogleDocText,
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

test('extractGoogleDocText flattens paragraphs, tables, and handles empty bodies', () => {
  const doc = {
    body: {
      content: [
        {
          paragraph: {
            elements: [{ textRun: { content: 'Beau Rivage Fitting Notes\n' } }],
          },
        },
        {
          table: {
            tableRows: [
              {
                tableCells: [
                  {
                    content: [
                      { paragraph: { elements: [{ textRun: { content: 'Garment\n' } }] } },
                    ],
                  },
                  {
                    content: [
                      { paragraph: { elements: [{ textRun: { content: 'Size\n' } }] } },
                    ],
                  },
                ],
              },
              {
                tableCells: [
                  {
                    content: [
                      { paragraph: { elements: [{ textRun: { content: 'Riviera Linen Blazer\n' } }] } },
                    ],
                  },
                  {
                    content: [
                      { paragraph: { elements: [{ textRun: { content: 'M\n' } }] } },
                    ],
                  },
                ],
              },
            ],
          },
        },
      ],
    },
  };
  const text = extractGoogleDocText(doc);
  assert.match(text, /Beau Rivage Fitting Notes/);
  assert.match(text, /Garment \| Size/);
  assert.match(text, /Riviera Linen Blazer \| M/);
  assert.equal(extractGoogleDocText(null), '');
  assert.equal(extractGoogleDocText({ body: {} }), '');
});

test('buildOrderGoogleDocText formats order items, address, and totals for Google Docs export', () => {
  const text = buildOrderGoogleDocText({
    id: 'ord_1',
    orderNumber: 'BR-2026-8841',
    userId: 'usr_1',
    customerEmail: 'dev.dave3033@gmail.com',
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    paymentReference: 'UPI-1234',
    orderStatus: 'confirmed',
    estimatedDeliveryLabel: '28 Dec 2026',
    subtotal: 8000,
    shipping: 0,
    tax: 1440,
    total: 9440,
    createdAtIso: '2026-12-23T09:00:00.000Z',
    shippingAddress: {
      fullName: 'Aarav Mehta',
      phone: '+919876543210',
      email: 'dev.dave3033@gmail.com',
      line1: '14 Marine Drive',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
    },
    items: [
      {
        productId: 'p1',
        slug: 'riviera-linen-blazer',
        name: 'Riviera Linen Blazer',
        colorName: 'Ecru',
        colorHex: '#EDE6DB',
        size: 'M',
        price: 8000,
        quantity: 1,
      },
    ],
  });
  assert.match(text, /BEAU RIVAGE — ORDER SUMMARY & INVOICE/);
  assert.match(text, /Order Number: BR-2026-8841/);
  assert.match(text, /1\. Riviera Linen Blazer \(Ecru, Size M\) — Qty 1 × ₹8,000/);
  assert.match(text, /14 Marine Drive, Mumbai, Maharashtra 400001/);
  assert.match(text, /Grand Total: ₹9,440/);
});
