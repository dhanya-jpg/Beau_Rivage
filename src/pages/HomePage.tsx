import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import { EDITORIAL_IMAGES } from '../data/pages';
import { formatCurrencyRange } from '../utils/currency';

export function HomePage() {
  const { navigate, currency, formatPrice } = useStore();

  const signatureDrops = CATALOG.filter((p) => p.isBestseller).slice(0, 8);

  const styleEdits = [
    {
      title: 'Quiet Luxury',
      subtitle: 'Unbranded restraint & noble fibres',
      path: '/edit/quiet-luxury',
      image: EDITORIAL_IMAGES.menswear,
      count: '16 Silhouettes',
    },
    {
      title: 'Riviera Linen',
      subtitle: 'Washed Belgian flax & coastal suiting',
      path: '/edit/riviera-linen',
      image: EDITORIAL_IMAGES.knitwear,
      count: '10 Silhouettes',
    },
    {
      title: 'Leather & Footwear',
      subtitle: 'Tuscan hand-lasted loafers & horology',
      path: '/footwear',
      image: EDITORIAL_IMAGES.footwear,
      count: '11 Accoutrements',
    },
    {
      title: 'Atelier Heritage',
      subtitle: 'Okayama denim & French workwear',
      path: '/edit/indie-heritage',
      image: EDITORIAL_IMAGES.atelier,
      count: '9 Silhouettes',
    },
  ];

  const maisonDepartments = [
    { label: 'Tailoring', path: '/category/tailoring' },
    { label: 'Mulberry Silk', path: '/category/dresses' },
    { label: 'Belgian Flax', path: '/edit/riviera-linen' },
    { label: 'Biella Cashmere', path: '/category/knitwear' },
    { label: 'Maison Horology', path: '/category/watches' },
    { label: 'Acetate Eyewear', path: '/category/eyewear' },
    { label: 'Tuscan Footwear', path: '/footwear' },
    { label: 'Saddlery & Bags', path: '/accessories' },
  ];

  return (
    <main>
      {/* Section 1: Editorial Campaign Hero (Hermès-Inspired Deep Espresso Framing) */}
      <section className="relative bg-[var(--bg-espresso)] text-[#FBF8F3] overflow-hidden">
        <div className="relative min-h-[74vh] lg:min-h-[82vh] flex items-end">
          <img
            src={EDITORIAL_IMAGES.hero}
            alt="Beau Rivage Riviera campaign featuring tailored wool coats and linen separates"
            referrerPolicy="no-referrer"
            width={1280}
            height={714}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#161210]/95 via-[#161210]/60 sm:via-[#161210]/40 to-[#161210]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#161210]/80 via-[#161210]/30 to-transparent"
          />

          <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-12 sm:pb-16 pt-24">
            <div className="max-w-2xl space-y-5">
              <p className="text-xs tracking-[0.22em] uppercase text-[#E5C17A] font-medium">
                Autumn · Riviera Collection 2026
              </p>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-medium leading-[1.04] tracking-tight text-balance">
                Tailored restraint for the modern wardrobe.
              </h1>
              <p className="text-sm sm:text-base text-[#EAE1D4]/90 max-w-xl leading-relaxed">
                Belgian flax blazers, mulberry silk dresses, automatic timepieces, and Tuscan leather goods—crafted in small batches and priced transparently between {formatPrice(3000)} and {formatPrice(10000)}.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-7 py-3.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2.5 whitespace-nowrap"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/edit/quiet-luxury')}
                  className="px-6 py-3.5 border border-[#C69D58]/70 text-[#FBF8F3] hover:bg-[#FBF8F3]/10 transition-colors text-xs font-medium tracking-[0.16em] uppercase whitespace-nowrap"
                >
                  Quiet Luxury Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Espresso Atelier Craft Ribbon */}
      <section className="bg-[var(--bg-espresso)] border-y border-[var(--header-border)] text-[#EAE1D4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4 overflow-x-auto">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[#C69D58] whitespace-nowrap shrink-0">
            Maison Disciplines
          </span>
          <div className="flex items-center gap-6 sm:gap-8 shrink-0">
            {maisonDepartments.map((dept) => (
              <button
                key={dept.path}
                type="button"
                onClick={() => navigate(dept.path)}
                className="text-xs tracking-[0.14em] uppercase text-[#D8CEC0] hover:text-[#C69D58] transition-colors whitespace-nowrap"
              >
                {dept.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Curated Fashion Edits & Departments */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)] font-medium">
              Curated Aesthetics
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
              Shop by Fashion Direction
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--text-primary)] border-b border-[var(--text-primary)] pb-1 hover:text-[var(--accent-cognac)] hover:border-[var(--accent-cognac)] transition-colors self-start sm:self-auto"
          >
            Browse All 38+ Maison Pages
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {styleEdits.map((edit) => (
            <button
              key={edit.path}
              type="button"
              data-cursor="view"
              onClick={() => navigate(edit.path)}
              className="br-card-perf group text-left bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-cognac)]/60 overflow-hidden focus-visible:outline-2 focus-visible:outline-[var(--accent-cognac)]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-[var(--bg-surface)] relative">
                <img
                  src={edit.image}
                  alt={edit.title}
                  referrerPolicy="no-referrer"
                  width={480}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#161210]/85 via-[#161210]/15 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 text-[#FBF8F3]">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#C69D58]">
                    {edit.count}
                  </p>
                  <h3 className="font-display text-2xl font-medium mt-0.5">{edit.title}</h3>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-secondary)] truncate">{edit.subtitle}</span>
                <ArrowRight className="w-4 h-4 text-[var(--accent-cognac)] shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 3: Signature Releases Grid (40 Unique Internet Photographs + Live Swatches) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 border-t border-[var(--border-hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)] font-medium">
              Atelier Signatures
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
              Signature Atelier Pieces
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Crafted from noble European and Japanese textiles between {formatPrice(3000)} and {formatPrice(10000)}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 border border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[var(--bg-inverted)] hover:text-[var(--text-inverted)] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            View All {CATALOG.length} Pieces
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {signatureDrops.map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 4} />
          ))}
        </div>
      </section>

      {/* Section 4: Rich Dark Espresso Craftsmanship & Transparent Pricing Story */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--header-border)] bg-[var(--bg-espresso)] text-[#FBF8F3] items-stretch">
          <div className="lg:col-span-7 relative min-h-[320px] lg:min-h-[460px] bg-[#221C18]">
            <img
              src={EDITORIAL_IMAGES.atelier}
              alt="Beau Rivage European tailoring worktable with linen and wool fabric bolts"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#C69D58]">
                Atelier Provenance
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#FBF8F3] leading-tight text-balance">
                Direct from European mills, without traditional luxury markups.
              </h2>
              <p className="text-sm text-[#CFC4B4] leading-relaxed">
                By partnering directly with weavers in Biella, Como, Normandy, and Okayama, Beau Rivage delivers heirloom construction strictly between {formatPrice(3000)} and {formatPrice(10000)}.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--header-border)]">
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#C69D58]">
                  {formatCurrencyRange(3000, 10000, currency)}
                </p>
                <p className="text-xs text-[#B8AB99] mt-1">Fair Atelier Range</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#C69D58]">100%</p>
                <p className="text-xs text-[#B8AB99] mt-1">Natural Fibres</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#C69D58]">14 Days</p>
                <p className="text-xs text-[#B8AB99] mt-1">Concierge Returns</p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigate('/craftsmanship')}
                className="px-6 py-3.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.14em] uppercase"
              >
                Explore Our Mills
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
