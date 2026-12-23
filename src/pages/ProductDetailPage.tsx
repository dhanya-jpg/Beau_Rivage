import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Check, Heart, ShieldCheck, ShoppingBag, Star, Truck, Zap } from 'lucide-react';
import { GarmentStudioPlate } from '../components/GarmentStudioPlate';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import type { ProductReview } from '../types/fashion';
import { calculateEstimatedDelivery } from '../utils/catalogLogic';

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const { navigate, addToBag, toggleWishlist, isWishlisted, reviews, setBagDrawerOpen, formatPrice } = useStore();
  const product = CATALOG.find((p) => p.slug === slug) || CATALOG[0];
  const [publicReviews, setPublicReviews] = useState<ProductReview[]>([]);

  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setAddedFeedback(false);
    fetch(`/api/reviews?productId=${encodeURIComponent(product.id)}`)
      .then((r) => (r.ok ? r.json() : { reviews: [] }))
      .then((data) => setPublicReviews(Array.isArray(data.reviews) ? data.reviews : []))
      .catch(() => setPublicReviews([]));
  }, [product.id, product.sizes]);

  const primaryColor = product.colors[0];
  const wishlisted = isWishlisted(product.id);
  const deliveryEstimate = calculateEstimatedDelivery(new Date(), 'standard', product.category);

  const productReviews = Array.from(
    new Map(
      [...reviews.filter((r) => r.productId === product.id), ...publicReviews].map((r) => [
        r.id,
        r,
      ])
    ).values()
  );

  const related = CATALOG.filter(
    (p) =>
      p.id !== product.id &&
      (p.niche === product.niche ||
        p.department === product.department ||
        p.category === product.category)
  ).slice(0, 4);

  const handleAdd = async () => {
    await addToBag(product, primaryColor, selectedSize, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = async () => {
    await addToBag(product, primaryColor, selectedSize, 1);
    setBagDrawerOpen(false);
    navigate('/checkout');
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
        {/* Left: Sticky Studio Garment Photo */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div
            data-cursor="view"
            className="aspect-[4/5] w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden"
          >
            <GarmentStudioPlate
              silhouette={product.silhouette}
              imageUrl={product.imageUrl}
              productName={product.name}
              sizeVariant="detail"
              priority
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
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono-tabular text-sm text-[var(--text-secondary)] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
            <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
              ★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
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
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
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
                    <span>Add to Bag — {formatPrice(product.price)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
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

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full py-3.5 bg-[var(--bg-inverted)] text-[var(--text-inverted)] hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Buy Now — Instant Gateway Checkout</span>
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
          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-2 text-[var(--text-primary)] font-medium">
              <Calendar className="w-4 h-4 text-[var(--accent-cognac)] shrink-0" />
              <span>Estimated Delivery by {deliveryEstimate.label}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[var(--accent-cognac)]" />
                <span>Free courier above {formatPrice(5000)}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-cognac)]" />
                <span>UPI, Cards, Wallets, EMI &amp; COD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Client Reviews */}
      <section className="mt-16 pt-12 border-t border-[var(--border-hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[var(--accent-cognac)]">
              Client Perspectives
            </p>
            <h2 className="font-display text-3xl font-medium text-[var(--text-primary)]">
              {productReviews.length > 0
                ? `Submitted Client Reviews (${productReviews.length})`
                : 'Customer Reviews (0 submitted yet)'}
            </h2>
          </div>
          <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
            {productReviews.length > 0
              ? `★ ${(productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length).toFixed(1)} average from submitted reviews`
              : `Catalog preview score: ★ ${product.rating.toFixed(1)} (illustrative only)`}
          </span>
        </div>

        {productReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {productReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-label={`Rated ${rev.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        aria-hidden="true"
                        className="w-3.5 h-3.5"
                        fill={s <= rev.rating ? 'var(--accent-cognac)' : 'none'}
                        stroke={s <= rev.rating ? 'var(--accent-cognac)' : 'var(--text-secondary)'}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--accent-cognac)] font-medium">
                    Fit: {rev.fitFeedback.replace('-', ' ')}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{rev.headline}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rev.comment}</p>
                <p className="text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-hairline)]">
                  {rev.authorName} · Order {rev.orderNumber} · Delivery {rev.deliveryRating}/5 · Packaging {rev.packagingRating}/5
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 text-sm text-[var(--text-secondary)] space-y-2">
            <p>No customer reviews have been submitted for this piece yet.</p>
            <p className="text-xs">
              After placing a demo order, customers can submit honest reviews from their receipt page. We do not fabricate customer reviews.
            </p>
          </div>
        )}
      </section>

      {/* Related Pieces */}
      <section className="mt-16 pt-12 border-t border-[var(--border-hairline)]">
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
