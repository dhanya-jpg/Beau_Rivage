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
    (p) =>
      p.id !== product.id &&
      (p.niche === product.niche ||
        p.department === product.department ||
        p.category === product.category)
  ).slice(0, 4);

  const handleAdd = async () => {
    await addToBag(product, activeColor, selectedSize, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-xs text-[var(--text-secondary)] flex-wrap"
      >
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1.5 hover:text-[var(--accent-cognac)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Collection</span>
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/${product.department}`)}
          className="capitalize hover:text-[var(--accent-cognac)]"
        >
          {product.department}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/category/${product.category}`)}
          className="capitalize hover:text-[var(--accent-cognac)]"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[var(--text-primary)] truncate">{product.name}</span>
      </nav>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Sticky Real Studio Photo with Live Dye Colourway */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div
            data-cursor="view"
            className="aspect-[4/5] w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden"
          >
            <GarmentStudioPlate
              silhouette={product.silhouette}
              imageUrl={product.imageUrl}
              color={activeColor}
              productName={product.name}
              isDefaultColor={colorIdx === 0}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 text-xs text-[var(--text-secondary)] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
            <div>
              <span className="block text-[10px] tracking-[0.14em] uppercase text-[var(--text-primary)] font-semibold">
                Textile
              </span>
              <span className="mt-1 block">{product.fabric}</span>
            </div>
            <div>
              <span className="block text-[10px] tracking-[0.14em] uppercase text-[var(--text-primary)] font-semibold">
                Provenance
              </span>
              <span className="mt-1 block">{product.origin}</span>
            </div>
            <div>
              <span className="block text-[10px] tracking-[0.14em] uppercase text-[var(--text-primary)] font-semibold">
                Silhouette Fit
              </span>
              <span className="mt-1 block">{product.fit}</span>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Details */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] uppercase text-[var(--accent-cognac)] font-medium">
              <span>{product.department}</span>
              <span aria-hidden="true">·</span>
              <span>{product.niche}</span>
              {product.badge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.badge}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{product.subtitle}</p>
          </div>

          <div className="flex items-baseline justify-between pb-5 border-b border-[var(--border-hairline)]">
            <div className="flex items-baseline gap-3">
              <span className="font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono-tabular text-sm text-[var(--text-secondary)] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>
            <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
              ★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>

          {/* Interactive Color Switcher */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-[0.14em] uppercase font-semibold text-[var(--text-primary)]">
                Colourway
              </span>
              <span className="text-[var(--text-secondary)] font-medium">{activeColor.name}</span>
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
                    className={`flex items-center gap-2.5 px-3 py-2 border text-xs transition-colors ${
                      selected
                        ? 'border-[var(--accent-cognac)] bg-[var(--bg-surface)] text-[var(--text-primary)] ring-1 ring-[var(--accent-cognac)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#161210]/30 shrink-0"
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
              <span className="tracking-[0.14em] uppercase font-semibold text-[var(--text-primary)]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => navigate('/size-guide')}
                className="underline text-[var(--text-secondary)] hover:text-[var(--accent-cognac)]"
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
                        ? 'bg-[var(--bg-inverted)] text-[var(--text-inverted)] border-[var(--bg-inverted)]'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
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
              className="flex-1 py-4 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2"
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
                  ? 'bg-[var(--bg-inverted)] text-[var(--text-inverted)] border-[var(--bg-inverted)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
              }`}
            >
              <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Description & Atelier Details */}
          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {product.description}
            </p>
            <ul className="space-y-2 text-xs text-[var(--text-primary)]">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2">
                  <span className="text-[var(--accent-cognac)] mt-0.5">·</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust Row */}
          <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-3 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--accent-cognac)]" />
              <span>Free courier above ₹5,000</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-cognac)]" />
              <span>UPI, Card &amp; COD verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      <section className="mt-20 pt-12 border-t border-[var(--border-hairline)]">
        <h2 className="font-display text-3xl font-medium text-[var(--text-primary)] mb-8">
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
