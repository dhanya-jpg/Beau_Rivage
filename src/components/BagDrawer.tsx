import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, FREE_SHIPPING_THRESHOLD } from '../utils/catalogLogic';
import { GarmentStudioPlate } from './GarmentStudioPlate';

export function BagDrawer() {
  const {
    bag,
    bagTotals,
    bagDrawerOpen,
    setBagDrawerOpen,
    updateBagQuantity,
    removeFromBag,
    navigate,
  } = useStore();

  if (!bagDrawerOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((bagTotals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div
        className="fixed inset-0 bg-[#141413]/45 backdrop-blur-[2px]"
        onClick={() => setBagDrawerOpen(false)}
      />

      <aside
        aria-label="Shopping bag"
        className="relative z-10 w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E6E2DA] shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[#E6E2DA] flex items-center justify-between">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852]">Beau Rivage</p>
            <h2 className="font-display text-2xl font-medium text-[#141413]">
              Shopping Bag ({bagTotals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setBagDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center border border-[#E6E2DA] hover:border-[#141413] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 bg-[#F2EFE9] border-b border-[#E6E2DA] space-y-1.5">
          <p className="text-xs text-[#141413]">
            {bagTotals.freeShippingRemaining === 0 && bagTotals.subtotal > 0
              ? 'Complimentary insured courier delivery unlocked.'
              : `Add ${formatINR(bagTotals.freeShippingRemaining)} more for complimentary delivery.`}
          </p>
          <div className="h-1 w-full bg-[#E6E2DA] overflow-hidden">
            <div
              className="h-full bg-[#6B1D2F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {bag.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 mx-auto text-[#5C5852]" strokeWidth={1.2} />
              <p className="font-display text-2xl text-[#141413]">Your bag is empty</p>
              <p className="text-sm text-[#5C5852]">
                Explore tailored silhouettes priced between ₹3,000 and ₹10,000.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBagDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#6B1D2F] transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            bag.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 pb-4 border-b border-[#E6E2DA]"
              >
                <div className="w-20 h-24 shrink-0 border border-[#E6E2DA] overflow-hidden">
                  <GarmentStudioPlate
                    silhouette={item.silhouette}
                    color={{
                      name: item.colorName,
                      hex: item.colorHex,
                      secondaryHex: item.secondaryHex,
                      buttonHex: item.buttonHex,
                    }}
                    productName={item.name}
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
                        className="text-sm font-medium text-[#141413] hover:text-[#6B1D2F] text-left truncate"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#5C5852] hover:text-[#6B1D2F] p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#5C5852] mt-0.5 flex items-center gap-1.5">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full border border-[#141413]/20"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span>{item.colorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Size {item.size}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-[#E6E2DA] bg-white">
                      <button
                        type="button"
                        onClick={() => updateBagQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2EFE9]"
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
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2EFE9]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono-tabular text-sm font-medium">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {bag.length > 0 && (
          <div className="p-6 border-t border-[#E6E2DA] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C5852]">
                <span>Subtotal</span>
                <span className="font-mono-tabular">{formatINR(bagTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C5852]">
                <span>Delivery</span>
                <span className="font-mono-tabular">
                  {bagTotals.shipping === 0 ? 'Complimentary' : formatINR(bagTotals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[#5C5852]">
                <span>Estimated GST (5%)</span>
                <span className="font-mono-tabular">{formatINR(bagTotals.tax)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6E2DA] font-semibold text-[#141413]">
                <span>Total</span>
                <span className="font-mono-tabular">{formatINR(bagTotals.total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setBagDrawerOpen(false);
                  navigate('/bag');
                }}
                className="py-3 border border-[#141413] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#F2EFE9] transition-colors"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setBagDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 bg-[#6B1D2F] text-[#FAF9F6] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#141413] transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
