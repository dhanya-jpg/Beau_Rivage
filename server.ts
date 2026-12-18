import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { CATALOG } from './src/data/catalog.ts';
import {
  calculateBagTotals,
  DEFAULT_FILTERS,
  filterAndSortProducts,
  validatePaymentInput,
} from './src/utils/catalogLogic.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize Firebase Admin solely for verifyIdToken(token) — requires no IAM
let firebaseProjectId: string | undefined;
try {
  const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      firebaseProjectId = String(parsed.projectId);
    }
  }
} catch {
  firebaseProjectId = undefined;
}

if (firebaseProjectId) {
  if (!getApps().length) {
    initializeApp({ projectId: firebaseProjectId });
  } else {
    getApp();
  }
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, brand: 'Beau Rivage', timestamp: new Date().toISOString() });
  });

  app.get('/api/catalog', (req, res) => {
    const q = req.query;
    const filtered = filterAndSortProducts(CATALOG, {
      ...DEFAULT_FILTERS,
      search: typeof q.search === 'string' ? q.search : '',
      department: typeof q.department === 'string' ? (q.department as any) : 'all',
      category: typeof q.category === 'string' ? (q.category as any) : 'all',
      niche: typeof q.niche === 'string' ? q.niche : 'all',
      styleEdit: typeof q.styleEdit === 'string' ? (q.styleEdit as any) : 'all',
      sortBy: typeof q.sortBy === 'string' ? (q.sortBy as any) : 'featured',
    });
    res.json({ count: filtered.length, products: filtered });
  });

  app.post('/api/payments/verify', async (req, res) => {
    try {
      const { items, paymentMethod, paymentDetails, shippingAddress } = req.body ?? {};

      // Optional Firebase ID token verification when authenticated
      let verifiedUid = 'guest';
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ') && firebaseProjectId) {
        const token = authHeader.slice(7).trim();
        if (token) {
          try {
            const decoded = await getAuth().verifyIdToken(token);
            verifiedUid = decoded.uid;
          } catch {
            res.status(401).json({ error: 'Authentication token is invalid or expired.' });
            return;
          }
        }
      }

      if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
        res.status(400).json({ error: 'Shopping bag must contain between 1 and 30 items.' });
        return;
      }

      if (!['upi', 'card', 'netbanking', 'cod'].includes(paymentMethod)) {
        res.status(400).json({ error: 'Unsupported payment method.' });
        return;
      }

      const paymentCheck = validatePaymentInput({
        method: paymentMethod,
        upiId: paymentDetails?.upiId,
        cardNumber: paymentDetails?.cardNumber,
        cardExpiry: paymentDetails?.cardExpiry,
        cardCvv: paymentDetails?.cardCvv,
        bankName: paymentDetails?.bankName,
      });

      if (!paymentCheck.valid) {
        res.status(400).json({ error: paymentCheck.error || 'Payment details failed validation.' });
        return;
      }

      // Validate shipping address
      const addr = shippingAddress ?? {};
      const requiredStrings = ['fullName', 'phone', 'line1', 'city', 'state', 'postalCode'];
      for (const field of requiredStrings) {
        if (typeof addr[field] !== 'string' || addr[field].trim().length < 2) {
          res.status(400).json({ error: `Invalid shipping field: ${field}` });
          return;
        }
      }

      // Recompute canonical item prices on server
      const canonicalItems: {
        productId: string;
        slug: string;
        name: string;
        colorName: string;
        colorHex: string;
        size: string;
        price: number;
        quantity: number;
      }[] = [];

      for (const rawItem of items) {
        const product = CATALOG.find((p) => p.id === rawItem?.productId);
        if (!product) {
          res.status(400).json({ error: `Unknown product ID: ${String(rawItem?.productId)}` });
          return;
        }
        const qty = Number(rawItem?.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
          res.status(400).json({ error: `Invalid quantity for ${product.name}` });
          return;
        }
        const variant =
          product.colors.find((c) => c.name === rawItem?.colorName) || product.colors[0];
        const size =
          typeof rawItem?.size === 'string' && rawItem.size.trim()
            ? rawItem.size.trim().slice(0, 16)
            : product.sizes[0];

        canonicalItems.push({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          colorName: variant.name,
          colorHex: variant.hex,
          size,
          price: product.price,
          quantity: qty,
        });
      }

      const totals = calculateBagTotals(canonicalItems);
      const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      const orderId = `ord_${Date.now()}_${randomHex.toLowerCase()}`;
      const orderNumber = `BR-${new Date().getFullYear()}-${randomHex}`;
      const paymentReference =
        paymentMethod === 'cod' ? `COD-${randomHex}` : `PAY-BR-${randomHex}`;

      res.json({
        verified: true,
        order: {
          id: orderId,
          orderNumber,
          userId: verifiedUid,
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'cod_pending' : 'paid',
          paymentReference,
          orderStatus: 'confirmed',
          subtotal: totals.subtotal,
          shipping: totals.shipping,
          tax: totals.tax,
          total: totals.total,
          items: canonicalItems,
          shippingAddress: {
            fullName: addr.fullName.trim().slice(0, 80),
            phone: addr.phone.trim().slice(0, 20),
            line1: addr.line1.trim().slice(0, 160),
            city: addr.city.trim().slice(0, 60),
            state: addr.state.trim().slice(0, 60),
            postalCode: addr.postalCode.trim().slice(0, 16),
          },
          createdAtIso: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('Payment verification error:', error);
      res.status(500).json({ error: 'Unable to process payment verification.' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Beau Rivage server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer();
