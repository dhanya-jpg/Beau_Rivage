import { useEffect } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { PaymentGatewayBrand, PaymentMethod } from '../types/fashion';
import {
  detectCardBrand,
  formatCardNumber,
} from '../utils/catalogLogic';
import { QrMatrixSvg } from './QrMatrixSvg';

export interface GatewayFormState {
  paymentGateway: PaymentGatewayBrand;
  paymentMethod: PaymentMethod;
  upiMode: 'id' | 'qr';
  upiApp: string;
  upiId: string;
  cardHolder: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  bankName: string;
  walletProvider: string;
  walletHandle: string;
  emiProvider: string;
  emiTenure: '0m-15d' | '3m' | '6m';
  emiPhone: string;
}

interface PaymentGatewaySectionProps {
  totalAmount: number;
  orderSummaryLabel: string;
  state: GatewayFormState;
  onChange: (patch: Partial<GatewayFormState>) => void;
  errorMsg: string | null;
}

const GATEWAYS: { id: PaymentGatewayBrand; name: string; tag: string }[] = [
  { id: 'razorpay', name: 'Razorpay Secure', tag: 'UPI · RuPay · NetBanking' },
  { id: 'stripe', name: 'Stripe India', tag: 'Global Cards · Apple Pay' },
  { id: 'cashfree', name: 'Cashfree Direct', tag: 'Wallets · BNPL · Instant EMI' },
];

const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  sub: string;
  icon: typeof Smartphone;
}[] = [
  { id: 'upi', label: 'UPI & QR', sub: 'GPay, PhonePe, Scan', icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, MC, RuPay, Amex', icon: CreditCard },
  { id: 'wallet', label: 'Digital Wallets', sub: 'Apple Pay, Amazon, Paytm', icon: Wallet },
  { id: 'netbanking', label: 'NetBanking', sub: 'All Major Indian Banks', icon: Landmark },
  { id: 'emi', label: 'EMI & Pay Later', sub: '0% APR & BNPL Split', icon: CalendarClock },
  { id: 'cod', label: 'Cash / UPI on Delivery', sub: 'Pay at Doorstep', icon: Truck },
];

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Yes Bank',
];

const ALL_BANKS = [
  ...POPULAR_BANKS,
  'IndusInd Bank',
  'Bank of Baroda',
  'Punjab National Bank',
  'Canara Bank',
  'IDFC First Bank',
  'Federal Bank',
];

const WALLETS = [
  'Apple Pay',
  'Google Pay Wallet',
  'Amazon Pay',
  'PhonePe Wallet',
  'Paytm Wallet',
  'MobiKwik',
];

const EMI_PLANS = [
  { id: 'Simpl Pay Later', label: 'Simpl Pay Later — 0% Interest (15 Days)', months: 1 },
  { id: 'LazyPay Express', label: 'LazyPay — Split into 3 Bi-Weekly Parts', months: 3 },
  { id: 'HDFC EasyEMI', label: 'HDFC Cardless / Card EMI — 3 Months (0% APR)', months: 3 },
  { id: 'ICICI PayLater EMI', label: 'ICICI Flexible EMI — 6 Months', months: 6 },
];

