import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import {
  CATALOG,
  COLOR_FAMILY_OPTIONS,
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
import { DEFAULT_FILTERS, filterAndSortProducts, formatINR } from '../utils/catalogLogic';

interface CatalogPageProps {
  routePath: string;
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

const CATEGORY_LABELS: { slug: CategorySlug | 'all'; label: string }[] = [
  { slug: 'all', label: 'All Categories' },
  { slug: 'tailoring', label: 'Tailoring & Blazers' },
  { slug: 'outerwear', label: 'Coats & Outerwear' },
  { slug: 'knitwear', label: 'Cashmere & Knitwear' },
  { slug: 'dresses', label: 'Silk Dresses & Skirts' },
  { slug: 'shirts', label: 'Poplin & Linen Shirts' },
  { slug: 'denim', label: 'Selvedge Denim' },
  { slug: 'streetwear', label: 'Contemporary Streetwear' },
  { slug: 'active', label: 'Resort & Lounge' },
  { slug: 'footwear', label: 'Footwear' },
  { slug: 'bags', label: 'Bags & Silk' },
];

function deriveInitialFilters(routePath: string): CatalogFilterState {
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
  return base;
}

export function CatalogPage({ routePath }: CatalogPageProps) {
  const [filters, setFilters] = useState<CatalogFilterState>(() =>
    deriveInitialFilters(routePath)
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters(deriveInitialFilters(routePath));
  }, [routePath]);

  const pageMeta =
    PAGE_DIRECTORY.find((p) => p.path === routePath) ||
    PAGE_DIRECTORY.find((p) => p.path === '/shop')!;

  const results = useMemo(() => filterAndSortProducts(CATALOG, filters), [filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.department !== 'all') count++;
    if (filters.category !== 'all') count++;
    if (filters.styleEdit !== 'all') count++;
    if (filters.color !== 'all') count++;
    if (filters.size !== 'all') count++;
    if (filters.fabric !== 'all') count++;
    if (filters.minPrice > 3000 || filters.maxPrice < 10000) count++;
    if (filters.search.trim()) count++;
    return count;
  }, [filters]);

  const resetFilters = () => setFilters(deriveInitialFilters(routePath));

  const filterSidebarContent = (
    <div className="space-y-7">
      {/* Search inside collection */}
      <div className="space-y-2">
        <label
          htmlFor="catalog-search-input"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]"
        >
          Search Garments
        </label>
        <input
          id="catalog-search-input"
          type="search"
          autoComplete="off"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          placeholder="Linen, blazer, silk, indigo..."
          className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
        />
      </div>

      {/* Department */}
      <div className="space-y-2.5">
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]">
          Department
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'women', 'men', 'footwear', 'accessories'] as (Department | 'all')[]).map(
            (dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, department: dept }))}
                className={`px-3 py-1.5 text-xs uppercase tracking-[0.08em] border transition-colors ${
                  filters.department === dept
                    ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                    : 'bg-white text-[#5C5852] border-[#E6E2DA] hover:border-[#141413]'
                }`}
              >
                {dept === 'all' ? 'All' : dept}
              </button>
            )
          )}
        </div>
      </div>

      {/* Fashion Aesthetic / Style Edit */}
      <div className="space-y-2">
        <label
          htmlFor="filter-style-edit"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]"
        >
          Fashion Style / Aesthetic
        </label>
        <select
          id="filter-style-edit"
          value={filters.styleEdit}
          onChange={(e) =>
            setFilters((f) => ({ ...f, styleEdit: e.target.value as StyleEditSlug | 'all' }))
          }
          className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
        >
          {STYLE_LABELS.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label
          htmlFor="filter-category"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) =>
            setFilters((f) => ({ ...f, category: e.target.value as CategorySlug | 'all' }))
          }
          className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
        >
          {CATEGORY_LABELS.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range (3k - 10k) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]">
            Price Ceiling
          </span>
          <span className="font-mono-tabular text-xs text-[#6B1D2F] font-medium">
            {formatINR(filters.minPrice)} – {formatINR(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={3000}
          max={10000}
          step={250}
          aria-label="Maximum price in INR"
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              maxPrice: Math.max(f.minPrice, Number(e.target.value)),
            }))
          }
          className="w-full accent-[#6B1D2F]"
        />
        <div className="flex gap-1.5 flex-wrap">
          {[
            { label: 'All (₹3k–10k)', min: 3000, max: 10000 },
            { label: 'Under ₹5,000', min: 3000, max: 5000 },
            { label: '₹5,000 – ₹7,500', min: 5000, max: 7500 },
            { label: '₹7,500 – ₹10,000', min: 7500, max: 10000 },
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
                    ? 'bg-[#6B1D2F] text-[#FAF9F6] border-[#6B1D2F]'
                    : 'bg-white text-[#5C5852] border-[#E6E2DA] hover:border-[#141413]'
                }`}
              >
                {bracket.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Family */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]">
          Colour Family
        </p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, color: 'all' }))}
            className={`w-full text-left px-3 py-1.5 text-xs border ${
              filters.color === 'all'
                ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                : 'border-[#E6E2DA] bg-white text-[#5C5852]'
            }`}
          >
            All Colourways
          </button>
          {COLOR_FAMILY_OPTIONS.map((cf) => (
            <button
              key={cf.label}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, color: cf.label }))}
              className={`w-full text-left px-3 py-1.5 text-xs border ${
                filters.color === cf.label
                  ? 'border-[#6B1D2F] bg-[#6B1D2F] text-[#FAF9F6]'
                  : 'border-[#E6E2DA] bg-white text-[#5C5852] hover:border-[#141413]'
              }`}
            >
              {cf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fabric */}
      <div className="space-y-2">
        <label
          htmlFor="filter-fabric"
          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]"
        >
          Textile & Material
        </label>
        <select
          id="filter-fabric"
          value={filters.fabric}
          onChange={(e) => setFilters((f) => ({ ...f, fabric: e.target.value }))}
          className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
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
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#141413]">
          Size
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, size: 'all' }))}
            className={`py-1.5 text-xs border ${
              filters.size === 'all'
                ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                : 'bg-white text-[#5C5852] border-[#E6E2DA]'
            }`}
          >
            All
          </button>
          {SIZE_OPTIONS.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, size: sz }))}
              className={`py-1.5 text-xs border font-mono-tabular ${
                filters.size === sz
                  ? 'bg-[#6B1D2F] text-[#FAF9F6] border-[#6B1D2F]'
                  : 'bg-white text-[#5C5852] border-[#E6E2DA] hover:border-[#141413]'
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
          className="w-full py-2.5 border border-[#141413] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#141413] hover:text-[#FAF9F6] transition-colors"
        >
          Reset Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Editorial Banner */}
      <div className="border border-[#E6E2DA] bg-white mb-10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">{pageMeta.eyebrow}</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#141413] text-balance">
            {pageMeta.title}
          </h1>
          <p className="text-sm text-[#5C5852] max-w-xl leading-relaxed">
            {pageMeta.description}
          </p>
        </div>
        {pageMeta.heroImage && (
          <div className="lg:col-span-5 min-h-[200px] max-h-[260px] bg-[#F2EFE9]">
            <img
              src={pageMeta.heroImage}
              alt={pageMeta.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Top Toolbar: Count + Style Quick Tabs + Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E6E2DA]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-4 py-2.5 border border-[#141413] bg-white text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>
          <p className="text-sm text-[#5C5852]">
            Showing{' '}
            <span className="font-mono-tabular font-semibold text-[#141413]">
              {results.length}
            </span>{' '}
            {results.length === 1 ? 'silhouette' : 'silhouettes'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="sort-select"
            className="text-xs tracking-[0.12em] uppercase text-[#5C5852] whitespace-nowrap"
          >
            Sort by
          </label>
          <select
            id="sort-select"
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((f) => ({ ...f, sortBy: e.target.value as SortOption }))
            }
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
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
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-[#F2EFE9]/55 border border-[#E6E2DA] p-6">
          {filterSidebarContent}
        </aside>

        <div className="lg:col-span-9">
          {results.length === 0 ? (
            <div className="border border-[#E6E2DA] bg-white p-12 text-center space-y-4">
              <p className="font-display text-3xl text-[#141413]">No matching silhouettes</p>
              <p className="text-sm text-[#5C5852] max-w-md mx-auto">
                No pieces matched your current combination of fabric, colourway, and price filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#6B1D2F] transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#141413]/45"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-[#FAF9F6] h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-4">
              <h2 className="font-display text-2xl font-medium">Refine Collection</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 flex items-center justify-center border border-[#E6E2DA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full py-3 bg-[#6B1D2F] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase"
            >
              Show {results.length} Results
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
