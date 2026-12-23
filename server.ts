import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import nodemailer from 'nodemailer';
import { CATALOG } from './src/data/catalog.ts';
import type {
  CustomerOrder,
  CustomerOrderItem,
  EmailReceiptSummary,
  PaymentGatewayBrand,
  PaymentMethod,
  ProductReview,
  ShippingSpeed,
  SignInAlertSummary,
} from './src/types/fashion.ts';
import {
  buildOrderEmailPayload,
  calculateBagTotals,
  calculateEstimatedDelivery,
  DEFAULT_FILTERS,
  filterAndSortProducts,
  validatePaymentInput,
  validateShippingAddress,
} from './src/utils/catalogLogic.ts';
import {
  buildSignInEmailPayload,
  buildSignInSmsBody,
  formatAuthProviderLabel,
  isValidE164Phone,
  maskPhoneNumber,
} from './src/utils/signInAlert.ts';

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

const serverReviews: ProductReview[] = [];
const signInAlertCooldown = new Map<string, number>();
const SIGNIN_ALERT_COOLDOWN_MS = 15_000;

async function verifyBearerUser(req: express.Request): Promise<{
  uid: string;
  email?: string;
  name?: string;
  phoneNumber?: string;
  signInProvider?: string;
} | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  if (!firebaseProjectId) {
    return null;
  }

  try {
    const decoded = await getAuth().verifyIdToken(token);
    const provider =
      typeof decoded.firebase?.sign_in_provider === 'string'
        ? decoded.firebase.sign_in_provider
        : undefined;
    return {
      uid: decoded.uid,
      email: typeof decoded.email === 'string' ? decoded.email : undefined,
      name: typeof decoded.name === 'string' ? decoded.name : undefined,
      phoneNumber: typeof decoded.phone_number === 'string' ? decoded.phone_number : undefined,
      signInProvider: provider,
    };
  } catch {
    return null;
  }
}

function normalizeTwilioFromNumber(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (/^[1-9]\d{6,14}$/.test(cleaned)) return `+${cleaned}`;
  return cleaned;
}

function getTwilioConfig() {
  const accountSid = (process.env.TWILIO_ACCOUNT_SID || '').replace(/\s+/g, '');
  const authToken = (process.env.TWILIO_AUTH_TOKEN || '').replace(/\s+/g, '');
  const fromNumber = normalizeTwilioFromNumber(process.env.TWILIO_FROM_NUMBER || '');
  const sidPresent = Boolean(accountSid);
  const tokenPresent = Boolean(authToken);
  const fromPresent = Boolean(fromNumber);
  const validSid = /^AC[a-zA-Z0-9]{32}$/.test(accountSid);
  const validFrom = isValidE164Phone(fromNumber);
  const configured = Boolean(validSid && tokenPresent && validFrom);

  let status: 'ready' | 'missing_vars' | 'invalid_sid' | 'invalid_from' = 'ready';
  if (!sidPresent || !tokenPresent || !fromPresent) {
    status = 'missing_vars';
  } else if (!validSid) {
    status = 'invalid_sid';
  } else if (!validFrom) {
    status = 'invalid_from';
  }

  return {
    accountSid,
    authToken,
    fromNumber,
    configured,
    status,
    sidPresent,
    tokenPresent,
    fromPresent,
    validSid,
    validFrom,
  };
}

