import React, { useEffect, useRef, useState } from 'react';
import { Globe, Heart, Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CurrencyCode } from '../types/fashion';
import { CATEGORY_LABELS_BY_DEPT } from '../utils/catalogLogic';
import { CURRENCY_LIST } from '../utils/currency';

type MegaMenuKey = 'women' | 'men' | 'edits' | null;

export function Header() {
  const {
    navigate,
    currentPath,
    theme,
    toggleTheme,
    currency,
    setCurrency,
    formatPrice,
    bagTotals,
    wishlistIds,
    user,
    setBagDrawerOpen,
  } = useStore();
  const [megaMenu, setMegaMenu] = useState<MegaMenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const headerEl = headerRef.current;
    const progressEl = progressRef.current;
    if (!headerEl) return;

    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const scrolled = y > 32 ? 'true' : 'false';
      if (headerEl.dataset.scrolled !== scrolled) {
        headerEl.dataset.scrolled = scrolled;
      }
      if (progressEl) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const ratio = max <= 0 ? 0 : Math.min(1, Math.max(0, y / max));
        progressEl.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentPath]);

  const go = (path: string) => {
    setMegaMenu(null);
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <>
      {/* Top Atelier Announcement Strip (scrolls naturally so sticky header never shifts document height) */}
      <div className="bg-[#0E0B09] border-b border-[var(--header-border)] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 py-1.5 flex items-center justify-between gap-4">
          <span className="truncate">
            Complimentary insured courier above {formatPrice(5000)} · European &amp; Japanese Textiles
          </span>
          <span className="hidden sm:inline whitespace-nowrap text-[#D8CEC0]">
            Transparent Atelier Range {formatPrice(3000)} – {formatPrice(10000)}
          </span>
        </div>
      </div>

      <header
        ref={headerRef}
        data-scrolled="false"
        className="br-header sticky top-0 z-50"
        onMouseLeave={() => setMegaMenu(null)}
      >
        {/* 3-Zone Constant-Height Top Bar — GPU-reactive on scroll with zero layout shift */}
        <div className="br-header-bar max-w-[1440px] mx-auto px-2.5 sm:px-8 flex items-center justify-between gap-1.5 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-8 h-8 flex items-center justify-center text-[var(--header-text)] shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                go('/');
              }}
              className="font-display text-[17px] min-[400px]:text-[20px] sm:text-[26px] font-semibold tracking-[0.09em] sm:tracking-[0.14em] uppercase text-[var(--header-text)] whitespace-nowrap shrink-0"
            >
              Beau Rivage
            </a>
            <span className="br-header-scroll-badge hidden 2xl:inline-block text-[10px] tracking-[0.18em] uppercase text-[#C69D58] border-l border-[var(--header-border)] pl-3 whitespace-nowrap">
              Maison 2026
            </span>
          </div>

          {/* Zone 2: 6 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-[12px] font-medium tracking-[0.12em] uppercase text-[var(--header-muted)]">
            <button
              type="button"
              onMouseEnter={() => setMegaMenu('women')}
              onClick={() => go('/women')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                currentPath === '/women'
                  ? 'text-[var(--header-text)] border-[var(--accent-cognac)]'
                  : 'border-transparent hover:text-[var(--header-text)]'
              }`}
            >
              Women
            </button>
            <button
              type="button"
              onMouseEnter={() => setMegaMenu('men')}
              onClick={() => go('/men')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                currentPath === '/men'
                  ? 'text-[var(--header-text)] border-[var(--accent-cognac)]'
                  : 'border-transparent hover:text-[var(--header-text)]'
              }`}
            >
              Men
            </button>
            <button
              type="button"
              onMouseEnter={() => setMegaMenu('edits')}
              onClick={() => go('/edit/quiet-luxury')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                currentPath.startsWith('/edit/')
                  ? 'text-[var(--header-text)] border-[var(--accent-cognac)]'
                  : 'border-transparent hover:text-[var(--header-text)]'
              }`}
            >
              Style Edits
            </button>
            <button
              type="button"
              onMouseEnter={() => setMegaMenu(null)}
              onClick={() => go('/shop')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                currentPath === '/shop'
                  ? 'text-[var(--header-text)] border-[var(--accent-cognac)]'
                  : 'border-transparent hover:text-[var(--header-text)]'
              }`}
            >
              Shop All
            </button>
            <button
              type="button"
              onMouseEnter={() => setMegaMenu(null)}
              onClick={() => go('/lookbook')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                currentPath === '/lookbook' || currentPath === '/about'
                  ? 'text-[var(--header-text)] border-[var(--accent-cognac)]'
                  : 'border-transparent hover:text-[var(--header-text)]'
              }`}
            >
              Maison
            </button>
            <button
              type="button"
              onMouseEnter={() => setMegaMenu(null)}
              onClick={() => go('/workspace')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                currentPath === '/workspace'
                  ? 'text-[var(--header-text)] border-[var(--accent-cognac)]'
                  : 'border-transparent hover:text-[var(--header-text)]'
              }`}
            >
              Workspace
            </button>
          </nav>

          {/* Zone 3: Currency Switcher + Theme Toggle + Compact Actions + Saddle Cognac Bag CTA */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <label
              className="hidden sm:flex items-center gap-1 h-7 sm:h-9 px-1.5 border border-[var(--header-border)] text-[var(--header-muted)] hover:border-[#C69D58]/60 transition-colors shrink-0"
              title="Display currency (approximate reference FX rates; settled in INR)"
            >
              <Globe className="w-3.5 h-3.5 text-[#C69D58] shrink-0" />
              <select
                aria-label="Select display currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent text-[10px] sm:text-[11px] font-medium tracking-[0.06em] text-[var(--header-text)] focus:outline-none cursor-pointer pr-0.5"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#1A1411] text-[#FBF8F3]">
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
              title={`Current: ${theme === 'light' ? 'Atelier Light' : 'Espresso Dark'} — Click to switch`}
              className="h-7 sm:h-9 px-1.5 sm:px-2.5 border border-[var(--header-border)] text-[var(--header-muted)] hover:text-[#C69D58] hover:border-[#C69D58]/60 transition-colors flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5 text-[#C69D58]" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#C69D58]" />
              )}
              <span className="hidden xl:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              onClick={() => go('/search')}
              aria-label="Search garments and aesthetics"
              className="w-7 h-7 sm:w-9 sm:h-9 flex items-center justify-center text-[var(--header-muted)] hover:text-[var(--header-text)] transition-colors"
            >
              <Search className="w-4 h-4 sm:w-[17px] sm:h-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => go('/wishlist')}
              aria-label={`Saved wishlist (${wishlistIds.length} items)`}
              className="relative w-9 h-9 hidden sm:flex items-center justify-center text-[var(--header-muted)] hover:text-[var(--header-text)] transition-colors"
            >
              <Heart className="w-[17px] h-[17px]" />
              {wishlistIds.length > 0 && (
                <span className="font-mono-tabular absolute top-1 right-0.5 text-[10px] font-semibold text-[#C69D58]">
                  {wishlistIds.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => go(user ? '/account' : '/auth')}
              aria-label={user ? 'Open account profile' : 'Sign in or create account'}
              className="w-7 h-7 sm:w-9 sm:h-9 flex items-center justify-center text-[var(--header-muted)] hover:text-[var(--header-text)] transition-colors"
            >
              <User className="w-4 h-4 sm:w-[17px] sm:h-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => setBagDrawerOpen(true)}
              aria-label={`Open shopping bag with ${bagTotals.itemCount} items`}
              className="px-2 sm:px-4 py-1.5 sm:py-2 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-[10px] sm:text-xs font-medium tracking-[0.08em] sm:tracking-[0.12em] uppercase flex items-center gap-1 sm:gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag</span>
              <span className="font-mono-tabular">({bagTotals.itemCount})</span>
            </button>
          </div>
        </div>

        {/* Live Scroll Progress Hairline attached cleanly to Header bottom edge */}
        <div aria-hidden="true" className="h-[2px] w-full bg-[var(--header-border)] overflow-hidden">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#B84A24] via-[#C69D58] to-[#B84A24] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Department-Specific Desktop Mega-Menu */}
        {megaMenu && (
          <div className="hidden md:block border-t border-[var(--header-border)] bg-[#1A1411] text-[#FBF8F3] shadow-2xl">
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-4 gap-8">
              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58] mb-4">
                  Departments
                </p>
                <ul className="space-y-2.5 text-sm text-[#EAE1D4]">
                  <li><button type="button" onClick={() => go('/women')} className="hover:text-[#C69D58] transition-colors">Womenswear Hub</button></li>
                  <li><button type="button" onClick={() => go('/men')} className="hover:text-[#C69D58] transition-colors">Menswear Hub</button></li>
                  <li><button type="button" onClick={() => go('/footwear')} className="hover:text-[#C69D58] transition-colors">Footwear Atelier</button></li>
                  <li><button type="button" onClick={() => go('/accessories')} className="hover:text-[#C69D58] transition-colors">Leather Goods, Watches &amp; Eyewear</button></li>
                </ul>
              </div>

              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58] mb-4">
                  {megaMenu === 'women'
                    ? 'Womenswear Categories'
                    : megaMenu === 'men'
                      ? 'Menswear Categories'
                      : 'Tailoring & Silhouettes'}
                </p>
                <ul className="space-y-2 text-sm text-[#EAE1D4]">
                  {(megaMenu === 'men'
                    ? CATEGORY_LABELS_BY_DEPT.men.slice(1, 6)
                    : CATEGORY_LABELS_BY_DEPT.women.slice(1, 6)
                  ).map((cat) => (
                    <li key={cat.slug}>
                      <button
                        type="button"
                        onClick={() =>
                          go(
                            megaMenu === 'women' || megaMenu === 'men'
                              ? `/${megaMenu}?cat=${cat.slug}`
                              : `/category/${cat.slug}`
                          )
                        }
                        className="hover:text-[#C69D58] text-left"
                      >
                        {cat.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58] mb-4">
                  Accoutrements &amp; Footwear
                </p>
                <ul className="space-y-2 text-sm text-[#EAE1D4]">
                  <li><button type="button" onClick={() => go('/category/footwear')} className="hover:text-[#C69D58]">Loafers, Heels &amp; Sneakers</button></li>
                  <li><button type="button" onClick={() => go('/category/bags')} className="hover:text-[#C69D58]">Calfskin Totes &amp; Silk Foulards</button></li>
                  <li><button type="button" onClick={() => go('/category/watches')} className="hover:text-[#C69D58]">Automatic &amp; Moonphase Watches</button></li>
                  <li><button type="button" onClick={() => go('/category/eyewear')} className="hover:text-[#C69D58]">Takiron Acetate Eyewear</button></li>
                  <li><button type="button" onClick={() => go('/category/denim')} className="hover:text-[#C69D58]">Okayama Selvedge Denim</button></li>
                </ul>
              </div>

              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58] mb-4">
                  Curated Style Edits
                </p>
                <ul className="space-y-2 text-sm text-[#EAE1D4]">
                  <li><button type="button" onClick={() => go('/edit/quiet-luxury')} className="hover:text-[#C69D58]">Quiet Luxury</button></li>
                  <li><button type="button" onClick={() => go('/edit/riviera-linen')} className="hover:text-[#C69D58]">Riviera Linen</button></li>
                  <li><button type="button" onClick={() => go('/edit/monochrome-atelier')} className="hover:text-[#C69D58]">Monochrome Atelier</button></li>
                  <li><button type="button" onClick={() => go('/edit/avant-garde')} className="hover:text-[#C69D58]">Avant-Garde Draping</button></li>
                  <li><button type="button" onClick={() => go('/edit/resort-evening')} className="hover:text-[#C69D58]">Resort &amp; Eveningwear</button></li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--header-border)] bg-[#1A1411] text-[#FBF8F3] max-h-[80vh] overflow-y-auto px-6 py-6 space-y-6">
            <div className="space-y-3 pb-3 border-b border-[var(--header-border)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">
                  Currency
                </span>
                <select
                  aria-label="Select display currency (mobile)"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="px-3 py-1.5 border border-[var(--header-border)] bg-[#0E0B09] text-xs tracking-[0.08em] text-[#FBF8F3]"
                >
                  {CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">
                  Appearance
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-3 py-1.5 border border-[var(--header-border)] text-xs uppercase tracking-[0.12em] flex items-center gap-2 text-[#FBF8F3]"
                >
                  {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-[#C69D58]" /> : <Sun className="w-3.5 h-3.5 text-[#C69D58]" />}
                  <span>{theme === 'light' ? 'Dark Theme' : 'Light Theme'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">Departments</p>
              <div className="grid grid-cols-2 gap-2.5 text-sm font-medium">
                <button type="button" onClick={() => go('/women')} className="text-left py-2 border-b border-[var(--header-border)]">Women</button>
                <button type="button" onClick={() => go('/men')} className="text-left py-2 border-b border-[var(--header-border)]">Men</button>
                <button type="button" onClick={() => go('/footwear')} className="text-left py-2 border-b border-[var(--header-border)]">Footwear</button>
                <button type="button" onClick={() => go('/accessories')} className="text-left py-2 border-b border-[var(--header-border)]">Accessories</button>
                <button type="button" onClick={() => go('/shop')} className="text-left py-2 border-b border-[var(--header-border)]">Shop All</button>
                <button type="button" onClick={() => go('/search')} className="text-left py-2 border-b border-[var(--header-border)]">Search</button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">Fashion Edits</p>
              <div className="grid grid-cols-2 gap-2 text-sm text-[#D8CEC0]">
                <button type="button" onClick={() => go('/edit/quiet-luxury')} className="text-left py-1">Quiet Luxury</button>
                <button type="button" onClick={() => go('/edit/riviera-linen')} className="text-left py-1">Riviera Linen</button>
                <button type="button" onClick={() => go('/edit/monochrome-atelier')} className="text-left py-1">Monochrome</button>
                <button type="button" onClick={() => go('/edit/smart-casual')} className="text-left py-1">Smart Casual</button>
                <button type="button" onClick={() => go('/edit/resort-evening')} className="text-left py-1">Resort Evening</button>
                <button type="button" onClick={() => go('/edit/indie-heritage')} className="text-left py-1">Indie Heritage</button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#C69D58]">Account &amp; Maison</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <button type="button" onClick={() => go(user ? '/account' : '/auth')} className="text-left py-1">{user ? 'Profile' : 'Sign In'}</button>
                <button type="button" onClick={() => go('/workspace')} className="text-left py-1">Gmail, Drive &amp; Docs</button>
                <button type="button" onClick={() => go('/orders')} className="text-left py-1">Orders</button>
                <button type="button" onClick={() => go('/wishlist')} className="text-left py-1">Wishlist ({wishlistIds.length})</button>
                <button type="button" onClick={() => go('/about')} className="text-left py-1">About Maison</button>
                <button type="button" onClick={() => go('/size-guide')} className="text-left py-1">Size Guide</button>
                <button type="button" onClick={() => go('/contact')} className="text-left py-1">Concierge</button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
