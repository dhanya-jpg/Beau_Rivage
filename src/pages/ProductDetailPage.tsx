import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Heart, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { GarmentStudioPlate } from '../components/GarmentStudioPlate';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import { formatINR } from '../utils/catalogLogic';

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const { navigate, addToBag, toggleWishlist, isWishlisted } = useStore();
  const product = CATALOG.find((p) => p.slug === slug) || CATALOG[0];

  const [colorIdx, setColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setColorIdx(0);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setAddedFeedback(false);
  }, [product.id, product.sizes]);

  const activeColor = product.colors[colorIdx] || product.colors[0];
  const wishlisted = isWishlisted(product.id);

  const related = CATALOG.filter(
    (p) => p.id !== product.id && (p.department === product.department || p.category === product.category)
  ).slice(0, 4);

  const handleAdd = async () => {
    await addToBag(product, activeColor, selectedSize, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#5C5852]">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1.5 hover:text-[#141413] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Collection</span>
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/${product.department}`)}
          className="capitalize hover:text-[#141413]"
        >
          {product.department}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/category/${product.category}`)}
          className="capitalize hover:text-[#141413]"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#141413] truncate">{product.name}</span>
      </nav>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Sticky Garment Studio Plate (Zero 3D Look-Around) */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div
            data-cursor="view"
            className="aspect-[4/5] w-full border border-[#E6E2DA] bg-[#F2EFE9] overflow-hidden"
          >
            <GarmentStudioPlate
              silhouette={product.silhouette}
              color={activeColor}
              productName={product.name}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 text-xs text-[#5C5852] border border-[#E6E2DA] bg-white p-4">
            <div>
              <span className="block text-[10px] tracking-[0.14em] uppercase text-[#141413] font-semibold">
                Textile
              </span>
              <span className="mt-1 block">{product.fabric}</span>
            </div>
            <div>
              <span className="block text-[10px] tracking-[0.14em] uppercase text-[#141413] font-semibold">
                Provenance
              </span>
              <span className="mt-1 block">{product.origin}</span>
            </div>
            <div>
              <span className="block text-[10px] tracking-[0.14em] uppercase text-[#141413] font-semibold">
                Silhouette Fit
              </span>
              <span className="mt-1 block">{product.fit}</span>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Details */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-white border border-[#E6E2DA] p-6 sm:p-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#6B1D2F]">
              <span>{product.department}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              {product.badge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.badge}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#141413] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[#5C5852]">{product.subtitle}</p>
          </div>

          <div className="flex items-baseline justify-between pb-5 border-b border-[#E6E2DA]">
            <div className="flex items-baseline gap-3">
              <span className="font-mono-tabular text-2xl font-semibold text-[#141413]">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono-tabular text-sm text-[#5C5852] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>
            <span className="font-mono-tabular text-xs text-[#5C5852]">
              ★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>

          {/* Interactive Color Switcher */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-[0.14em] uppercase font-semibold text-[#141413]">
                Colourway
              </span>
              <span className="text-[#5C5852] font-medium">{activeColor.name}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((variant, idx) => {
                const selected = idx === colorIdx;
                return (
                  <button
                    key={variant.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    aria-label={`Choose colour ${variant.name}`}
                    aria-pressed={selected}
                    className={`flex items-center gap-2.5 px-3 py-2 border text-xs transition-all ${
                      selected
                        ? 'border-[#6B1D2F] bg-[#FAF9F6] ring-1 ring-[#6B1D2F]'
                        : 'border-[#E6E2DA] bg-white hover:border-[#141413]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#141413]/25 shrink-0"
                      style={{ backgroundColor: variant.hex }}
                    />
                    <span className="whitespace-nowrap">{variant.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-[0.14em] uppercase font-semibold text-[#141413]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => navigate('/size-guide')}
                className="underline text-[#5C5852] hover:text-[#141413]"
              >
                Size Guide
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {product.sizes.map((sz) => {
                const active = sz === selectedSize;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 text-xs font-mono-tabular border transition-colors ${
                      active
                        ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                        : 'bg-white text-[#141413] border-[#E6E2DA] hover:border-[#141413]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-4 bg-[#6B1D2F] text-[#FAF9F6] hover:bg-[#141413] transition-colors text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag — {formatINR(product.price)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product, activeColor.name)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-14 flex items-center justify-center border transition-colors ${
                wishlisted
                  ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                  : 'bg-white text-[#141413] border-[#E6E2DA] hover:border-[#141413]'
              }`}
            >
              <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Description & Atelier Details */}
          <div className="pt-4 border-t border-[#E6E2DA] space-y-4">
            <p className="text-sm text-[#5C5852] leading-relaxed">{product.description}</p>
            <ul className="space-y-2 text-xs text-[#141413]">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2">
                  <span className="text-[#6B1D2F] mt-0.5">·</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust Row */}
          <div className="pt-4 border-t border-[#E6E2DA] grid grid-cols-2 gap-3 text-xs text-[#5C5852]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#141413]" />
              <span>Free courier above ₹5,000</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#141413]" />
              <span>UPI, Card & COD verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      <section className="mt-20 pt-12 border-t border-[#E6E2DA]">
        <h2 className="font-display text-3xl font-medium text-[#141413] mb-8">
          Complementary Silhouettes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
