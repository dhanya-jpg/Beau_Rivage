import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import { FREE_SHIPPING_THRESHOLD } from '../utils/catalogLogic';
import { GarmentStudioPlate } from './GarmentStudioPlate';

export function BagDrawer() {
  const {
    user,
    bag,
    bagTotals,
    currency,
    formatPrice,
    bagDrawerOpen,
    setBagDrawerOpen,
    updateBagQuantity,
    removeFromBag,
    navigate,
  } = useStore();

  useEffect(() => {
    if (!bagDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBagDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagDrawerOpen, setBagDrawerOpen]);

  if (!bagDrawerOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((bagTotals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div
        className="fixed inset-0 bg-[#0B0807]/60"
        onClick={() => setBagDrawerOpen(false)}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className="relative z-10 w-full max-w-md bg-[var(--bg-canvas)] text-[var(--text-primary)] h-full flex flex-col border-l border-[var(--border-hairline)] shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] bg-[var(--bg-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--accent-cognac)] font-medium">Beau Rivage</p>
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              Shopping Bag ({bagTotals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setBagDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--accent-cognac)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] space-y-1.5">
          <p className="text-xs text-[var(--text-primary)]">
            {bagTotals.freeShippingRemaining === 0 && bagTotals.subtotal > 0
              ? 'Complimentary insured courier delivery unlocked.'
              : `Add ${formatPrice(bagTotals.freeShippingRemaining)} more for complimentary delivery.`}
          </p>
          <div className="h-1 w-full bg-[var(--border-hairline)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-cognac)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {bag.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 mx-auto text-[var(--text-secondary)]" strokeWidth={1.2} />
              <p className="font-display text-2xl text-[var(--text-primary)]">Your bag is empty</p>
              <p className="text-sm text-[var(--text-secondary)]">
                Explore tailored silhouettes priced between {formatPrice(3000)} and {formatPrice(10000)}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBagDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            bag.map((item) => {
              const photoUrl =
                item.imageUrl || CATALOG.find((p) => p.id === item.productId)?.imageUrl;
              return (
                <div
                  key={item.id}
                  className="flex gap-4 pb-4 border-b border-[var(--border-hairline)]"
                >
                  <div className="w-20 h-24 shrink-0 border border-[var(--border-hairline)] overflow-hidden">
                    <GarmentStudioPlate
                      imageUrl={photoUrl}
                      silhouette={item.silhouette}
                      productName={item.name}
                      sizeVariant="thumb"
                      priority
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setBagDrawerOpen(false);
                            navigate(`/product/${item.slug}`);
                          }}
                          className="text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-cognac)] text-left truncate"
                        >
                          {item.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromBag(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[var(--text-secondary)] hover:text-[var(--accent-cognac)] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        Size {item.size}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[var(--border-hairline)] bg-[var(--bg-card)]">
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[var(--bg-surface)]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-tabular w-7 text-center text-xs">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[var(--bg-surface)]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-mono-tabular text-sm font-medium">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Totals */}
        {bag.length > 0 && (
          <div className="p-6 border-t border-[var(--border-hairline)] bg-[var(--bg-card)] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span className="font-mono-tabular">{formatPrice(bagTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Delivery</span>
                <span className="font-mono-tabular">
                  {bagTotals.shipping === 0 ? 'Complimentary' : formatPrice(bagTotals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Estimated GST (5%)</span>
                <span className="font-mono-tabular">{formatPrice(bagTotals.tax)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
                <span>Total</span>
                <span className="font-mono-tabular">{formatPrice(bagTotals.total)}</span>
              </div>
              {currency !== 'INR' && (
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Estimated {currency} display — settled in INR at checkout.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setBagDrawerOpen(false);
                  navigate('/bag');
                }}
                className="py-3 border border-[var(--border-hairline)] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[var(--bg-surface)] transition-colors"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setBagDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[var(--accent-cognac-hover)] transition-colors"
              >
                {user ? 'Checkout' : 'Sign In & Buy'}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
