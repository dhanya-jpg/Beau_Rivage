import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { CATALOG } from '../data/catalog';
import { EDITORIAL_IMAGES } from '../data/pages';

export function HomePage() {
  const { navigate } = useStore();

  const signatureDrops = CATALOG.filter((p) => p.isBestseller).slice(0, 8);

  const styleEdits = [
    {
      title: 'Quiet Luxury',
      subtitle: 'Unbranded restraint & noble fibres',
      path: '/edit/quiet-luxury',
      image: EDITORIAL_IMAGES.menswear,
      count: '10 Silhouettes',
    },
    {
      title: 'Riviera Linen',
      subtitle: 'Washed Belgian flax & coastal suiting',
      path: '/edit/riviera-linen',
      image: EDITORIAL_IMAGES.knitwear,
      count: '7 Silhouettes',
    },
    {
      title: 'Leather & Footwear',
      subtitle: 'Tuscan hand-lasted loafers & totes',
      path: '/footwear',
      image: EDITORIAL_IMAGES.footwear,
      count: '5 Silhouettes',
    },
    {
      title: 'Atelier Heritage',
      subtitle: 'Okayama denim & French workwear',
      path: '/edit/indie-heritage',
      image: EDITORIAL_IMAGES.atelier,
      count: '6 Silhouettes',
    },
  ];

  return (
    <main>
      {/* Section 1: Editorial Campaign Hero (No 3D look-around) */}
      <section className="relative bg-[#141413] text-[#FAF9F6] overflow-hidden">
        <div className="relative min-h-[76vh] lg:min-h-[82vh] flex items-end">
          <img
            src={EDITORIAL_IMAGES.hero}
            alt="Beau Rivage Riviera campaign featuring ivory linen suiting and burgundy wool outerwear"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141413]/95 via-[#141413]/65 sm:via-[#141413]/40 to-[#141413]/15"
          />

          <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-12 sm:pb-16 pt-24">
            <div className="max-w-2xl space-y-5">
              <p className="text-xs tracking-[0.22em] uppercase text-[#E9DFCE]">
                Autumn · Riviera Collection 2026
              </p>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-medium leading-[1.04] tracking-tight text-balance">
                Tailored restraint for the modern wardrobe.
              </h1>
              <p className="text-sm sm:text-base text-[#EAE6DD]/90 max-w-xl leading-relaxed">
                Belgian flax blazers, mulberry silk dresses, and Tuscan leather goods—crafted in small batches and priced transparently between ₹3,000 and ₹10,000.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-7 py-3.5 bg-[#FAF9F6] text-[#141413] hover:bg-[#6B1D2F] hover:text-[#FAF9F6] transition-colors text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2.5 whitespace-nowrap"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/edit/quiet-luxury')}
                  className="px-6 py-3.5 border border-[#FAF9F6]/50 text-[#FAF9F6] hover:bg-[#FAF9F6]/10 transition-colors text-xs font-medium tracking-[0.16em] uppercase whitespace-nowrap"
                >
                  Quiet Luxury Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Curated Fashion Edits & Departments with CSS Perspective Depth */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Curated Aesthetics</p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#141413]">
              Shop by Fashion Direction
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="text-xs font-medium tracking-[0.14em] uppercase text-[#141413] border-b border-[#141413] pb-1 hover:text-[#6B1D2F] hover:border-[#6B1D2F] transition-colors self-start sm:self-auto"
          >
            Browse All 36+ Maison Pages
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 br-perspective-stage">
          {styleEdits.map((edit) => (
            <button
              key={edit.path}
              type="button"
              data-cursor="view"
              onClick={() => navigate(edit.path)}
              className="group text-left bg-white border border-[#E6E2DA] overflow-hidden br-tilt-card focus-visible:outline-2 focus-visible:outline-[#6B1D2F]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#F2EFE9] relative">
                <img
                  src={edit.image}
                  alt={edit.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 text-[#FAF9F6]">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#E9DFCE]">
                    {edit.count}
                  </p>
                  <h3 className="font-display text-2xl font-medium mt-0.5">{edit.title}</h3>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <span className="text-xs text-[#5C5852] truncate">{edit.subtitle}</span>
                <ArrowRight className="w-4 h-4 text-[#141413] shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 3: Signature Releases Grid (Live Color Swatches on Every Card) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14 border-t border-[#E6E2DA]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Interactive Colourways</p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#141413]">
              Signature Atelier Pieces
            </h2>
            <p className="text-sm text-[#5C5852]">
              Select any swatch below to preview bespoke fabric dye tones in real time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 border border-[#141413] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#141413] hover:text-[#FAF9F6] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            View All 24 Pieces
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {signatureDrops.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Section 4: Craftsmanship & Transparent Pricing Story */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E6E2DA] bg-white items-stretch">
          <div className="lg:col-span-7 relative min-h-[320px] lg:min-h-[440px] bg-[#F2EFE9]">
            <img
              src={EDITORIAL_IMAGES.atelier}
              alt="Beau Rivage European tailoring worktable with linen and wool fabric bolts"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">
                Atelier Provenance
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#141413] leading-tight text-balance">
                Direct from European mills, without traditional luxury markups.
              </h2>
              <p className="text-sm text-[#5C5852] leading-relaxed">
                By partnering directly with weavers in Biella, Como, Normandy, and Okayama, Beau Rivage delivers heirloom construction strictly between ₹3,000 and ₹10,000.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E6E2DA]">
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#141413]">₹3k–10k</p>
                <p className="text-xs text-[#5C5852] mt-1">Fair Atelier Range</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#141413]">100%</p>
                <p className="text-xs text-[#5C5852] mt-1">Natural Fibres</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#141413]">14 Days</p>
                <p className="text-xs text-[#5C5852] mt-1">Concierge Returns</p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigate('/craftsmanship')}
                className="px-6 py-3 bg-[#141413] text-[#FAF9F6] hover:bg-[#6B1D2F] transition-colors text-xs font-medium tracking-[0.14em] uppercase"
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
