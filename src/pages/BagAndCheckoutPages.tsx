import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  HardDrive,
  Lock,
  Mail,
  MapPin,
  Minus,
  Package,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react';
import { CheckoutAuthGate } from '../components/CheckoutAuthGate';
import { GarmentStudioPlate } from '../components/GarmentStudioPlate';
import {
  OrderConfirmationMailModal,
  OrderReviewSection,
} from '../components/OrderEmailAndReview';
import {
  PaymentAuthModal,
  PaymentGatewaySection,
  type GatewayFormState,
} from '../components/PaymentGatewaySection';
import { ProductCard } from '../components/ProductCard';
import { WorkspaceConfirmModal } from '../components/WorkspaceConfirmModal';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import { auth } from '../lib/firebase';
import type { CustomerOrder, ShippingSpeed } from '../types/fashion';
import {
  calculateBagTotals,
  calculateEstimatedDelivery,
  formatINR,
  validatePaymentInput,
  validateShippingAddress,
} from '../utils/catalogLogic';
import {
  sendOrderReceiptViaGmail,
  uploadOrderDossierToDrive,
  WorkspaceApiError,
} from '../utils/workspaceApi';

export function WishlistPage() {
  const { wishlistIds, navigate } = useStore();
  const savedProducts = CATALOG.filter((p) => wishlistIds.includes(p.id));

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="mb-10 pb-6 border-b border-[var(--border-hairline)] flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Curated Picks</p>
          <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">Saved Wishlist</h1>
        </div>
        <span className="font-mono-tabular text-sm text-[var(--text-secondary)]">
          {savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-14 text-center space-y-4">
          <p className="font-display text-3xl text-[var(--text-primary)]">Your wishlist is empty</p>
          <p className="text-sm text-[var(--text-secondary)]">
            Tap the heart icon on any piece to save it for later.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-7 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase"
          >
            Browse Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export function BagPage() {
  const { user, bag, bagTotals, currency, formatPrice, updateBagQuantity, removeFromBag, navigate } = useStore();
  const estStandard = bag.reduce((latest, item) => {
    const cat = CATALOG.find((p) => p.id === item.productId)?.category;
    const candidate = calculateEstimatedDelivery(new Date(), 'standard', cat);
    return new Date(candidate.iso).getTime() >= new Date(latest.iso).getTime() ? candidate : latest;
  }, calculateEstimatedDelivery(new Date(), 'standard'));

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="mb-10 pb-6 border-b border-[var(--border-hairline)]">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Your Selection</p>
        <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
          Shopping Bag ({bagTotals.itemCount})
        </h1>
      </div>

      {bag.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-14 text-center space-y-4">
          <p className="font-display text-3xl text-[var(--text-primary)]">Your shopping bag is empty</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-7 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase"
          >
            Explore Garments
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {bag.map((item) => {
              const matchedProduct = CATALOG.find((p) => p.id === item.productId);
              const resolvedImageUrl = item.imageUrl || matchedProduct?.imageUrl;
              return (
                <div
                  key={item.id}
                  className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-4 sm:p-6 flex gap-5 items-center"
                >
                  <div className="w-24 h-28 shrink-0 border border-[var(--border-hairline)] overflow-hidden">
                    <GarmentStudioPlate
                      silhouette={item.silhouette}
                      imageUrl={resolvedImageUrl}
                      productName={item.name}
                      sizeVariant="thumb"
                      priority
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${item.slug}`)}
                          className="font-medium text-base text-[var(--text-primary)] hover:text-[var(--accent-cognac)] text-left"
                        >
                          {item.name}
                        </button>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Size {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[var(--text-secondary)] hover:text-[var(--accent-cognac)] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[var(--border-hairline)]">
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[var(--bg-surface)]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-tabular w-9 text-center text-xs">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[var(--bg-surface)]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono-tabular text-base font-medium text-[var(--text-primary)]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-5 sticky top-24">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">Order Summary</h2>
            <div className="space-y-2.5 text-sm border-b border-[var(--border-hairline)] pb-4">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span className="font-mono-tabular">{formatPrice(bagTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Insured Courier</span>
                <span className="font-mono-tabular">
                  {bagTotals.shipping === 0 ? 'Complimentary' : formatPrice(bagTotals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GST (5%)</span>
                <span className="font-mono-tabular">{formatPrice(bagTotals.tax)}</span>
              </div>
            </div>
            <div className="flex justify-between text-base font-semibold text-[var(--text-primary)]">
              <span>Total</span>
              <span className="font-mono-tabular">{formatPrice(bagTotals.total)}</span>
            </div>
            {currency !== 'INR' && (
              <p className="text-[11px] text-[var(--text-secondary)]">
                Approximate {currency} equivalent · Settled at <span className="font-mono-tabular">{formatINR(bagTotals.total)}</span>
              </p>
            )}
            <p className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[var(--accent-cognac)] shrink-0" />
              <span>Estimated delivery by {estStandard.shortLabel}</span>
            </p>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase"
            >
              {user ? 'Proceed to Payment Gateways' : 'Sign In / Sign Up & Buy'}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export function CheckoutPage() {
  const {
    bag,
    savedAddresses,
    user,
    authReady,
    profile,
    currency,
    formatPrice,
    saveOrder,
    saveAddress,
    clearBag,
    showToast,
    workspaceAccessToken,
    clearWorkspaceToken,
    navigate,
  } = useStore();

  const defaultAddr = savedAddresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.fullName || profile?.displayName || user?.displayName || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || profile?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(defaultAddr?.email || user?.email || '');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [landmark, setLandmark] = useState(defaultAddr?.landmark || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateName, setStateName] = useState(defaultAddr?.state || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [addressLabel, setAddressLabel] = useState<'Residence' | 'Office' | 'Studio'>('Residence');
  const [saveNewAddress, setSaveNewAddress] = useState(true);
  const [shippingSpeed, setShippingSpeed] = useState<ShippingSpeed>('standard');

  const [gatewayState, setGatewayState] = useState<GatewayFormState>({
    paymentGateway: 'razorpay',
    paymentMethod: 'upi',
    upiMode: 'id',
    upiApp: 'Google Pay',
    upiId: '',
    cardHolder: user?.displayName || '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    bankName: 'HDFC Bank',
    walletProvider: 'Apple Pay',
    walletHandle: '',
    emiProvider: 'Simpl Pay Later',
    emiTenure: '0m-15d',
    emiPhone: '',
  });

  const [authChallengeOpen, setAuthChallengeOpen] = useState(false);
  const [challengeOtp, setChallengeOtp] = useState('');
  const [checkoutConsent, setCheckoutConsent] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.displayName || profile?.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || profile?.phone || '');
      setGatewayState((prev) => ({
        ...prev,
        cardHolder: prev.cardHolder || user.displayName || '',
      }));
    }
  }, [user, profile]);

  useEffect(() => {
    if (defaultAddr && !line1) {
      setFullName(defaultAddr.fullName);
      setPhone(defaultAddr.phone);
      setLine1(defaultAddr.line1);
      setLandmark(defaultAddr.landmark || '');
      setCity(defaultAddr.city);
      setStateName(defaultAddr.state);
      setPostalCode(defaultAddr.postalCode);
    }
  }, [defaultAddr, line1]);

  if (bag.length === 0) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-10 space-y-4">
          <h1 className="font-display text-3xl font-medium text-[var(--text-primary)]">Nothing to check out</h1>
          <p className="text-sm text-[var(--text-secondary)]">Add garments to your bag before opening checkout.</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase"
          >
            Return to Shop
          </button>
        </div>
      </main>
    );
  }

  const checkoutTotals = calculateBagTotals(bag, shippingSpeed);
  const now = new Date();
  const computeLatestDelivery = (speed: ShippingSpeed) =>
    bag.reduce((latest, item) => {
      const cat = CATALOG.find((p) => p.id === item.productId)?.category;
      const candidate = calculateEstimatedDelivery(now, speed, cat);
      return new Date(candidate.iso).getTime() >= new Date(latest.iso).getTime() ? candidate : latest;
    }, calculateEstimatedDelivery(now, speed));
  const estStandard = computeLatestDelivery('standard');
  const estExpress = computeLatestDelivery('express');
  const activeDelivery = shippingSpeed === 'express' ? estExpress : estStandard;

  const updateGateway = (patch: Partial<GatewayFormState>) => {
    setGatewayState((prev) => ({ ...prev, ...patch }));
  };

  const getPaymentSummaryText = (): string => {
    switch (gatewayState.paymentMethod) {
      case 'upi':
        return gatewayState.upiMode === 'qr'
          ? 'Instant UPI QR Scan'
          : `${gatewayState.upiApp} (${gatewayState.upiId})`;
      case 'card':
        return `Card ending •••• ${gatewayState.cardNumber.replace(/\D/g, '').slice(-4)}`;
      case 'netbanking':
        return `NetBanking · ${gatewayState.bankName}`;
      case 'wallet':
        return `${gatewayState.walletProvider} (${gatewayState.walletHandle})`;
      case 'emi':
        return `${gatewayState.emiProvider} (${gatewayState.emiTenure})`;
      default:
        return 'Cash / UPI on Delivery';
    }
  };

  const executeOrderSettlement = async () => {
    setProcessing(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: bag.map((b) => ({
            productId: b.productId,
            colorName: b.colorName,
            size: b.size,
            quantity: b.quantity,
          })),
          paymentGateway: gatewayState.paymentGateway,
          paymentMethod: gatewayState.paymentMethod,
          paymentDetails: {
            upiMode: gatewayState.upiMode,
            upiId: gatewayState.upiId,
            cardHolder: gatewayState.cardHolder,
            cardNumber: gatewayState.cardNumber,
            cardExpiry: gatewayState.cardExpiry,
            cardCvv: gatewayState.cardCvv,
            bankName: gatewayState.bankName,
            walletProvider: gatewayState.walletProvider,
            walletHandle: gatewayState.walletHandle,
            emiProvider: gatewayState.emiProvider,
            emiPhone: gatewayState.emiPhone,
          },
          shippingSpeed,
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            email: customerEmail.trim(),
            line1: line1.trim(),
            ...(landmark.trim() ? { landmark: landmark.trim() } : {}),
            city: city.trim(),
            state: stateName.trim(),
            postalCode: postalCode.trim(),
          },
        }),
      });

      const payload = await res.json();
      if (!res.ok || !payload.verified) {
        throw new Error(payload.error || 'Payment gateway could not verify transaction.');
      }

      const verifiedOrder: CustomerOrder = payload.order;
      if (saveNewAddress && user && savedAddresses.length === 0) {
        await saveAddress({
          label: addressLabel,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: customerEmail.trim(),
          line1: line1.trim(),
          ...(landmark.trim() ? { landmark: landmark.trim() } : {}),
          city: city.trim(),
          state: stateName.trim(),
          postalCode: postalCode.trim(),
        }).catch(() => undefined);
      }

      // Automatically fall back to the customer's connected Gmail session if server SMTP failed
      const receiptEmail = verifiedOrder.customerEmail || verifiedOrder.shippingAddress.email || '';
      if (verifiedOrder.emailReceipt?.deliveryMode !== 'smtp' && workspaceAccessToken && receiptEmail) {
        try {
          const sent = await sendOrderReceiptViaGmail(
            workspaceAccessToken,
            verifiedOrder,
            receiptEmail,
            window.location.origin
          );
          verifiedOrder.emailReceipt = {
            sentTo: receiptEmail,
            subject: sent.subject,
            deliveryMode: 'gmail_api',
            deliveryNote: `Delivered directly to ${receiptEmail} via Gmail`,
            messageId: sent.id,
            htmlContent: sent.htmlContent,
            textContent: sent.textContent,
            sentAtIso: new Date().toISOString(),
          };
        } catch (gmailErr) {
          if (gmailErr instanceof WorkspaceApiError && gmailErr.status === 401) {
            clearWorkspaceToken();
          }
        }
      }

      await saveOrder(verifiedOrder);
      await clearBag();
      setAuthChallengeOpen(false);
      if (verifiedOrder.emailReceipt?.deliveryMode === 'smtp') {
        showToast(`Order confirmed — email sent to ${verifiedOrder.emailReceipt.sentTo}`);
      } else if (verifiedOrder.emailReceipt?.deliveryMode === 'gmail_api') {
        showToast(`Order confirmed — email delivered to ${verifiedOrder.emailReceipt.sentTo} via Gmail`);
      } else {
        showToast(
          verifiedOrder.emailReceipt?.deliveryNote ||
            'Order placed — tap Send via Gmail on your receipt to deliver immediately.'
        );
      }
      navigate(`/order/${verifiedOrder.id}`);
    } catch (err) {
      setAuthChallengeOpen(false);
      setErrorMsg(err instanceof Error ? err.message : 'Checkout verification failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      setErrorMsg('Please sign in or create an account in Step 1 before completing purchase.');
      return;
    }

    if (!checkoutConsent) {
      setErrorMsg('Please agree to the Terms & Conditions, Refund Policy, and Privacy Policy before placing your order.');
      return;
    }

    const addrValidation = validateShippingAddress({
      fullName,
      phone,
      email: customerEmail,
      line1,
      landmark,
      city,
      state: stateName,
      postalCode,
    });
    if (!addrValidation.valid) {
      setErrorMsg(addrValidation.error || 'Please complete all delivery address fields.');
      return;
    }

    const payValidation = validatePaymentInput({
      method: gatewayState.paymentMethod,
      upiMode: gatewayState.upiMode,
      upiId: gatewayState.upiId,
      cardHolder: gatewayState.cardHolder,
      cardNumber: gatewayState.cardNumber,
      cardExpiry: gatewayState.cardExpiry,
      cardCvv: gatewayState.cardCvv,
      bankName: gatewayState.bankName,
      walletProvider: gatewayState.walletProvider,
      walletHandle: gatewayState.walletHandle,
      emiProvider: gatewayState.emiProvider,
      emiPhone: gatewayState.emiPhone,
    });
    if (!payValidation.valid) {
      setErrorMsg(payValidation.error || 'Please check your payment details.');
      return;
    }

    if (gatewayState.paymentMethod === 'cod') {
      await executeOrderSettlement();
      return;
    }

    setChallengeOtp('');
    setAuthChallengeOpen(true);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">
            Authenticated Settlement
          </p>
          <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
            Beau Rivage Checkout &amp; Gateways
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Lock className="w-3.5 h-3.5 text-[var(--text-primary)]" aria-hidden="true" />
          <span>Simulated demo checkout · No real card charged</span>
        </div>
      </div>

      <div className="mb-6 p-4 border border-[var(--accent-cognac)]/45 bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] leading-relaxed">
        <strong>Demo Storefront Notice:</strong> Payment gateways below validate input formatting in demonstration mode only. No real funds are charged and no physical courier dispatch occurs. Read our{' '}
        <button type="button" onClick={() => navigate('/terms')} className="underline text-[var(--accent-cognac)]">
          Terms
        </button>{' '}
        and{' '}
        <button type="button" onClick={() => navigate('/refund-policy')} className="underline text-[var(--accent-cognac)]">
          Refund Policy
        </button>
        .
      </div>

      {/* Step Progress Indicator */}
      <div className="grid grid-cols-3 gap-2 mb-8 text-xs">
        {[
          { short: '1. Sign In', step: '1. Account Sign In', active: true, done: Boolean(user) },
          { short: '2. Address', step: '2. Delivery Address & Date', active: Boolean(user), done: false },
          { short: '3. Gateways', step: '3. Payment Gateways', active: Boolean(user), done: false },
        ].map((item) => (
          <div
            key={item.step}
            className={`px-3 sm:px-4 py-2.5 border font-medium flex items-center justify-between gap-1 ${
              item.done
                ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3]'
                : item.active
                  ? 'border-[var(--text-primary)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <span className="sm:hidden truncate">{item.short}</span>
            <span className="hidden sm:inline truncate">{item.step}</span>
            {item.done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
          </div>
        ))}
      </div>

      {(() => {
        const orderSummaryAside = (
          <aside className="lg:col-span-5 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-5 sticky top-24">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              Order Summary ({checkoutTotals.itemCount})
            </h2>

            <div className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-start gap-2.5 text-xs">
              <Calendar className="w-4 h-4 text-[var(--accent-cognac)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  Estimated Delivery: {activeDelivery.label}
                </p>
                <p className="text-[var(--text-secondary)] mt-0.5">
                  Dispatched by {activeDelivery.dispatchByLabel} · Confirmation email &amp; review link sent immediately.
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {bag.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-3 text-sm pb-3 border-b border-[var(--border-hairline)]/70"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">{item.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono-tabular shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span className="font-mono-tabular">{formatPrice(checkoutTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>{shippingSpeed === 'express' ? 'Express Priority Air' : 'Insured Courier'}</span>
                <span className="font-mono-tabular">
                  {checkoutTotals.shipping === 0 ? 'Complimentary' : formatPrice(checkoutTotals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GST (5%)</span>
                <span className="font-mono-tabular">{formatPrice(checkoutTotals.tax)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[var(--border-hairline)] text-base font-semibold text-[var(--text-primary)]">
                <span>Payable Total</span>
                <span className="font-mono-tabular">{formatPrice(checkoutTotals.total)}</span>
              </div>
              {currency !== 'INR' && (
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Estimated {currency} display · Settlement charge is <span className="font-mono-tabular">{formatINR(checkoutTotals.total)}</span> (INR).
                </p>
              )}
            </div>

            {user && (
              <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={checkoutConsent}
                  onChange={(e) => setCheckoutConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
                />
                <span>
                  I understand this is a demo checkout and agree to the{' '}
                  <button type="button" onClick={() => navigate('/terms')} className="underline text-[var(--accent-cognac)]">
                    Terms &amp; Conditions
                  </button>
                  ,{' '}
                  <button type="button" onClick={() => navigate('/refund-policy')} className="underline text-[var(--accent-cognac)]">
                    Refund Policy
                  </button>
                  , and{' '}
                  <button type="button" onClick={() => navigate('/privacy')} className="underline text-[var(--accent-cognac)]">
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={processing || !user}
              className="w-full py-4 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-50"
            >
              {!user
                ? 'Sign In in Step 1 to Unlock Checkout'
                : processing
                  ? 'Validating Demo Order & Sending Mail...'
                  : gatewayState.paymentMethod === 'cod'
                    ? `Confirm Demo COD Order — ${formatPrice(checkoutTotals.total)}`
                    : `Complete Demo Order (${gatewayState.paymentGateway.toUpperCase()}) — ${formatPrice(checkoutTotals.total)}`}
            </button>
          </aside>
        );

        if (!authReady) {
          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-8 text-sm text-[var(--text-secondary)]">
                Checking account session...
              </div>
              {orderSummaryAside}
            </div>
          );
        }

        if (!user) {
          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-8">
                <CheckoutAuthGate />
              </div>
              {orderSummaryAside}
            </div>
          );
        }

        return (
          <form onSubmit={handleCheckoutSubmit} autoComplete="off" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-8">
              {/* Signed-In Banner */}
              <div className="bg-[var(--bg-card)] border border-[var(--accent-cognac)]/60 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[var(--accent-cognac)] shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--accent-cognac)] font-semibold">
                      1. Verified Member Account
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {user.displayName || 'Beau Rivage Client'} ({user.email || user.phoneNumber})
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  Order mail &amp; review link will be sent here
                </span>
              </div>

              {/* Step 2: Delivery Address & Speed */}
              <section className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[var(--accent-cognac)]" />
                    <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                      2. Full Delivery Address &amp; Schedule
                    </h2>
                  </div>
                </div>

                {savedAddresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-secondary)]">
                      Saved Addresses
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setFullName(addr.fullName);
                            setPhone(addr.phone);
                            setLine1(addr.line1);
                            setLandmark(addr.landmark || '');
                            setCity(addr.city);
                            setStateName(addr.state);
                            setPostalCode(addr.postalCode);
                          }}
                          className="px-3.5 py-2 text-xs border border-[var(--border-hairline)] hover:border-[var(--accent-cognac)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        >
                          {addr.label}: {addr.line1.slice(0, 22)}... ({addr.city})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="ship-name" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      Recipient Full Name
                    </label>
                    <input
                      id="ship-name"
                      type="text"
                      autoComplete="off"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Recipient full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ship-phone" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      Mobile Number (10 Digits)
                    </label>
                    <input
                      id="ship-phone"
                      type="tel"
                      autoComplete="off"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ship-email" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                    Email for Order Receipt, Delivery Date &amp; Review Mail
                  </label>
                  <input
                    id="ship-email"
                    type="email"
                    autoComplete="off"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="ship-line1" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      House / Flat, Building &amp; Street
                    </label>
                    <input
                      id="ship-line1"
                      type="text"
                      autoComplete="off"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      placeholder="Flat 402, Sea Breeze Residency, Linking Rd"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ship-landmark" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      Landmark / Area (Optional)
                    </label>
                    <input
                      id="ship-landmark"
                      type="text"
                      autoComplete="off"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near South Courtyard"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="ship-city" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      City
                    </label>
                    <input
                      id="ship-city"
                      type="text"
                      autoComplete="off"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ship-state" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      State
                    </label>
                    <input
                      id="ship-state"
                      type="text"
                      autoComplete="off"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Maharashtra"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ship-pin" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      PIN Code
                    </label>
                    <input
                      id="ship-pin"
                      type="text"
                      autoComplete="off"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="400001"
                      className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                {/* Address Type + Save Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    {(['Residence', 'Office', 'Studio'] as const).map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setAddressLabel(lbl)}
                        className={`px-3 py-1 text-xs border ${
                          addressLabel === lbl
                            ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3]'
                            : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={saveNewAddress}
                      onChange={(e) => setSaveNewAddress(e.target.checked)}
                    />
                    <span>Save delivery address to profile</span>
                  </label>
                </div>

                {/* Courier Tier & Exact Delivery Dates */}
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-secondary)]">
                    Choose Delivery Speed &amp; Delivery Date
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setShippingSpeed('standard')}
                      className={`p-3.5 border text-left transition-colors ${
                        shippingSpeed === 'standard'
                          ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cognac)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-card)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          Insured Atelier Courier
                        </span>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-cognac)]">
                          {checkoutTotals.subtotal >= 5000 ? 'Complimentary' : formatPrice(199)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Arrives by <strong className="text-[var(--text-primary)]">{estStandard.label}</strong>
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingSpeed('express')}
                      className={`p-3.5 border text-left transition-colors ${
                        shippingSpeed === 'express'
                          ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cognac)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-card)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          Express Priority Air
                        </span>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-cognac)]">
                          {formatPrice(299)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Arrives by <strong className="text-[var(--text-primary)]">{estExpress.label}</strong>
                      </p>
                    </button>
                  </div>
                </div>
              </section>

              {/* Step 3: Multi-Gateway Payment Hub */}
              <PaymentGatewaySection
                totalAmount={checkoutTotals.total}
                orderSummaryLabel={`BR-${bag.length}items`}
                state={gatewayState}
                onChange={updateGateway}
                errorMsg={errorMsg}
              />
            </div>
            {orderSummaryAside}
          </form>
        );
      })()}

      <PaymentAuthModal
        open={authChallengeOpen}
        totalAmount={checkoutTotals.total}
        gateway={gatewayState.paymentGateway}
        method={gatewayState.paymentMethod}
        summaryText={getPaymentSummaryText()}
        otpInput={challengeOtp}
        onOtpChange={setChallengeOtp}
        processing={processing}
        onCancel={() => setAuthChallengeOpen(false)}
        onConfirm={executeOrderSettlement}
      />
    </main>
  );
}

export function OrdersPage() {
  const { orders, formatPrice, navigate } = useStore();

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="mb-10 pb-6 border-b border-[var(--border-hairline)] flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Atelier Fulfilment</p>
          <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
            Order History &amp; Tracking
          </h1>
        </div>
        <span className="font-mono-tabular text-sm text-[var(--text-secondary)]">{orders.length} orders</span>
      </div>

      {orders.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-14 text-center space-y-4">
          <Package className="w-10 h-10 mx-auto text-[var(--text-secondary)]" strokeWidth={1.2} />
          <p className="font-display text-3xl text-[var(--text-primary)]">No orders placed yet</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-7 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase"
          >
            Start Exploring
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                  Order {order.orderNumber}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {order.items.length} item(s) · {(order.paymentGateway || 'razorpay').toUpperCase()} ({order.paymentMethod.toUpperCase()} ·{' '}
                  {order.paymentStatus === 'paid' ? 'Demo Paid' : 'COD Pending'})
                </p>
                <p className="text-xs text-[var(--accent-cognac)]">
                  Expected Delivery: {order.estimatedDeliveryLabel || 'Within 4 business days'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono-tabular text-base font-semibold text-[var(--text-primary)]">
                  {formatPrice(order.total)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/order/${order.id}`)}
                  className="px-5 py-2.5 border border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[var(--bg-inverted)] hover:text-[var(--text-inverted)] transition-colors"
                >
                  Receipt &amp; Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export function OrderDetailPage({ orderId }: { orderId: string }) {
  const {
    user,
    orders,
    currency,
    formatPrice,
    navigate,
    updateOrderEmailReceipt,
    showToast,
    workspaceAccessToken,
    connectWorkspaceGoogle,
    clearWorkspaceToken,
  } = useStore();
  const order = orders.find((o) => o.id === orderId) || orders[0];
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [resending, setResending] = useState(false);
  const [workspaceAction, setWorkspaceAction] = useState<'gmail' | 'drive' | null>(null);
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  const [driveReceiptUrl, setDriveReceiptUrl] = useState<string | null>(null);

  if (!order) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-10 space-y-4">
          <h1 className="font-display text-3xl text-[var(--text-primary)]">Order receipt not found</h1>
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs uppercase tracking-[0.14em]"
          >
            Back to Orders
          </button>
        </div>
      </main>
    );
  }

  const recipientEmail = order.customerEmail || order.shippingAddress.email || user?.email || 'No email provided';
  const deliveryHeadline = order.estimatedDeliveryLabel || 'Within 4 Business Days';
  const isMailDelivered =
    order.emailReceipt?.deliveryMode === 'smtp' ||
    order.emailReceipt?.deliveryMode === 'gmail_api';

  const handleResendMail = async () => {
    setResending(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/orders/resend-email', {
        method: 'POST',
        headers,
        body: JSON.stringify({ order, recipientEmail }),
      });
      const data = await res.json();
      if (!res.ok || !data.sent) {
        throw new Error(data.error || 'Could not resend email.');
      }
      updateOrderEmailReceipt(order.id, data.emailReceipt);
      if (data.emailReceipt?.deliveryMode === 'smtp') {
        showToast(`Order & review mail sent to ${data.emailReceipt.sentTo || recipientEmail}`);
      } else {
        showToast(
          data.emailReceipt?.deliveryNote ||
            'SMTP send unavailable — try "Send via Gmail" below.'
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send confirmation mail.');
    } finally {
      setResending(false);
    }
  };

  const initiateWorkspaceAction = async (kind: 'gmail' | 'drive') => {
    if (!workspaceAccessToken) {
      try {
        const token = await connectWorkspaceGoogle();
        if (!token) {
          showToast('Please grant Gmail & Google Drive access in the Google sign-in popup.');
          return;
        }
      } catch {
        showToast('Google authorization was cancelled.');
        return;
      }
    }
    setWorkspaceAction(kind);
  };

  const confirmWorkspaceAction = async () => {
    if (!workspaceAction) return;
    const token = workspaceAccessToken;
    if (!token) {
      setWorkspaceAction(null);
      return;
    }
    setWorkspaceBusy(true);
    try {
      if (workspaceAction === 'gmail') {
        const sent = await sendOrderReceiptViaGmail(
          token,
          order,
          recipientEmail,
          window.location.origin
        );
        updateOrderEmailReceipt(order.id, {
          sentTo: recipientEmail,
          subject: sent.subject,
          deliveryMode: 'gmail_api',
          deliveryNote: `Delivered via your Gmail account to ${recipientEmail}`,
          messageId: sent.id,
          htmlContent: sent.htmlContent,
          textContent: sent.textContent,
          sentAtIso: new Date().toISOString(),
        });
        showToast(`Order confirmation & review mail delivered to ${recipientEmail}`);
      } else {
        const file = await uploadOrderDossierToDrive(token, order, window.location.origin);
        setDriveReceiptUrl(file.webViewLink || null);
        showToast(`Saved ${file.name} to Google Drive`);
      }
      setWorkspaceAction(null);
    } catch (err) {
      if (err instanceof WorkspaceApiError && err.status === 401) {
        clearWorkspaceToken();
        setWorkspaceAction(null);
        showToast('Google session expired — tap again to reconnect.');
      } else {
        showToast(err instanceof Error ? err.message : 'Google Workspace request failed.');
      }
    } finally {
      setWorkspaceBusy(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-8 py-12">
      <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-8 sm:p-10 space-y-8">
        <div className="flex items-start gap-4 pb-6 border-b border-[var(--border-hairline)]">
          <CheckCircle2 className="w-8 h-8 text-[var(--accent-cognac)] shrink-0 mt-1" />
          <div className="space-y-1">
            <p className="text-xs tracking-[0.18em] uppercase text-[var(--accent-cognac)]">
              Order Confirmed — {order.paymentStatus === 'paid' ? 'Payment Settled' : 'Cash on Delivery'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
              Receipt {order.orderNumber}
            </h1>
            <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
              Gateway: {(order.paymentGateway || 'razorpay').toUpperCase()} · {order.paymentMethod.toUpperCase()} · Ref {order.paymentReference}
            </p>
          </div>
        </div>

        {/* Estimated Delivery Date + Sent Confirmation Mail Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-1">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent-cognac)] flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5" /> Expected Delivery Date
            </p>
            <p className="text-base font-semibold text-[var(--text-primary)]">{deliveryHeadline}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Dispatch by {order.dispatchByLabel || 'Within 24h'} ·{' '}
              {order.shippingSpeed === 'express' ? 'Express Priority Air' : 'Insured Courier'}
            </p>
          </div>

          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-2.5">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent-cognac)] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> Confirmation &amp; Review Mail
            </p>
            <p className="text-xs text-[var(--text-primary)] truncate">
              {isMailDelivered ? (
                <>
                  Sent to <strong>{order.emailReceipt?.sentTo || recipientEmail}</strong>
                  {' · '}
                  {order.emailReceipt?.deliveryMode === 'smtp' ? 'SMTP' : 'Gmail'}
                </>
              ) : (
                <>
                  Not yet delivered to <strong>{recipientEmail}</strong>
                </>
              )}
            </p>
            {order.emailReceipt?.deliveryNote && (
              <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
                {order.emailReceipt.deliveryNote}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-0.5">
              {!isMailDelivered ? (
                <>
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResendMail}
                    className="px-3 py-1.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] disabled:opacity-60 text-[11px] font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1"
                  >
                    <Mail className="w-3 h-3" />
                    <span>{resending ? 'Sending...' : 'Retry SMTP'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => initiateWorkspaceAction('gmail')}
                    className="px-3 py-1.5 border border-[var(--text-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-card)] text-[11px] font-medium tracking-[0.1em] uppercase inline-flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>Send via Gmail</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendMail}
                  className="px-3 py-1.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-card)] disabled:opacity-60 text-[11px] font-medium tracking-[0.1em] uppercase inline-flex items-center gap-1"
                >
                  <Mail className="w-3 h-3" />
                  <span>{resending ? 'Sending...' : 'Resend'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => initiateWorkspaceAction('drive')}
                className="px-3 py-1.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-card)] text-[11px] font-medium tracking-[0.1em] uppercase inline-flex items-center gap-1"
              >
                <HardDrive className="w-3 h-3" />
                <span>Drive</span>
              </button>
              <button
                type="button"
                onClick={() => setMailModalOpen(true)}
                className="px-3 py-1.5 border border-[var(--border-hairline)] text-[11px] font-medium tracking-[0.1em] uppercase"
              >
                Preview
              </button>
            </div>
            {driveReceiptUrl && (
              <a
                href={driveReceiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-cognac)] underline pt-1"
              >
                <span>Open saved invoice in Google Drive</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Shipment Timeline */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {['Confirmed', 'Preparing', 'Dispatched', 'Delivered'].map((stage, idx) => (
            <div
              key={stage}
              className={`py-2.5 border ${
                idx === 0
                  ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3] font-medium'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
              }`}
            >
              {stage}
            </div>
          ))}
        </div>

        {/* Items with Individual Delivery Dates */}
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-primary)]">
            Ordered Items ({order.items.length})
          </p>
          {order.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex justify-between items-start gap-4 text-sm py-3 border-b border-[var(--border-hairline)]/70"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{item.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Size {item.size} · Qty {item.quantity}
                  {item.fabric ? ` · ${item.fabric}` : ''}
                </p>
                <p className="text-xs text-[var(--accent-cognac)] mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Delivery: {item.estimatedDeliveryLabel || deliveryHeadline}</span>
                </p>
              </div>
              <span className="font-mono-tabular">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Delivery & Totals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div className="text-sm space-y-1">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase mb-2 text-[var(--text-primary)]">
              Delivery Address
            </p>
            <p className="font-medium text-[var(--text-primary)]">{order.shippingAddress.fullName}</p>
            <p className="text-[var(--text-secondary)]">
              {order.shippingAddress.line1}
              {order.shippingAddress.landmark ? `, ${order.shippingAddress.landmark}` : ''}
            </p>
            <p className="text-[var(--text-secondary)]">
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
            <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">{order.shippingAddress.phone}</p>
          </div>

          <div className="text-sm space-y-1.5">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase mb-2 text-[var(--text-primary)]">
              Payment Summary
            </p>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="font-mono-tabular">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Shipping</span>
              <span className="font-mono-tabular">
                {order.shipping === 0 ? 'Complimentary' : formatPrice(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>GST</span>
              <span className="font-mono-tabular">{formatPrice(order.tax)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
              <span>Total</span>
              <span className="font-mono-tabular">{formatPrice(order.total)}</span>
            </div>
            {currency !== 'INR' && (
              <p className="text-[11px] text-[var(--text-secondary)]">
                Settled amount: <span className="font-mono-tabular">{formatINR(order.total)}</span> (INR)
              </p>
            )}
          </div>
        </div>

        {/* Comprehensive Order & Item Review Section */}
        <OrderReviewSection order={order} />

        <div className="pt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase"
          >
            Continue Exploring
          </button>
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="px-6 py-3 border border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-medium tracking-[0.14em] uppercase"
          >
            All Orders
          </button>
        </div>
      </div>

      <OrderConfirmationMailModal
        open={mailModalOpen}
        order={order}
        resending={resending}
        onResend={handleResendMail}
        onClose={() => setMailModalOpen(false)}
        onJumpToReview={() => {
          setMailModalOpen(false);
          document.getElementById('review')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <WorkspaceConfirmModal
        open={workspaceAction !== null}
        title={
          workspaceAction === 'gmail'
            ? `Send Order ${order.orderNumber} via Gmail?`
            : `Save Invoice ${order.orderNumber} to Google Drive?`
        }
        description={
          workspaceAction === 'gmail'
            ? 'This sends your itemized order confirmation, expected delivery date, and review invitation from your connected Gmail account.'
            : 'This uploads a formatted HTML invoice into your "Beau Rivage Atelier" Google Drive folder.'
        }
        details={
          workspaceAction === 'gmail'
            ? [
                `To: ${recipientEmail}`,
                `Order: ${order.orderNumber}`,
                `Expected Delivery: ${deliveryHeadline}`,
              ]
            : [
                `File: Beau-Rivage-Invoice-${order.orderNumber}.html`,
                `Folder: Beau Rivage Atelier`,
              ]
        }
        confirmLabel={workspaceAction === 'gmail' ? 'Confirm & Send Email' : 'Save to Drive'}
        busy={workspaceBusy}
        onCancel={() => setWorkspaceAction(null)}
        onConfirm={confirmWorkspaceAction}
      />
    </main>
  );
}

