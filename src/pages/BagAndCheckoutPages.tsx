import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  Minus,
  Package,
  Plus,
  Smartphone,
  Trash2,
  Truck,
} from 'lucide-react';
import { GarmentStudioPlate } from '../components/GarmentStudioPlate';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import { auth } from '../lib/firebase';
import type { CustomerOrder, PaymentMethod } from '../types/fashion';
import { formatINR, validatePaymentInput } from '../utils/catalogLogic';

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
            Tap the heart icon on any silhouette to save your preferred colourway.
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
  const { bag, bagTotals, updateBagQuantity, removeFromBag, navigate } = useStore();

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
              const isDefaultColor = matchedProduct?.colors[0]?.name === item.colorName;
              return (
                <div
                  key={item.id}
                  className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-4 sm:p-6 flex gap-5 items-center"
                >
                  <div className="w-24 h-28 shrink-0 border border-[var(--border-hairline)] overflow-hidden">
                    <GarmentStudioPlate
                      silhouette={item.silhouette}
                      imageUrl={resolvedImageUrl}
                      color={{
                        name: item.colorName,
                        hex: item.colorHex,
                        secondaryHex: item.secondaryHex,
                        buttonHex: item.buttonHex,
                      }}
                      productName={item.name}
                      isDefaultColor={Boolean(isDefaultColor)}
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
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex items-center gap-2">
                          <span
                            className="inline-block w-3 h-3 rounded-full border border-[#161210]/30"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>{item.colorName}</span>
                          <span aria-hidden="true">·</span>
                          <span>Size {item.size}</span>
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
                        {formatINR(item.price * item.quantity)}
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
                <span className="font-mono-tabular">{formatINR(bagTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Insured Courier</span>
                <span className="font-mono-tabular">
                  {bagTotals.shipping === 0 ? 'Complimentary' : formatINR(bagTotals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GST (5%)</span>
                <span className="font-mono-tabular">{formatINR(bagTotals.tax)}</span>
              </div>
            </div>
            <div className="flex justify-between text-base font-semibold text-[var(--text-primary)]">
              <span>Total</span>
              <span className="font-mono-tabular">{formatINR(bagTotals.total)}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase"
            >
              Proceed to Payment Gateway
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export function CheckoutPage() {
  const { bag, bagTotals, savedAddresses, user, saveOrder, clearBag, navigate } = useStore();
  const defaultAddr = savedAddresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.fullName || user?.displayName || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || '');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateName, setStateName] = useState(defaultAddr?.state || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      fullName.trim().length < 2 ||
      phone.trim().length < 7 ||
      line1.trim().length < 4 ||
      city.trim().length < 2 ||
      stateName.trim().length < 2 ||
      postalCode.trim().length < 4
    ) {
      setErrorMsg('Please complete all delivery address fields.');
      return;
    }

    const payValidation = validatePaymentInput({
      method: paymentMethod,
      upiId,
      cardNumber,
      cardExpiry,
      cardCvv,
      bankName,
    });
    if (!payValidation.valid) {
      setErrorMsg(payValidation.error || 'Please check your payment details.');
      return;
    }

    setProcessing(true);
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
          paymentMethod,
          paymentDetails: { upiId, cardNumber, cardExpiry, cardCvv, bankName },
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            line1: line1.trim(),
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
      await saveOrder(verifiedOrder);
      await clearBag();
      navigate(`/order/${verifiedOrder.id}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout verification failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Encrypted Checkout</p>
          <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
            Beau Rivage Payment Gateway
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Lock className="w-3.5 h-3.5 text-[var(--text-primary)]" />
          <span>256-bit verified server order settlement</span>
        </div>
      </div>

      <form onSubmit={handleCheckoutSubmit} autoComplete="off" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Step 1: Delivery Address */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              1. Delivery Destination
            </h2>

            {savedAddresses.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setFullName(addr.fullName);
                      setPhone(addr.phone);
                      setLine1(addr.line1);
                      setCity(addr.city);
                      setStateName(addr.state);
                      setPostalCode(addr.postalCode);
                    }}
                    className="px-3 py-1.5 text-xs border border-[var(--border-hairline)] hover:border-[var(--accent-cognac)] bg-[var(--bg-card)]"
                  >
                    Use {addr.label}: {addr.city}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="ship-name" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                  Full Name
                </label>
                <input
                  id="ship-name"
                  type="text"
                  autoComplete="off"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Recipient full name"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ship-phone" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                  Mobile Number
                </label>
                <input
                  id="ship-phone"
                  type="tel"
                  autoComplete="off"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ship-line1" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                Street Address &amp; Suite
              </label>
              <input
                id="ship-line1"
                type="text"
                autoComplete="off"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="House / Flat, Street, Locality"
                className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
              />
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
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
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
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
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
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
              </div>
            </div>
          </section>

          {/* Step 2: Payment Gateway Options */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              2. Select Payment Method
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'upi' as PaymentMethod, label: 'UPI', icon: Smartphone },
                { id: 'card' as PaymentMethod, label: 'Card', icon: CreditCard },
                { id: 'netbanking' as PaymentMethod, label: 'NetBanking', icon: Landmark },
                { id: 'cod' as PaymentMethod, label: 'Cash on Delivery', icon: Truck },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3.5 border text-left transition-colors flex flex-col gap-2 ${
                      active
                        ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cognac)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[var(--accent-cognac)]" />
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div className="space-y-3 pt-2">
                <label htmlFor="pay-upi" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                  UPI ID (GPay / PhonePe / BHIM)
                </label>
                <input
                  id="pay-upi"
                  type="text"
                  autoComplete="off"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)]"
                />
                <p className="text-xs text-[var(--text-secondary)]">
                  Instant zero-fee UPI settlement verified against Beau Rivage merchant gateway.
                </p>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <label htmlFor="pay-card" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                    Card Number (Visa / Mastercard / RuPay)
                  </label>
                  <input
                    id="pay-card"
                    type="text"
                    autoComplete="off"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] font-mono-tabular"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="pay-exp" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="pay-exp"
                      type="text"
                      autoComplete="off"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="09/28"
                      className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] font-mono-tabular"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="pay-cvv" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                      CVV
                    </label>
                    <input
                      id="pay-cvv"
                      type="password"
                      autoComplete="new-password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] font-mono-tabular"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="space-y-2 pt-2">
                <label htmlFor="pay-bank" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                  Select Participating Bank
                </label>
                <select
                  id="pay-bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] space-y-1.5">
                <p className="font-semibold">Cash or UPI on Delivery</p>
                <p className="text-[var(--text-secondary)]">
                  Pay {formatINR(bagTotals.total)} at your doorstep. Complimentary courier applies on orders above ₹5,000.
                </p>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)]"
              >
                {errorMsg}
              </div>
            )}
          </section>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-5 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-5 sticky top-24">
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Review Garments ({bagTotals.itemCount})
          </h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {bag.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 text-sm pb-3 border-b border-[var(--border-hairline)]/70"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[var(--text-primary)] truncate">{item.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {item.colorName} · Size {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono-tabular shrink-0">{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-2">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="font-mono-tabular">{formatINR(bagTotals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Courier Shipping</span>
              <span className="font-mono-tabular">
                {bagTotals.shipping === 0 ? 'Complimentary' : formatINR(bagTotals.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>GST (5%)</span>
              <span className="font-mono-tabular">{formatINR(bagTotals.tax)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[var(--border-hairline)] text-base font-semibold text-[var(--text-primary)]">
              <span>Payable Total</span>
              <span className="font-mono-tabular">{formatINR(bagTotals.total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full py-4 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
          >
            {processing
              ? 'Verifying Payment...'
              : paymentMethod === 'cod'
                ? `Place COD Order — ${formatINR(bagTotals.total)}`
                : `Pay Securely — ${formatINR(bagTotals.total)}`}
          </button>

          {!user && (
            <p className="text-xs text-[var(--text-secondary)] text-center">
              Want orders synced to your permanent account?{' '}
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="underline text-[var(--accent-cognac)]"
              >
                Sign in with Google
              </button>
            </p>
          )}
        </aside>
      </form>
    </main>
  );
}

export function OrdersPage() {
  const { orders, navigate } = useStore();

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
                  {order.items.length} item(s) · Payment: {order.paymentMethod.toUpperCase()} (
                  {order.paymentStatus === 'paid' ? 'Verified Paid' : 'COD Pending'})
                </p>
                <p className="text-xs text-[var(--accent-cognac)] capitalize">
                  Status: {order.orderStatus} — Preparing Shipment
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono-tabular text-base font-semibold text-[var(--text-primary)]">
                  {formatINR(order.total)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/order/${order.id}`)}
                  className="px-5 py-2.5 border border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[var(--bg-inverted)] hover:text-[var(--text-inverted)] transition-colors"
                >
                  View Receipt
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
  const { orders, navigate } = useStore();
  const order = orders.find((o) => o.id === orderId) || orders[0];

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

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-8 py-12">
      <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-8 sm:p-10 space-y-8">
        <div className="flex items-start gap-4 pb-6 border-b border-[var(--border-hairline)]">
          <CheckCircle2 className="w-8 h-8 text-[var(--accent-cognac)] shrink-0 mt-1" />
          <div className="space-y-1">
            <p className="text-xs tracking-[0.18em] uppercase text-[var(--accent-cognac)]">
              Order Confirmed — Preparing Shipment
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
              Receipt {order.orderNumber}
            </h1>
            <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
              Payment Reference: {order.paymentReference} · {order.paymentMethod.toUpperCase()}
            </p>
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

        {/* Items */}
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-primary)]">Items</p>
          {order.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex justify-between items-center text-sm py-2.5 border-b border-[var(--border-hairline)]/70"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{item.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {item.colorName} · Size {item.size} · Qty {item.quantity}
                </p>
              </div>
              <span className="font-mono-tabular">{formatINR(item.price * item.quantity)}</span>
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
            <p className="text-[var(--text-secondary)]">{order.shippingAddress.line1}</p>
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
              <span className="font-mono-tabular">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Shipping</span>
              <span className="font-mono-tabular">
                {order.shipping === 0 ? 'Complimentary' : formatINR(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>GST</span>
              <span className="font-mono-tabular">{formatINR(order.tax)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
              <span>Total</span>
              <span className="font-mono-tabular">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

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
    </main>
  );
}