export function PaymentGatewaySection({
  totalAmount,
  orderSummaryLabel,
  state,
  onChange,
  errorMsg,
}: PaymentGatewaySectionProps) {
  const { formatPrice } = useStore();
  const cardBrand = detectCardBrand(state.cardNumber);
  const upiQrPayload = `upi://pay?pa=beaurivage@icici&pn=Beau%20Rivage%20Maison&tn=${encodeURIComponent(orderSummaryLabel)}&am=${totalAmount}&cu=INR`;

  return (
    <section className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            3. Payment Gateways (All Methods)
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Choose your preferred settlement bridge and pay via UPI, Card, Wallet, NetBanking, EMI, or Doorstep COD.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-cognac)]">
          <ShieldCheck className="w-4 h-4" />
          PCI-DSS Level 1
        </span>
      </div>

      {/* Gateway Processor Bridge */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-secondary)]">
          Settlement Gateway Partner
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {GATEWAYS.map((gw) => {
            const active = state.paymentGateway === gw.id;
            return (
              <button
                key={gw.id}
                type="button"
                onClick={() => onChange({ paymentGateway: gw.id })}
                className={`p-3 border text-left transition-colors ${
                  active
                    ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cognac)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--text-primary)]'
                }`}
              >
                <span className="block text-xs font-semibold text-[var(--text-primary)]">{gw.name}</span>
                <span className="block text-[11px] text-[var(--text-secondary)] mt-0.5">{gw.tag}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Payment Method Grid */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-secondary)]">
          Select How You Would Like To Pay
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {PAYMENT_METHODS.map((m) => {
            const Icon = m.icon;
            const active = state.paymentMethod === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChange({ paymentMethod: m.id })}
                className={`p-3.5 border text-left transition-colors flex flex-col gap-1.5 ${
                  active
                    ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cognac)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-4 h-4 text-[var(--accent-cognac)]" />
                  {active && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-cognac)]" />}
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">{m.label}</span>
                <span className="text-[11px] text-[var(--text-secondary)]">{m.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. UPI & Live QR */}
      {state.paymentMethod === 'upi' && (
        <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => onChange({ upiMode: 'id' })}
              className={`py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors ${
                state.upiMode === 'id'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Pay via UPI ID / App
            </button>
            <button
              type="button"
              onClick={() => onChange({ upiMode: 'qr' })}
              className={`py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors inline-flex items-center justify-center gap-1.5 ${
                state.upiMode === 'qr'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan Instant UPI QR</span>
            </button>
          </div>

          {state.upiMode === 'id' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'CRED UPI'].map((appName) => (
                  <button
                    key={appName}
                    type="button"
                    onClick={() => onChange({ upiApp: appName })}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
                      state.upiApp === appName
                        ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                    }`}
                  >
                    {appName}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="pay-upi"
                  className="block text-[11px] font-semibold tracking-[0.12em] uppercase"
                >
                  {state.upiApp} / UPI VPA ID
                </label>
                <input
                  id="pay-upi"
                  type="text"
                  autoComplete="off"
                  value={state.upiId}
                  onChange={(e) => onChange({ upiId: e.target.value })}
                  placeholder="yourname@okaxis"
                  className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                />
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Zero-fee instant UPI collect request routed securely via {state.paymentGateway.toUpperCase()}.
              </p>
            </div>
          ) : (
            <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col sm:flex-row items-center gap-5">
              <QrMatrixSvg value={upiQrPayload} />
              <div className="space-y-2 text-xs">
                <p className="font-semibold text-[var(--text-primary)] text-sm">
                  Scan QR using GPay, PhonePe, Paytm, or any UPI app
                </p>
                <p className="text-[var(--text-secondary)]">
                  Merchant VPA: <span className="font-mono-tabular text-[var(--text-primary)]">beaurivage@icici</span>
                </p>
                <p className="text-[var(--text-secondary)]">
                  Payable Amount: <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{formatPrice(totalAmount)}</span>
                </p>
                <p className="text-[11px] text-[var(--accent-cognac)]">
                  Click "Pay Securely" below after scanning to confirm settlement with our gateway.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Credit / Debit Cards */}
      {state.paymentMethod === 'card' && (
        <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
          <div className="space-y-1.5">
            <label htmlFor="pay-card-holder" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
              Cardholder Full Name
            </label>
            <input
              id="pay-card-holder"
              type="text"
              autoComplete="off"
              value={state.cardHolder}
              onChange={(e) => onChange({ cardHolder: e.target.value })}
              placeholder="Name printed on card"
              className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="pay-card" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                Card Number (Visa / Mastercard / RuPay / Amex)
              </label>
              <span className="text-[11px] font-mono-tabular px-2 py-0.5 border border-[var(--border-hairline)] text-[var(--accent-cognac)]">
                {cardBrand}
              </span>
            </div>
            <input
              id="pay-card"
              type="text"
              autoComplete="off"
              inputMode="numeric"
              value={state.cardNumber}
              onChange={(e) => onChange({ cardNumber: formatCardNumber(e.target.value) })}
              placeholder="4242 4242 4242 4242"
              className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-tabular"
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
                maxLength={5}
                value={state.cardExpiry}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d/]/g, '').slice(0, 5);
                  onChange({
                    cardExpiry:
                      raw.length === 2 && !raw.includes('/') && state.cardExpiry.length < 2
                        ? `${raw}/`
                        : raw,
                  });
                }}
                placeholder="09/28"
                className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-tabular"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="pay-cvv" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
                CVV / Security Code
              </label>
              <input
                id="pay-cvv"
                type="password"
                autoComplete="new-password"
                maxLength={4}
                value={state.cardCvv}
                onChange={(e) => onChange({ cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                placeholder="•••"
                className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-tabular"
              />
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Simulated 3D Secure verification step via {state.paymentGateway.toUpperCase()} demo flow (full card numbers and CVVs are never stored).
          </p>
        </div>
      )}

      {/* 3. Digital Wallets */}
      {state.paymentMethod === 'wallet' && (
        <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {WALLETS.map((wallet) => (
              <button
                key={wallet}
                type="button"
                onClick={() => onChange({ walletProvider: wallet })}
                className={`p-2.5 text-xs border text-left transition-colors ${
                  state.walletProvider === wallet
                    ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3] font-medium'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                }`}
              >
                {wallet}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pay-wallet" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
              {state.walletProvider} Registered Mobile or Email
            </label>
            <input
              id="pay-wallet"
              type="text"
              autoComplete="off"
              value={state.walletHandle}
              onChange={(e) => onChange({ walletHandle: e.target.value })}
              placeholder="98XXXXXXXX or email@domain.com"
              className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
            />
          </div>
        </div>
      )}

      {/* 4. NetBanking */}
      {state.paymentMethod === 'netbanking' && (
        <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {POPULAR_BANKS.map((bank) => (
              <button
                key={bank}
                type="button"
                onClick={() => onChange({ bankName: bank })}
                className={`p-2.5 text-xs border flex items-center gap-2 text-left transition-colors ${
                  state.bankName === bank
                    ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3] font-medium'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{bank}</span>
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pay-bank" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
              Or Select Any Participating Bank
            </label>
            <select
              id="pay-bank"
              value={state.bankName}
              onChange={(e) => onChange({ bankName: e.target.value })}
              className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
            >
              {ALL_BANKS.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 5. EMI & Pay Later */}
      {state.paymentMethod === 'emi' && (
        <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
          <div className="space-y-2">
            {EMI_PLANS.map((plan) => {
              const active = state.emiProvider === plan.id;
              const installment = Math.ceil(totalAmount / plan.months);
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      emiProvider: plan.id,
                      emiTenure: plan.months === 6 ? '6m' : plan.months === 3 ? '3m' : '0m-15d',
                    })
                  }
                  className={`w-full p-3 border text-left flex items-center justify-between transition-colors ${
                    active
                      ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cognac)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-card)]'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{plan.label}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">Instant paperless verification</p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-cognac)]">
                    {plan.months === 1 ? formatPrice(totalAmount) : `${formatPrice(installment)}/mo`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pay-emi-phone" className="block text-[11px] font-semibold tracking-[0.12em] uppercase">
              Eligible Mobile Number for {state.emiProvider}
            </label>
            <input
              id="pay-emi-phone"
              type="tel"
              autoComplete="off"
              value={state.emiPhone}
              onChange={(e) => onChange({ emiPhone: e.target.value })}
              placeholder="10-digit mobile linked with bank/PAN"
              className="w-full px-3.5 py-3 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
            />
          </div>
        </div>
      )}

      {/* 6. COD */}
      {state.paymentMethod === 'cod' && (
        <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] space-y-1.5">
          <p className="font-semibold">Cash or Doorstep UPI Scan on Delivery</p>
          <p className="text-[var(--text-secondary)]">
            Settle {formatPrice(totalAmount)} in cash or via courier UPI QR when your Beau Rivage parcel arrives.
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
  );
}

interface PaymentAuthModalProps {
  open: boolean;
  totalAmount: number;
  gateway: PaymentGatewayBrand;
  method: PaymentMethod;
  summaryText: string;
  otpInput: string;
  onOtpChange: (val: string) => void;
  processing: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function PaymentAuthModal({
  open,
  totalAmount,
  gateway,
  method,
  summaryText,
  otpInput,
  onOtpChange,
  processing,
  onCancel,
  onConfirm,
}: PaymentAuthModalProps) {
  const { formatPrice } = useStore();
  useEffect(() => {
    if (!open || processing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, processing, onCancel]);

  if (!open) return null;

  const needsOtp = method === 'card' || method === 'netbanking' || method === 'wallet' || method === 'emi';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#0B0807]/75"
      onClick={(e) => {
        if (e.target === e.currentTarget && !processing) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Simulated Payment Authorization"
        className="w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden"
      >
        <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] px-6 py-4 flex items-center justify-between border-b border-[var(--header-border)]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#C69D58]" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.16em] uppercase">
              {gateway.toUpperCase()} · Simulated Checkout
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            aria-label="Cancel payment authorization"
            className="text-[#CFC4B4] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">Merchant</p>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Beau Rivage Maison</p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{summaryText}</p>
            </div>
            <span className="font-mono-tabular text-xl font-semibold text-[var(--text-primary)]">
              {formatPrice(totalAmount)}
            </span>
          </div>

          {needsOtp ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="gateway-3ds-otp"
                  className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-primary)]"
                >
                  Enter 3D Secure / Bank OTP
                </label>
                <button
                  type="button"
                  onClick={() => onOtpChange('482910')}
                  className="text-[11px] underline text-[var(--accent-cognac)]"
                >
                  Fill Test OTP (482910)
                </button>
              </div>
              <input
                id="gateway-3ds-otp"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={otpInput}
                onChange={(e) => onOtpChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6-digit OTP (e.g. 482910)"
                className="w-full px-3.5 py-3 text-center text-base tracking-[0.25em] font-mono-tabular border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              />
              <p className="text-xs text-[var(--text-secondary)]">
                Enter any 6-digit authorization code (or tap Fill Test OTP) to authorize settlement with {gateway.toUpperCase()}.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] space-y-1.5">
              <p className="font-semibold text-[var(--text-primary)]">
                Confirm UPI Collect / QR Approval
              </p>
              <p>
                Tap Confirm below once you approve the payment request in your UPI app ({summaryText}).
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={onCancel}
              className="flex-1 py-3 border border-[var(--border-hairline)] text-xs uppercase tracking-[0.12em] font-medium"
            >
              Back
            </button>
            <button
              type="button"
              disabled={processing || (needsOtp && otpInput.trim().length < 4)}
              onClick={onConfirm}
              className="flex-1 py-3 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] text-xs uppercase tracking-[0.14em] font-semibold disabled:opacity-50"
            >
              {processing ? 'Settling...' : 'Authorize & Pay'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