async function dispatchSignInSms(
  toPhone: string,
  bodyText: string
): Promise<{ sent: boolean; mode: 'twilio' | 'unconfigured'; note: string }> {
  const cfg = getTwilioConfig();
  if (!cfg.configured) {
    const reason =
      cfg.status === 'invalid_sid'
        ? 'TWILIO_ACCOUNT_SID must start with "AC" followed by 32 alphanumeric characters.'
        : cfg.status === 'invalid_from'
          ? 'TWILIO_FROM_NUMBER must be a valid E.164 phone number (e.g., +15551234567).'
          : 'Twilio SMS secrets (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) are missing.';
    return {
      sent: false,
      mode: 'unconfigured',
      note: reason,
    };
  }
  if (!isValidE164Phone(toPhone)) {
    return {
      sent: false,
      mode: 'unconfigured',
      note: 'Verified phone number is not in valid E.164 format.',
    };
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.accountSid)}/Messages.json`;
  const authHeader = `Basic ${Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString('base64')}`;
  const form = new URLSearchParams({
    To: toPhone.trim(),
    From: cfg.fromNumber,
    Body: bodyText.slice(0, 600),
  });

  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      console.warn('Twilio SMS dispatch failed with HTTP status:', resp.status);
      return {
        sent: false,
        mode: 'unconfigured',
        note: `SMS provider rejected the request (HTTP ${resp.status}). Verify Twilio credentials and sender number.`,
      };
    }
    return {
      sent: true,
      mode: 'twilio',
      note: `Security SMS sent to ${maskPhoneNumber(toPhone)}`,
    };
  } catch {
    console.warn('Twilio SMS dispatch timed out or failed.');
    return {
      sent: false,
      mode: 'unconfigured',
      note: 'Unable to reach SMS provider right now. Check Twilio configuration.',
    };
  }
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function getSmtpConfig() {
  const smtpHost = process.env.SMTP_HOST?.trim() || '';
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const rawPass = process.env.SMTP_PASS?.trim() || '';
  const isGmailHost = /gmail\.com|googlemail\.com/i.test(smtpHost);
  const smtpPass = rawPass && isGmailHost ? rawPass.replace(/\s+/g, '') : rawPass;
  const parsedPort = Number(process.env.SMTP_PORT);
  const smtpPort = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 587;
  const rawFrom = process.env.MAIL_FROM?.trim() || '';
  const hasPlaceholderDomain = /beaurivage\.maison/i.test(rawFrom);
  const fromMatchesUser = smtpUser && rawFrom.toLowerCase().includes(smtpUser.toLowerCase());
  const mailFrom = sanitizeHeaderValue(
    isGmailHost
      ? fromMatchesUser
        ? rawFrom
        : smtpUser
          ? `Beau Rivage Maison <${smtpUser}>`
          : 'Beau Rivage Maison <concierge@beaurivage.maison>'
      : rawFrom && rawFrom.includes('@') && !hasPlaceholderDomain
        ? rawFrom
        : smtpUser
          ? `Beau Rivage Maison <${smtpUser}>`
          : 'Beau Rivage Maison <concierge@beaurivage.maison>'
  );
  const configured = Boolean(smtpHost && smtpUser && smtpPass);
  return { smtpHost, smtpUser, smtpPass, smtpPort, mailFrom, isGmailHost, configured };
}

function createSmtpTransporter(cfg: ReturnType<typeof getSmtpConfig>, portOverride?: number) {
  const port = portOverride ?? cfg.smtpPort;
  return nodemailer.createTransport({
    host: cfg.smtpHost,
    port,
    secure: port === 465,
    auth: { user: cfg.smtpUser, pass: cfg.smtpPass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    tls: { minVersion: 'TLSv1.2' },
  });
}

function formatSmtpFailureHint(errCode: string, isGmailHost: boolean): string {
  if (errCode === 'EAUTH' || errCode === 'SMTP_535' || errCode === 'SMTP_534') {
    return isGmailHost
      ? `SMTP authentication failed (${errCode}). For Gmail, use your full email as SMTP_USER and a 16-character Google App Password (not your normal password) as SMTP_PASS.`
      : `SMTP authentication failed (${errCode}). Verify SMTP_USER and SMTP_PASS.`;
  }
  if (
    errCode === 'ETIMEDOUT' ||
    errCode === 'ECONNECTION' ||
    errCode === 'ECONNREFUSED' ||
    errCode === 'ESOCKET'
  ) {
    return `Could not reach SMTP server (${errCode}). Check SMTP_HOST/SMTP_PORT or send directly via Gmail.`;
  }
  return `SMTP dispatch failed (${errCode}). Check SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS.`;
}

async function dispatchTransactionalEmail(
  recipientEmail: string,
  subject: string,
  htmlContent: string,
  textContent: string
): Promise<EmailReceiptSummary> {
  const sentAtIso = new Date().toISOString();
  const messageId = `<br-${crypto.randomBytes(6).toString('hex')}@beaurivage.maison>`;
  const safeRecipient = sanitizeHeaderValue(recipientEmail);
  const safeSubject = sanitizeHeaderValue(subject);
  const cfg = getSmtpConfig();

  if (cfg.configured) {
    const portsToTry = cfg.isGmailHost
      ? [cfg.smtpPort, cfg.smtpPort === 465 ? 587 : 465]
      : [cfg.smtpPort];

    let lastErrCode = 'SMTP_ERROR';
    for (let i = 0; i < portsToTry.length; i += 1) {
      const activePort = portsToTry[i];
      try {
        const transporter = createSmtpTransporter(cfg, activePort);
        const info = await transporter.sendMail({
          from: cfg.mailFrom,
          to: safeRecipient,
          subject: safeSubject,
          text: textContent,
          html: htmlContent,
        });
        return {
          sentTo: safeRecipient,
          subject: safeSubject,
          deliveryMode: 'smtp',
          deliveryNote: `Delivered directly to ${safeRecipient} via ${cfg.smtpHost}:${activePort}`,
          messageId: info.messageId || messageId,
          htmlContent,
          textContent,
          sentAtIso,
        };
      } catch (err: unknown) {
        const e = err as { code?: unknown; responseCode?: unknown };
        lastErrCode =
          typeof e?.code === 'string'
            ? e.code
            : typeof e?.responseCode === 'number'
              ? `SMTP_${e.responseCode}`
              : 'SMTP_ERROR';
        const isRetryableConn = ['ETIMEDOUT', 'ECONNECTION', 'ECONNREFUSED', 'ESOCKET'].includes(
          lastErrCode
        );
        console.warn(
          `SMTP send attempt failed on ${cfg.smtpHost}:${activePort}:`,
          lastErrCode
        );
        if (!isRetryableConn) break;
      }
    }

    return {
      sentTo: safeRecipient,
      subject: safeSubject,
      deliveryMode: 'inbox_preview',
      deliveryNote: formatSmtpFailureHint(lastErrCode, cfg.isGmailHost),
      messageId,
      htmlContent,
      textContent,
      sentAtIso,
    };
  }

  return {
    sentTo: safeRecipient,
    subject: safeSubject,
    deliveryMode: 'inbox_preview',
    deliveryNote: 'SMTP secrets not set yet — showing in-app confirmation email only.',
    messageId,
    htmlContent,
    textContent,
    sentAtIso,
  };
}

function resolveAppOrigin(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`;
  return `${String(proto).split(',')[0].trim()}://${String(host).split(',')[0].trim()}`;
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    const cfg = getSmtpConfig();
    const twilio = getTwilioConfig();
    res.json({
      ok: true,
      brand: 'Beau Rivage',
      smtpConfigured: cfg.configured,
      smsConfigured: twilio.configured,
      smsStatus: twilio.status,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/twilio/verify', async (req, res) => {
    const authUser = await verifyBearerUser(req);
    if (firebaseProjectId && !authUser) {
      res.status(401).json({ error: 'Authentication required to verify Twilio SMS delivery.' });
      return;
    }
    const cfg = getTwilioConfig();
    if (!cfg.configured) {
      res.json({
        configured: false,
        ok: false,
        status: cfg.status,
        message:
          cfg.status === 'invalid_sid'
            ? 'TWILIO_ACCOUNT_SID must start with "AC" followed by 32 alphanumeric characters.'
            : cfg.status === 'invalid_from'
              ? 'TWILIO_FROM_NUMBER must be a valid E.164 phone number (e.g., +15551234567).'
              : 'Twilio environment variables are incomplete.',
      });
      return;
    }
    try {
      const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.accountSid)}.json`;
      const authHeader = `Basic ${Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString('base64')}`;
      const resp = await fetch(endpoint, {
        method: 'GET',
        headers: { Authorization: authHeader },
        signal: AbortSignal.timeout(8000),
      });
      if (!resp.ok) {
        res.json({
          configured: true,
          ok: false,
          status: `http_${resp.status}`,
          message: `Twilio rejected credentials (HTTP ${resp.status}). Verify TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.`,
        });
        return;
      }
      res.json({
        configured: true,
        ok: true,
        status: 'ready',
        message: 'Connected cleanly to Twilio SMS API.',
      });
    } catch {
      res.json({
        configured: true,
        ok: false,
        status: 'network_error',
        message: 'Unable to reach Twilio API right now.',
      });
    }
  });

  app.post('/api/auth/notify-signin', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser) {
        res.status(401).json({ error: 'Authentication required to send sign-in notification.' });
        return;
      }

      const rawAction = req.body?.action;
      const action: 'signin' | 'signup' = rawAction === 'signup' ? 'signup' : 'signin';
      const nowMs = Date.now();
      const sentAtIso = new Date(nowMs).toISOString();
      const provider = authUser.signInProvider || 'password';
      const providerLabel = formatAuthProviderLabel(provider);

      // Rate-limit sign-in notifications per user to avoid email/SMS spam
      if (signInAlertCooldown.size > 1000) {
        for (const [k, ts] of signInAlertCooldown.entries()) {
          if (nowMs - ts > SIGNIN_ALERT_COOLDOWN_MS) signInAlertCooldown.delete(k);
        }
      }
      const lastSent = signInAlertCooldown.get(authUser.uid) || 0;
      const prefersSms = provider === 'phone' && Boolean(authUser.phoneNumber);

      if (nowMs - lastSent < SIGNIN_ALERT_COOLDOWN_MS) {
        const cooldownAlert: SignInAlertSummary = {
          channel: prefersSms ? 'sms' : 'email',
          target: prefersSms
            ? maskPhoneNumber(authUser.phoneNumber || '')
            : authUser.email || 'Account',
          provider: providerLabel,
          action,
          deliveryMode: 'cooldown',
          deliveryNote: 'A sign-in alert was already sent moments ago.',
          sentAtIso,
        };
        res.json({ sent: false, alert: cooldownAlert });
        return;
      }
      signInAlertCooldown.set(authUser.uid, nowMs);

      if (prefersSms && authUser.phoneNumber) {
        const smsBody = buildSignInSmsBody({
          displayName: authUser.name,
          action,
          phoneNumber: authUser.phoneNumber,
          timestampIso: sentAtIso,
        });
        const smsResult = await dispatchSignInSms(authUser.phoneNumber, smsBody);
        const smsAlert: SignInAlertSummary = {
          channel: 'sms',
          target: maskPhoneNumber(authUser.phoneNumber),
          provider: providerLabel,
          action,
          deliveryMode: smsResult.mode,
          deliveryNote: smsResult.note,
          sentAtIso,
          textContent: smsBody,
        };
        res.json({ sent: smsResult.sent, alert: smsAlert });
        return;
      }

      if (!authUser.email) {
        const missingAlert: SignInAlertSummary = {
          channel: 'email',
          target: 'Unavailable',
          provider: providerLabel,
          action,
          deliveryMode: 'unconfigured',
          deliveryNote: 'No verified email or phone number is attached to this account.',
          sentAtIso,
        };
        res.json({ sent: false, alert: missingAlert });
        return;
      }

      const payload = buildSignInEmailPayload({
        recipientEmail: authUser.email,
        displayName: authUser.name,
        signInProvider: provider,
        action,
        timestampIso: sentAtIso,
        appOrigin: resolveAppOrigin(req),
      });
      const receipt = await dispatchTransactionalEmail(
        authUser.email,
        payload.subject,
        payload.htmlContent,
        payload.textContent
      );
      const emailAlert: SignInAlertSummary = {
        channel: 'email',
        target: authUser.email,
        provider: providerLabel,
        action,
        deliveryMode: receipt.deliveryMode === 'smtp' ? 'smtp' : 'unconfigured',
        deliveryNote:
          receipt.deliveryMode === 'smtp'
            ? `Security email sent to ${authUser.email}`
            : receipt.deliveryNote || 'Server SMTP did not deliver the alert.',
        sentAtIso,
        subject: payload.subject,
        htmlContent: payload.htmlContent,
        textContent: payload.textContent,
      };
      res.json({ sent: receipt.deliveryMode === 'smtp', alert: emailAlert });
    } catch (error) {
      console.error('Sign-in alert error:', error);
      res.status(500).json({ error: 'Unable to dispatch sign-in alert.' });
    }
  });

  app.post('/api/smtp/verify', async (req, res) => {
    const authUser = await verifyBearerUser(req);
    if (firebaseProjectId && !authUser) {
      res.status(401).json({ error: 'Authentication required to verify SMTP delivery.' });
      return;
    }
    const cfg = getSmtpConfig();
    if (!cfg.configured) {
      res.json({
        configured: false,
        ok: false,
        message: 'SMTP environment variables are incomplete.',
      });
      return;
    }
    try {
      const transporter = createSmtpTransporter(cfg);
      await transporter.verify();
      res.json({
        configured: true,
        ok: true,
        host: cfg.smtpHost,
        port: cfg.smtpPort,
        secure: cfg.smtpPort === 465,
        message: `Connected cleanly to ${cfg.smtpHost}:${cfg.smtpPort}`,
      });
    } catch (err: unknown) {
      const e = err as { code?: unknown; responseCode?: unknown };
      const code =
        typeof e?.code === 'string'
          ? e.code
          : typeof e?.responseCode === 'number'
            ? `SMTP_${e.responseCode}`
            : 'SMTP_ERROR';
      res.json({
        configured: true,
        ok: false,
        host: cfg.smtpHost,
        port: cfg.smtpPort,
        secure: cfg.smtpPort === 465,
        code,
        message: `SMTP connection failed (${code}). Check host, port, username, and App Password.`,
      });
    }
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
      const authUser = await verifyBearerUser(req);
      if (firebaseProjectId && !authUser) {
        res.status(401).json({ error: 'Please sign in or create an account before completing your purchase.' });
        return;
      }

      const {
        items,
        paymentGateway = 'razorpay',
        paymentMethod,
        paymentDetails,
        shippingAddress,
        shippingSpeed = 'standard',
      } = req.body ?? {};

      if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
        res.status(400).json({ error: 'Shopping bag must contain between 1 and 30 items.' });
        return;
      }

      const allowedGateways: PaymentGatewayBrand[] = ['razorpay', 'stripe', 'cashfree'];
      const normalizedGateway: PaymentGatewayBrand = allowedGateways.includes(paymentGateway)
        ? paymentGateway
        : 'razorpay';

      const allowedMethods: PaymentMethod[] = ['upi', 'card', 'netbanking', 'wallet', 'emi', 'cod'];
      if (!allowedMethods.includes(paymentMethod)) {
        res.status(400).json({ error: 'Unsupported payment method selected.' });
        return;
      }

      const normalizedSpeed: ShippingSpeed = shippingSpeed === 'express' ? 'express' : 'standard';

      const paymentCheck = validatePaymentInput({
        method: paymentMethod,
        upiMode: paymentDetails?.upiMode,
        upiId: paymentDetails?.upiId,
        cardHolder: paymentDetails?.cardHolder,
        cardNumber: paymentDetails?.cardNumber,
        cardExpiry: paymentDetails?.cardExpiry,
        cardCvv: paymentDetails?.cardCvv,
        bankName: paymentDetails?.bankName,
        walletProvider: paymentDetails?.walletProvider,
        walletHandle: paymentDetails?.walletHandle,
        emiProvider: paymentDetails?.emiProvider,
        emiPhone: paymentDetails?.emiPhone,
      });

      if (!paymentCheck.valid) {
        res.status(400).json({ error: paymentCheck.error || 'Payment details failed validation.' });
        return;
      }

      const addr = shippingAddress ?? {};
      const customerEmail =
        typeof addr.email === 'string' && addr.email.trim()
          ? addr.email.trim()
          : authUser?.email || '';

      const addressCheck = validateShippingAddress({
        fullName: addr.fullName,
        phone: addr.phone,
        email: customerEmail,
        line1: addr.line1,
        landmark: addr.landmark,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
      });

      if (!addressCheck.valid) {
        res.status(400).json({ error: addressCheck.error || 'Invalid shipping address.' });
        return;
      }

      const now = new Date();
      const orderDelivery = calculateEstimatedDelivery(now, normalizedSpeed);

      // Recompute canonical item prices & individual delivery dates on server
      const canonicalItems: CustomerOrderItem[] = [];
      let latestDeliveryIso = orderDelivery.iso;
      let latestDeliveryLabel = orderDelivery.label;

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
        const itemDelivery = calculateEstimatedDelivery(now, normalizedSpeed, product.category);
        if (new Date(itemDelivery.iso).getTime() >= new Date(latestDeliveryIso).getTime()) {
          latestDeliveryIso = itemDelivery.iso;
          latestDeliveryLabel = itemDelivery.label;
        }

        canonicalItems.push({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          fabric: product.fabric,
          imageUrl: product.imageUrl,
          colorName: variant.name,
          colorHex: variant.hex,
          size,
          price: product.price,
          quantity: qty,
          estimatedDeliveryDate: itemDelivery.iso,
          estimatedDeliveryLabel: itemDelivery.label,
        });
      }

      const totals = calculateBagTotals(canonicalItems, normalizedSpeed);
      const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      const orderId = `ord_${Date.now()}_${randomHex.toLowerCase()}`;
      const orderNumber = `BR-${new Date().getFullYear()}-${randomHex}`;
      const gatewayCode = normalizedGateway.slice(0, 3).toUpperCase();
      const paymentReference =
        paymentMethod === 'cod'
          ? `COD-${gatewayCode}-${randomHex}`
          : `${gatewayCode}-${paymentMethod.toUpperCase()}-${randomHex}`;

      const verifiedOrder: CustomerOrder = {
        id: orderId,
        orderNumber,
        userId: authUser?.uid || 'verified-client',
        customerEmail: customerEmail.slice(0, 120),
        paymentGateway: normalizedGateway,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'cod_pending' : 'paid',
        paymentReference,
        orderStatus: 'confirmed',
        shippingSpeed: normalizedSpeed,
        estimatedDeliveryDate: latestDeliveryIso,
        estimatedDeliveryLabel: latestDeliveryLabel,
        dispatchByLabel: orderDelivery.dispatchByLabel,
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        tax: totals.tax,
        total: totals.total,
        items: canonicalItems,
        shippingAddress: {
          fullName: addr.fullName.trim().slice(0, 80),
          phone: addr.phone.trim().slice(0, 20),
          email: customerEmail.slice(0, 120),
          line1: addr.line1.trim().slice(0, 160),
          ...(typeof addr.landmark === 'string' && addr.landmark.trim()
            ? { landmark: addr.landmark.trim().slice(0, 100) }
            : {}),
          city: addr.city.trim().slice(0, 60),
          state: addr.state.trim().slice(0, 60),
          postalCode: addr.postalCode.trim().slice(0, 16),
        },
        createdAtIso: now.toISOString(),
      };

      const emailPayload = buildOrderEmailPayload(
        verifiedOrder,
        customerEmail,
        resolveAppOrigin(req)
      );
      const emailReceipt = await dispatchTransactionalEmail(
        customerEmail,
        emailPayload.subject,
        emailPayload.htmlContent,
        emailPayload.textContent
      );
      verifiedOrder.emailReceipt = emailReceipt;

      res.json({
        verified: true,
        order: verifiedOrder,
      });
    } catch (error) {
      console.error('Payment verification error:', error);
      res.status(500).json({ error: 'Unable to process payment verification.' });
    }
  });

  app.post('/api/orders/resend-email', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (firebaseProjectId && !authUser) {
        res.status(401).json({ error: 'Authentication required to resend order confirmation mail.' });
        return;
      }

      const { order, recipientEmail } = req.body ?? {};
      if (
        !order ||
        typeof order !== 'object' ||
        !Array.isArray(order.items) ||
        order.items.length === 0 ||
        order.items.length > 30 ||
        typeof order.orderNumber !== 'string' ||
        order.orderNumber.trim().length < 4
      ) {
        res.status(400).json({ error: 'Valid order payload required.' });
        return;
      }

      const requestedEmail =
        typeof recipientEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())
          ? recipientEmail.trim().slice(0, 120)
          : '';
      const orderEmail =
        typeof order.customerEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.customerEmail.trim())
          ? order.customerEmail.trim().slice(0, 120)
          : '';

      // Prevent relay abuse: always send to the signed-in account email (or saved order email if auth email is absent)
      const targetEmail = authUser?.email || orderEmail || requestedEmail;
      if (!targetEmail) {
        res.status(400).json({ error: 'Recipient email address is required.' });
        return;
      }

      const safeItems: CustomerOrderItem[] = [];
      for (const rawItem of order.items) {
        const product = CATALOG.find((p) => p.id === rawItem?.productId);
        const qty = Number(rawItem?.quantity);
        if (!product || !Number.isInteger(qty) || qty < 1 || qty > 10) {
          res.status(400).json({ error: 'Order contains invalid line items.' });
          return;
        }
        safeItems.push({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          fabric: product.fabric,
          imageUrl: product.imageUrl,
          colorName: product.colors.find((c) => c.name === rawItem?.colorName)?.name || product.colors[0].name,
          colorHex: product.colors.find((c) => c.name === rawItem?.colorName)?.hex || product.colors[0].hex,
          size: typeof rawItem?.size === 'string' ? rawItem.size.trim().slice(0, 16) : product.sizes[0],
          price: product.price,
          quantity: qty,
          estimatedDeliveryDate:
            typeof rawItem?.estimatedDeliveryDate === 'string' ? rawItem.estimatedDeliveryDate.slice(0, 60) : undefined,
          estimatedDeliveryLabel:
            typeof rawItem?.estimatedDeliveryLabel === 'string' ? rawItem.estimatedDeliveryLabel.slice(0, 80) : undefined,
        });
      }

      const speed: ShippingSpeed = order.shippingSpeed === 'express' ? 'express' : 'standard';
      const totals = calculateBagTotals(safeItems, speed);
      const addr = order.shippingAddress ?? {};

      const safeOrder: CustomerOrder = {
        id: String(order.id || 'order').slice(0, 80),
        orderNumber: String(order.orderNumber).trim().slice(0, 40),
        userId: authUser?.uid || String(order.userId || '').slice(0, 128),
        customerEmail: targetEmail,
        paymentGateway: ['razorpay', 'stripe', 'cashfree'].includes(order.paymentGateway)
          ? order.paymentGateway
          : 'razorpay',
        paymentMethod: ['upi', 'card', 'netbanking', 'wallet', 'emi', 'cod'].includes(order.paymentMethod)
          ? order.paymentMethod
          : 'card',
        paymentStatus: order.paymentStatus === 'cod_pending' ? 'cod_pending' : 'paid',
        paymentReference: String(order.paymentReference || 'VERIFIED').slice(0, 80),
        orderStatus: 'confirmed',
        shippingSpeed: speed,
        estimatedDeliveryDate:
          typeof order.estimatedDeliveryDate === 'string' ? order.estimatedDeliveryDate.slice(0, 60) : undefined,
        estimatedDeliveryLabel:
          typeof order.estimatedDeliveryLabel === 'string' ? order.estimatedDeliveryLabel.slice(0, 80) : undefined,
        dispatchByLabel:
          typeof order.dispatchByLabel === 'string' ? order.dispatchByLabel.slice(0, 60) : undefined,
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        tax: totals.tax,
        total: totals.total,
        items: safeItems,
        shippingAddress: {
          fullName: String(addr.fullName || 'Beau Rivage Client').slice(0, 80),
          phone: String(addr.phone || '').slice(0, 20),
          email: targetEmail,
          line1: String(addr.line1 || '').slice(0, 160),
          ...(typeof addr.landmark === 'string' && addr.landmark.trim()
            ? { landmark: addr.landmark.trim().slice(0, 100) }
            : {}),
          city: String(addr.city || '').slice(0, 60),
          state: String(addr.state || '').slice(0, 60),
          postalCode: String(addr.postalCode || '').slice(0, 16),
        },
        createdAtIso: typeof order.createdAtIso === 'string' ? order.createdAtIso.slice(0, 60) : new Date().toISOString(),
      };

      const payload = buildOrderEmailPayload(safeOrder, targetEmail, resolveAppOrigin(req));
      const emailReceipt = await dispatchTransactionalEmail(
        targetEmail,
        payload.subject,
        payload.htmlContent,
        payload.textContent
      );
      res.json({ sent: true, emailReceipt });
    } catch (error) {
      console.error('Resend order email error:', error);
      res.status(500).json({ error: 'Unable to resend order email.' });
    }
  });

  app.get('/api/reviews', (req, res) => {
    const productId = typeof req.query.productId === 'string' ? req.query.productId : '';
    const filtered = productId
      ? serverReviews.filter((r) => r.productId === productId)
      : serverReviews;
    res.json({ reviews: filtered.slice(0, 50) });
  });

  app.post('/api/reviews', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (firebaseProjectId && !authUser) {
        res.status(401).json({ error: 'Please sign in before submitting a review.' });
        return;
      }

      const { reviews } = req.body ?? {};
      if (!Array.isArray(reviews) || reviews.length === 0 || reviews.length > 20) {
        res.status(400).json({ error: 'Submit at least 1 product review.' });
        return;
      }

      const saved: ProductReview[] = [];
      for (const raw of reviews) {
        const rating = Number(raw?.rating);
        const craftsmanshipRating = Number(raw?.craftsmanshipRating ?? rating);
        const packagingRating = Number(raw?.packagingRating ?? rating);
        const deliveryRating = Number(raw?.deliveryRating ?? rating);
        const fitFeedback = ['runs-small', 'true-to-size', 'relaxed'].includes(raw?.fitFeedback)
          ? raw.fitFeedback
          : 'true-to-size';
        const headline = typeof raw?.headline === 'string' ? raw.headline.trim().slice(0, 120) : '';
        const comment = typeof raw?.comment === 'string' ? raw.comment.trim().slice(0, 1200) : '';
        const productId = typeof raw?.productId === 'string' ? raw.productId.trim() : '';
        const product = CATALOG.find((p) => p.id === productId);

        if (!product || rating < 1 || rating > 5 || headline.length < 2 || comment.length < 4) {
          res.status(400).json({ error: 'Complete star rating, headline, and comment for each reviewed item.' });
          return;
        }

        const record: ProductReview = {
          id: `rev_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          productId: product.id,
          productName: product.name,
          orderId: String(raw?.orderId || '').slice(0, 80),
          orderNumber: String(raw?.orderNumber || '').slice(0, 40),
          userId: authUser?.uid || String(raw?.userId || 'client'),
          authorName: (authUser?.name || String(raw?.authorName || 'Verified Client')).slice(0, 80),
          rating: Math.round(rating),
          fitFeedback,
          headline,
          comment,
          craftsmanshipRating: Math.min(5, Math.max(1, Math.round(craftsmanshipRating))),
          packagingRating: Math.min(5, Math.max(1, Math.round(packagingRating))),
          deliveryRating: Math.min(5, Math.max(1, Math.round(deliveryRating))),
          createdAtIso: new Date().toISOString(),
        };
        serverReviews.unshift(record);
        saved.push(record);
      }

      res.json({ saved: true, reviews: saved });
    } catch (error) {
      console.error('Review submit error:', error);
      res.status(500).json({ error: 'Unable to save review.' });
    }
  });

  return app;
}

async function createServer() {
  const app = createApiApp();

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

if (!process.env.VERCEL) {
  createServer();
}

