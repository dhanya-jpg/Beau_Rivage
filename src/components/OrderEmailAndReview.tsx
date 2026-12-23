import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Mail, Send, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CustomerOrder, ProductReview } from '../types/fashion';

function StarRatingInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-[var(--text-primary)]">{label}</span>
      <div className="flex items-center gap-1" role="group" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${label} ${star} out of 5 stars`}
            className="p-1 transition-transform hover:scale-110"
          >
            <Star
              className="w-4 h-4"
              fill={star <= value ? 'var(--accent-cognac)' : 'none'}
              stroke={star <= value ? 'var(--accent-cognac)' : 'var(--text-secondary)'}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

interface OrderConfirmationMailModalProps {
  open: boolean;
  order: CustomerOrder;
  resending: boolean;
  onResend: () => void;
  onClose: () => void;
  onJumpToReview: () => void;
}

export function OrderConfirmationMailModal({
  open,
  order,
  resending,
  onResend,
  onClose,
  onJumpToReview,
}: OrderConfirmationMailModalProps) {
  const { formatPrice } = useStore();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const recipient = order.customerEmail || order.shippingAddress.email || 'No email provided';
  const subject =
    order.emailReceipt?.subject ||
    `Beau Rivage Order Confirmed (${order.orderNumber}) — Expected Delivery ${order.estimatedDeliveryLabel || 'In 4 Business Days'}`;
  const deliveryHeadline = order.estimatedDeliveryLabel || 'Within 4 Business Days';

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#0B0807]/75 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order Confirmation Email Preview"
        className="w-full max-w-2xl bg-[var(--bg-card)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden my-auto"
      >
        {/* Inbox Header */}
        <div className="px-6 py-4 bg-[var(--bg-espresso)] text-[#FBF8F3] border-b border-[var(--header-border)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mail className="w-4 h-4 text-[#C69D58] shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#C69D58]">
                Order Confirmation Mail
              </p>
              <p className="text-xs font-medium truncate">{subject}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close email preview"
            className="text-[#CFC4B4] hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metadata Envelope */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] text-xs space-y-1">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">From:</strong>{' '}
              {order.emailReceipt?.deliveryMode === 'smtp'
                ? 'Beau Rivage (Configured SMTP Sender)'
                : order.emailReceipt?.deliveryMode === 'gmail_api'
                  ? 'Your Connected Gmail Account'
                  : 'Beau Rivage Maison'}
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--accent-cognac)]">
              {order.emailReceipt?.deliveryMode === 'smtp'
                ? 'Delivered to Inbox (SMTP)'
                : order.emailReceipt?.deliveryMode === 'gmail_api'
                  ? 'Delivered via Gmail API'
                  : 'In-App Preview Only'}
            </span>
          </div>
          <p className="text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">To:</strong> {recipient}
          </p>
          {order.emailReceipt?.deliveryMode !== 'smtp' &&
            order.emailReceipt?.deliveryMode !== 'gmail_api' && (
              <p className="text-[11px] text-[var(--accent-cognac)]">
                {order.emailReceipt?.deliveryNote ||
                  'Connect Google (Gmail) on your receipt or configure SMTP Secrets to deliver to your inbox.'}
              </p>
            )}
        </div>

        {/* Mail Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 flex items-start gap-3">
            <Calendar className="w-5 h-5 text-[var(--accent-cognac)] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-cognac)]">
                Estimated Delivery Date
              </p>
              <p className="text-base font-semibold text-[var(--text-primary)] mt-0.5">
                Arriving by {deliveryHeadline}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Dispatch by {order.dispatchByLabel || 'Next business day'} ·{' '}
                {order.shippingSpeed === 'express'
                  ? 'Express Priority Air'
                  : 'Insured Atelier Courier'}
              </p>
            </div>
          </div>

          {/* Items inside Mail */}
          <div className="space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
              Your Ordered Items ({order.items.length})
            </p>
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex justify-between gap-4 pb-3 border-b border-[var(--border-hairline)]"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Size {item.size} · Qty {item.quantity}
                    {item.fabric ? ` · ${item.fabric}` : ''}
                  </p>
                  <p className="text-xs font-medium text-[var(--accent-cognac)] mt-1">
                    Item Delivery: {item.estimatedDeliveryLabel || deliveryHeadline}
                  </p>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)] shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Address & Settlement Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)]">
            <div className="space-y-1">
              <p className="font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                Delivery Destination
              </p>
              <p className="text-[var(--text-primary)] font-medium">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-[var(--text-secondary)]">
                {order.shippingAddress.line1}
                {order.shippingAddress.landmark ? `, ${order.shippingAddress.landmark}` : ''}
              </p>
              <p className="text-[var(--text-secondary)]">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p className="font-mono-tabular text-[var(--text-secondary)]">
                {order.shippingAddress.phone}
              </p>
            </div>

            <div className="space-y-1">
              <p className="font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                Payment Settlement
              </p>
              <p className="text-[var(--text-secondary)]">
                Gateway: {(order.paymentGateway || 'razorpay').toUpperCase()} ({order.paymentMethod.toUpperCase()})
              </p>
              <p className="font-mono-tabular text-[var(--text-secondary)]">
                Ref: {order.paymentReference}
              </p>
              <p className="text-[var(--text-primary)] font-semibold pt-1">
                Total: {formatPrice(order.total)} (
                {order.paymentStatus === 'paid' ? 'Paid' : 'COD Pending'})
              </p>
            </div>
          </div>

          {/* Mail Review Request Block */}
          <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] p-5 text-center space-y-3">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">
              We Value Your Perspective
            </p>
            <h3 className="font-display text-2xl font-medium">
              Review Everything in Your Order
            </h3>
            <p className="text-xs text-[#CFC4B4] max-w-md mx-auto leading-relaxed">
              Rate garment fit, fabric hand-feel, atelier packaging, and courier delivery across every item you purchased.
            </p>
            <button
              type="button"
              onClick={onJumpToReview}
              className="px-6 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[var(--accent-cognac-hover)] transition-colors"
            >
              Review Order &amp; Items Now
            </button>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={resending}
            onClick={onResend}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-cognac)] hover:underline disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{resending ? 'Sending Mail...' : 'Resend Order Mail'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-medium uppercase tracking-[0.12em]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface DraftItemReview {
  productId: string;
  productName: string;
  rating: number;
  fitFeedback: 'runs-small' | 'true-to-size' | 'relaxed';
  headline: string;
  comment: string;
}

export function OrderReviewSection({ order }: { order: CustomerOrder }) {
  const { user, reviews, submitOrderReviews, navigate } = useStore();

  const existingOrderReviews = reviews.filter((r) => r.orderId === order.id);

  const [craftsmanshipRating, setCraftsmanshipRating] = useState(5);
  const [packagingRating, setPackagingRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [reviewConsent, setReviewConsent] = useState(false);
  const [itemDrafts, setItemDrafts] = useState<Record<string, DraftItemReview>>(() => {
    const map: Record<string, DraftItemReview> = {};
    for (const item of order.items) {
      map[item.productId] = {
        productId: item.productId,
        productName: item.name,
        rating: 5,
        fitFeedback: 'true-to-size',
        headline: '',
        comment: '',
      };
    }
    return map;
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateDraft = (productId: string, patch: Partial<DraftItemReview>) => {
    setItemDrafts((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], ...patch },
    }));
  };

  const handleSubmitAllReviews = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const entries = Object.values(itemDrafts);
    for (const entry of entries) {
      if (entry.headline.trim().length < 2 || entry.comment.trim().length < 4) {
        setErrorMsg(`Please add a short headline and review comment for ${entry.productName}.`);
        return;
      }
    }
    if (!reviewConsent) {
      setErrorMsg('Please confirm that your review is honest and agree to public display under our Terms & Privacy Policy.');
      return;
    }

    setSubmitting(true);
    try {
      await submitOrderReviews(
        entries.map((entry) => ({
          productId: entry.productId,
          productName: entry.productName,
          orderId: order.id,
          orderNumber: order.orderNumber,
          userId: user?.uid || order.userId,
          authorName: user?.displayName || order.shippingAddress.fullName || 'Client',
          rating: entry.rating,
          fitFeedback: entry.fitFeedback,
          headline: entry.headline.trim(),
          comment: entry.comment.trim(),
          craftsmanshipRating,
          packagingRating,
          deliveryRating,
        }))
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not publish your review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="review"
      className="mt-10 pt-8 border-t border-[var(--border-hairline)] space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs tracking-[0.18em] uppercase text-[var(--accent-cognac)]">
          Client Review Invitation
        </p>
        <h2 className="font-display text-3xl font-medium text-[var(--text-primary)]">
          Review Your Items, Packaging &amp; Delivery
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          As requested in your confirmation mail, share your feedback on every garment and overall delivery experience.
        </p>
      </div>

      {existingOrderReviews.length > 0 ? (
        <div className="space-y-4">
          <div className="p-4 border border-[var(--accent-cognac)] bg-[var(--bg-surface)] flex items-center gap-3 text-sm text-[var(--text-primary)]">
            <CheckCircle2 className="w-5 h-5 text-[var(--accent-cognac)] shrink-0" />
            <span>Your submitted review for order {order.orderNumber} is published.</span>
          </div>
          {existingOrderReviews.map((rev: ProductReview) => (
            <div
              key={rev.id}
              className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-sm text-[var(--text-primary)]">{rev.productName}</p>
                <span className="font-mono-tabular text-xs text-[var(--accent-cognac)]">
                  ★ {rev.rating}/5 · Fit: {rev.fitFeedback.replace('-', ' ')}
                </span>
              </div>
              <p className="font-medium text-sm text-[var(--text-primary)]">{rev.headline}</p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rev.comment}</p>
              <p className="text-[11px] text-[var(--text-secondary)] pt-1">
                Craftsmanship {rev.craftsmanshipRating}/5 · Packaging {rev.packagingRating}/5 · Delivery{' '}
                {rev.deliveryRating}/5
              </p>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmitAllReviews} className="space-y-6">
          {/* Overall Experience Ratings */}
          <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
              1. Overall Atelier &amp; Delivery Experience
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StarRatingInput
                label="Garment Craftsmanship"
                value={craftsmanshipRating}
                onChange={setCraftsmanshipRating}
              />
              <StarRatingInput
                label="Atelier Packaging"
                value={packagingRating}
                onChange={setPackagingRating}
              />
              <StarRatingInput
                label="Courier & Delivery"
                value={deliveryRating}
                onChange={setDeliveryRating}
              />
            </div>
          </div>

          {/* Individual Item Review Cards */}
          <div className="space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
              2. Individual Garment Reviews
            </p>
            {order.items.map((item) => {
              const draft = itemDrafts[item.productId];
              if (!draft) return null;
              return (
                <div
                  key={item.productId}
                  className="p-5 border border-[var(--border-hairline)] bg-[var(--bg-card)] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                    <div>
                      <h3 className="text-base font-medium text-[var(--text-primary)]">{item.name}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Size {item.size} · Delivery {item.estimatedDeliveryLabel || order.estimatedDeliveryLabel}
                      </p>
                    </div>
                    <StarRatingInput
                      label="Item Rating"
                      value={draft.rating}
                      onChange={(rating) => updateDraft(item.productId, { rating })}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[var(--text-secondary)] mr-2">
                      Sizing &amp; Fit:
                    </span>
                    {[
                      { id: 'runs-small' as const, label: 'Runs Small' },
                      { id: 'true-to-size' as const, label: 'True to Size' },
                      { id: 'relaxed' as const, label: 'Relaxed Fit' },
                    ].map((fit) => (
                      <button
                        key={fit.id}
                        type="button"
                        onClick={() => updateDraft(item.productId, { fitFeedback: fit.id })}
                        className={`px-3 py-1.5 text-xs border transition-colors ${
                          draft.fitFeedback === fit.id
                            ? 'border-[var(--accent-cognac)] bg-[var(--accent-cognac)] text-[#FBF8F3]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {fit.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label
                        htmlFor={`rev-head-${item.productId}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]"
                      >
                        Review Headline
                      </label>
                      <input
                        id={`rev-head-${item.productId}`}
                        type="text"
                        value={draft.headline}
                        onChange={(e) => updateDraft(item.productId, { headline: e.target.value })}
                        placeholder="e.g., Clean stitching and comfortable drape"
                        className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor={`rev-body-${item.productId}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]"
                      >
                        Review Comment
                      </label>
                      <textarea
                        id={`rev-body-${item.productId}`}
                        rows={3}
                        value={draft.comment}
                        onChange={(e) => updateDraft(item.productId, { comment: e.target.value })}
                        placeholder="Share honest details on fabric, stitching, fit, packaging, and delivery..."
                        className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer leading-relaxed">
            <input
              type="checkbox"
              checked={reviewConsent}
              onChange={(e) => setReviewConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
            />
            <span>
              I confirm this review reflects my honest experience and consent to publishing my display name and review under the{' '}
              <button type="button" onClick={() => navigate('/terms')} className="underline text-[var(--accent-cognac)]">
                Terms
              </button>{' '}
              and{' '}
              <button type="button" onClick={() => navigate('/privacy')} className="underline text-[var(--accent-cognac)]">
                Privacy Policy
              </button>
              .
            </span>
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)]"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
          >
            {submitting ? 'Publishing Review...' : 'Submit Review for Order & Items'}
          </button>
        </form>
      )}
    </section>
  );
}
