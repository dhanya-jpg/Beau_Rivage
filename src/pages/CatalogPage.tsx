import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  CATALOG,
  FABRIC_OPTIONS,
  SIZE_OPTIONS,
} from '../data/catalog';
import { PAGE_DIRECTORY } from '../data/pages';
import type {
  CatalogFilterState,
  CategorySlug,
  Department,
  SortOption,
  StyleEditSlug,
} from '../types/fashion';
import {
  CATEGORY_LABELS_BY_DEPT,
  DEFAULT_FILTERS,
  filterAndSortProducts,
  getDepartmentNiches,
} from '../utils/catalogLogic';
import { formatCurrencyCompact } from '../utils/currency';

interface CatalogPageProps {
  routePath: string;
  routeSearch?: string;
}

const STYLE_LABELS: { slug: StyleEditSlug | 'all'; label: string }[] = [
  { slug: 'all', label: 'All Fashion Styles' },
  { slug: 'quiet-luxury', label: 'Quiet Luxury' },
  { slug: 'riviera-linen', label: 'Riviera Linen' },
  { slug: 'monochrome-atelier', label: 'Monochrome Atelier' },
  { slug: 'avant-garde', label: 'Avant-Garde Draping' },
  { slug: 'smart-casual', label: 'Smart Casual' },
  { slug: 'resort-evening', label: 'Resort & Evening' },
  { slug: 'indie-heritage', label: 'Indie Heritage' },
  { slug: 'new-arrivals', label: 'New Arrivals' },
];

function deriveInitialFilters(routePath: string, routeSearch = ''): CatalogFilterState {
  const base = { ...DEFAULT_FILTERS };
  if (routePath === '/women') base.department = 'women';
  else if (routePath === '/men') base.department = 'men';
  else if (routePath === '/footwear') base.department = 'footwear';
  else if (routePath === '/accessories') base.department = 'accessories';
  else if (routePath.startsWith('/category/')) {
    base.category = routePath.replace('/category/', '') as CategorySlug;
  } else if (routePath.startsWith('/edit/')) {
    base.styleEdit = routePath.replace('/edit/', '') as StyleEditSlug;
  }

  if (routeSearch) {
    const params = new URLSearchParams(routeSearch);
    const catParam = params.get('cat');
    const nicheParam = params.get('niche');
    if (catParam) base.category = catParam as CategorySlug;
    if (nicheParam) base.niche = nicheParam;
  }

  return base;
}

export function CatalogPage({ routePath, routeSearch = '' }: CatalogPageProps) {
  const { currency, formatPrice } = useStore();
  const [filters, setFilters] = useState<CatalogFilterState>(() =>
    deriveInitialFilters(routePath, routeSearch)
  );
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters(deriveInitialFilters(routePath, routeSearch));
    setVisibleCount(12);
  }, [routePath, routeSearch]);

  const pageMeta =
    PAGE_DIRECTORY.find((p) => p.path === routePath) ||
    PAGE_DIRECTORY.find((p) => p.path === '/shop')!;

  const departmentCategories = useMemo(
    () => CATEGORY_LABELS_BY_DEPT[filters.department] || CATEGORY_LABELS_BY_DEPT.all,
    [filters.department]
  );

  const departmentNiches = useMemo(
    () => getDepartmentNiches(CATALOG, filters.department),
    [filters.department]
  );

  const results = useMemo(() => filterAndSortProducts(CATALOG, filters), [filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.department !== 'all') count++;
    if (filters.category !== 'all') count++;
    if (filters.niche !== 'all') count++;
    if (filters.styleEdit !== 'all') count++;
    if (filters.size !== 'all') count++;
    if (filters.fabric !== 'all') count++;
    if (filters.minPrice > 3000 || filters.maxPrice < 10000) count++;
    if (filters.search.trim()) count++;
    return count;
  }, [filters]);

  const resetFilters = () => setFilters(deriveInitialFilters(routePath, routeSearch));

  const filterSidebarContent = (
    <div className="space-y-7">
      {/* Search inside collection */}
      <div className="space-y-2">
        <label
          htmlFor="catalog-search-input"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]"
        >
          Search Garments
        </label>
        <input
          id="catalog-search-input"
          type="search"
          autoComplete="off"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          placeholder="Linen, watch, silk, denim..."
          className="w-full px-3 py-2.5 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
        />
      </div>

      {/* Department */}
      <div className="space-y-2.5">
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]">
          Department
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'women', 'men', 'footwear', 'accessories'] as (Department | 'all')[]).map(
            (dept) => (
              <button
                key={dept}
                type="button"
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    department: dept,
                    category: 'all',
                    niche: 'all',
                  }))
                }
                className={`px-3 py-1.5 text-xs uppercase tracking-[0.08em] border transition-colors ${
                  filters.department === dept
                    ? 'bg-[var(--bg-inverted)] text-[var(--text-inverted)] border-[var(--bg-inverted)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
                }`}
              >
                {dept === 'all' ? 'All' : dept}
              </button>
            )
          )}
        </div>
      </div>

      {/* Niche Filter */}
      <div className="space-y-2">
        <label
          htmlFor="filter-niche"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]"
        >
          Wardrobe Niche
        </label>
        <select
          id="filter-niche"
          value={filters.niche}
          onChange={(e) => setFilters((f) => ({ ...f, niche: e.target.value }))}
          className="w-full px-3 py-2.5 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
        >
          <option value="all">All Atelier Niches</option>
          {departmentNiches.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      {/* Fashion Aesthetic / Style Edit */}
      <div className="space-y-2">
        <label
          htmlFor="filter-style-edit"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]"
        >
          Fashion Style / Aesthetic
        </label>
        <select
          id="filter-style-edit"
          value={filters.styleEdit}
          onChange={(e) =>
            setFilters((f) => ({ ...f, styleEdit: e.target.value as StyleEditSlug | 'all' }))
          }
          className="w-full px-3 py-2.5 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
        >
          {STYLE_LABELS.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Department-Specific Category */}
      <div className="space-y-2">
        <label
          htmlFor="filter-category"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) =>
            setFilters((f) => ({ ...f, category: e.target.value as CategorySlug | 'all' }))
          }
          className="w-full px-3 py-2.5 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
        >
          {departmentCategories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range (3k - 10k) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]">
            Price Ceiling
          </span>
          <span className="font-mono-tabular text-xs text-[var(--accent-cognac)] font-medium">
            {formatPrice(filters.minPrice)} – {formatPrice(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={3000}
          max={10000}
          step={250}
          aria-label="Maximum price filter"
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              maxPrice: Math.max(f.minPrice, Number(e.target.value)),
            }))
          }
          className="w-full accent-[var(--accent-cognac)]"
        />
        <div className="flex gap-1.5 flex-wrap">
          {[
            {
              label: `All (${formatCurrencyCompact(3000, currency)}–${formatCurrencyCompact(10000, currency)})`,
              min: 3000,
              max: 10000,
            },
            { label: `Under ${formatCurrencyCompact(5000, currency)}`, min: 3000, max: 5000 },
            {
              label: `${formatCurrencyCompact(5000, currency)} – ${formatCurrencyCompact(7500, currency)}`,
              min: 5000,
              max: 7500,
            },
            {
              label: `${formatCurrencyCompact(7500, currency)} – ${formatCurrencyCompact(10000, currency)}`,
              min: 7500,
              max: 10000,
            },
          ].map((bracket) => {
            const active =
              filters.minPrice === bracket.min && filters.maxPrice === bracket.max;
            return (
              <button
                key={bracket.label}
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, minPrice: bracket.min, maxPrice: bracket.max }))
                }
                className={`px-2.5 py-1 text-[11px] border transition-colors ${
                  active
                    ? 'bg-[var(--accent-cognac)] text-[#FBF8F3] border-[var(--accent-cognac)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
                }`}
              >
                {bracket.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fabric */}
      <div className="space-y-2">
        <label
          htmlFor="filter-fabric"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]"
        >
          Textile &amp; Material
        </label>
        <select
          id="filter-fabric"
          value={filters.fabric}
          onChange={(e) => setFilters((f) => ({ ...f, fabric: e.target.value }))}
          className="w-full px-3 py-2.5 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
        >
          <option value="all">All Fabrics</option>
          {FABRIC_OPTIONS.map((fab) => (
            <option key={fab} value={fab}>
              {fab}
            </option>
          ))}
        </select>
      </div>

      {/* Size */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]">
          Size
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, size: 'all' }))}
            className={`py-1.5 text-xs border transition-colors ${
              filters.size === 'all'
                ? 'bg-[var(--bg-inverted)] text-[var(--text-inverted)] border-[var(--bg-inverted)]'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
            }`}
          >
            All
          </button>
          {SIZE_OPTIONS.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, size: sz }))}
              className={`py-1.5 text-xs border font-mono-tabular transition-colors ${
                filters.size === sz
                  ? 'bg-[var(--accent-cognac)] text-[#FBF8F3] border-[var(--accent-cognac)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 border border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[var(--bg-inverted)] hover:text-[var(--text-inverted)] transition-colors"
        >
          Reset Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Hermès-Inspired Dark Espresso Editorial Banner */}
      <div className="border border-[var(--header-border)] bg-[var(--bg-espresso)] text-[#FBF8F3] mb-8 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C69D58]">{pageMeta.eyebrow}</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#FBF8F3] text-balance">
            {pageMeta.title}
          </h1>
          <p className="text-sm text-[#D8CEC0] max-w-xl leading-relaxed">
            {pageMeta.description}
          </p>
        </div>
        {pageMeta.heroImage && (
          <div className="lg:col-span-5 min-h-[200px] max-h-[270px] bg-[#221C18]">
            <img
              src={pageMeta.heroImage}
              alt={pageMeta.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}
      </div>

      {/* Department-Specific Categories & Deep Niche Ribbon */}
      <div className="mb-8 space-y-3 pb-6 border-b border-[var(--border-hairline)]">
        <div
          aria-label="Department Categories"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {departmentCategories.map((cat) => {
            const active = filters.category === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, category: cat.slug }))}
                className={`px-3.5 py-2 text-[11px] font-medium tracking-[0.12em] uppercase border whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--bg-inverted)] text-[var(--text-inverted)] border-[var(--bg-inverted)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-cognac)]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {departmentNiches.length > 1 && (
          <div
            aria-label="Atelier Fashion Niches"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <span className="text-[10px] tracking-[0.18em] uppercase text-[var(--accent-cognac)] font-semibold whitespace-nowrap pr-1">
              Niches:
            </span>
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, niche: 'all' }))}
              className={`px-3 py-1 text-[11px] border whitespace-nowrap shrink-0 transition-colors ${
                filters.niche === 'all'
                  ? 'bg-[var(--accent-cognac)] text-[#FBF8F3] border-[var(--accent-cognac)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
              }`}
            >
              All Niches
            </button>
            {departmentNiches.map((niche) => {
              const active = filters.niche === niche;
              return (
                <button
                  key={niche}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, niche }))}
                  className={`px-3 py-1 text-[11px] border whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--accent-cognac)] text-[#FBF8F3] border-[var(--accent-cognac)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--text-primary)]'
                  }`}
                >
                  {niche}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Toolbar: Count + Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-4 py-2.5 border border-[var(--text-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>
          <p className="text-sm text-[var(--text-secondary)]">
            Showing{' '}
            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
              {results.length}
            </span>{' '}
            {results.length === 1 ? 'silhouette' : 'silhouettes'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="sort-select"
            className="text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)] whitespace-nowrap"
          >
            Sort by
          </label>
          <select
            id="sort-select"
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((f) => ({ ...f, sortBy: e.target.value as SortOption }))
            }
            className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
          >
            <option value="featured">Featured Curated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Main Split: Desktop Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
          {filterSidebarContent}
        </aside>

        <div className="lg:col-span-9">
          {results.length === 0 ? (
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-card)] p-12 text-center space-y-4">
              <p className="font-display text-3xl text-[var(--text-primary)]">
                No matching silhouettes
              </p>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                No pieces matched your current combination of category, niche, fabric, and price filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {results.slice(0, visibleCount).map((product, idx) => (
                  <ProductCard key={product.id} product={product} priority={idx < 3} />
                ))}
              </div>
              {visibleCount < results.length && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="px-7 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors text-xs font-semibold tracking-[0.14em] uppercase"
                  >
                    Load {Math.min(12, results.length - visibleCount)} More Silhouettes ({results.length - visibleCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(results.length)}
                    className="px-5 py-3 border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors text-xs font-medium tracking-[0.12em] uppercase"
                  >
                    Show All ({results.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#161210]/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-[var(--bg-card)] text-[var(--text-primary)] h-full overflow-y-auto p-6 space-y-6 border-r border-[var(--border-hairline)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
              <h2 className="font-display text-2xl font-medium">Refine Collection</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 flex items-center justify-center border border-[var(--border-hairline)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full py-3 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs font-medium tracking-[0.14em] uppercase"
            >
              Show {results.length} Results
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
