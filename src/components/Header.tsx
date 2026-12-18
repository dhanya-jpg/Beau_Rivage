import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

type MegaMenuKey = 'women' | 'men' | 'edits' | null;

export function Header() {
  const { navigate, currentPath, bagTotals, wishlistIds, user, setBagDrawerOpen } = useStore();
  const [megaMenu, setMegaMenu] = useState<MegaMenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMegaMenu(null);
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header
      className="sticky top-0 z-50 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E6E2DA]"
      onMouseLeave={() => setMegaMenu(null)}
    >
      {/* 3-Zone Top Bar Contract */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden w-9 h-9 flex items-center justify-center text-[#141413] shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
            className="font-display text-[19px] sm:text-[26px] font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#141413] whitespace-nowrap shrink-0"
          >
            Beau Rivage
          </a>
        </div>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em] uppercase text-[#5C5852]">
          <button
            type="button"
            onMouseEnter={() => setMegaMenu('women')}
            onClick={() => go('/women')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              currentPath === '/women'
                ? 'text-[#141413] border-[#6B1D2F]'
                : 'border-transparent hover:text-[#141413]'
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
                ? 'text-[#141413] border-[#6B1D2F]'
                : 'border-transparent hover:text-[#141413]'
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
                ? 'text-[#141413] border-[#6B1D2F]'
                : 'border-transparent hover:text-[#141413]'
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
                ? 'text-[#141413] border-[#6B1D2F]'
                : 'border-transparent hover:text-[#141413]'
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
                ? 'text-[#141413] border-[#6B1D2F]'
                : 'border-transparent hover:text-[#141413]'
            }`}
          >
            Maison
          </button>
        </nav>

        {/* Zone 3: Compact Actions + Primary Bag CTA */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => go('/search')}
            aria-label="Search garments and aesthetics"
            className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#141413] hover:text-[#6B1D2F] transition-colors"
          >
            <Search className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => go('/wishlist')}
            aria-label={`Saved wishlist (${wishlistIds.length} items)`}
            className="relative w-10 h-10 hidden sm:flex items-center justify-center text-[#141413] hover:text-[#6B1D2F] transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlistIds.length > 0 && (
              <span className="font-mono-tabular absolute top-1.5 right-1 text-[10px] font-semibold text-[#6B1D2F]">
                {wishlistIds.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => go(user ? '/account' : '/auth')}
            aria-label={user ? 'Open account profile' : 'Sign in or create account'}
            className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#141413] hover:text-[#6B1D2F] transition-colors"
          >
            <User className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setBagDrawerOpen(true)}
            aria-label={`Open shopping bag with ${bagTotals.itemCount} items`}
            className="px-2.5 sm:px-3.5 py-2 bg-[#141413] text-[#FAF9F6] hover:bg-[#6B1D2F] transition-colors text-[11px] sm:text-xs font-medium tracking-[0.1em] sm:tracking-[0.12em] uppercase flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag</span>
            <span className="font-mono-tabular">({bagTotals.itemCount})</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega-Menu */}
      {megaMenu && (
        <div className="hidden md:block border-t border-[#E6E2DA] bg-[#FAF9F6] shadow-[0_20px_40px_rgba(20,20,19,0.08)]">
          <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-4 gap-8">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852] mb-4">
                Departments
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button type="button" onClick={() => go('/women')} className="hover:text-[#6B1D2F] transition-colors">
                    Womenswear Hub
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/men')} className="hover:text-[#6B1D2F] transition-colors">
                    Menswear Hub
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/footwear')} className="hover:text-[#6B1D2F] transition-colors">
                    Footwear Atelier
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/accessories')} className="hover:text-[#6B1D2F] transition-colors">
                    Leather Goods & Silk
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852] mb-4">
                Categories
              </p>
              <ul className="space-y-2 text-sm grid grid-cols-1">
                <li><button type="button" onClick={() => go('/category/tailoring')} className="hover:text-[#6B1D2F]">Structured Tailoring</button></li>
                <li><button type="button" onClick={() => go('/category/outerwear')} className="hover:text-[#6B1D2F]">Coats & Outerwear</button></li>
                <li><button type="button" onClick={() => go('/category/knitwear')} className="hover:text-[#6B1D2F]">Fine Knitwear & Cashmere</button></li>
                <li><button type="button" onClick={() => go('/category/dresses')} className="hover:text-[#6B1D2F]">Silk Dresses & Skirts</button></li>
                <li><button type="button" onClick={() => go('/category/shirts')} className="hover:text-[#6B1D2F]">Poplin & Linen Shirting</button></li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852] mb-4">
                Casual & Denim
              </p>
              <ul className="space-y-2 text-sm">
                <li><button type="button" onClick={() => go('/category/denim')} className="hover:text-[#6B1D2F]">Japanese Selvedge Denim</button></li>
                <li><button type="button" onClick={() => go('/category/streetwear')} className="hover:text-[#6B1D2F]">Contemporary Streetwear</button></li>
                <li><button type="button" onClick={() => go('/category/active')} className="hover:text-[#6B1D2F]">Resort & Lounge</button></li>
                <li><button type="button" onClick={() => go('/category/footwear')} className="hover:text-[#6B1D2F]">Loafers & Court Sneakers</button></li>
                <li><button type="button" onClick={() => go('/category/bags')} className="hover:text-[#6B1D2F]">Calfskin Totes & Foulards</button></li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852] mb-4">
                Curated Style Edits
              </p>
              <ul className="space-y-2 text-sm">
                <li><button type="button" onClick={() => go('/edit/quiet-luxury')} className="hover:text-[#6B1D2F]">Quiet Luxury</button></li>
                <li><button type="button" onClick={() => go('/edit/riviera-linen')} className="hover:text-[#6B1D2F]">Riviera Linen</button></li>
                <li><button type="button" onClick={() => go('/edit/monochrome-atelier')} className="hover:text-[#6B1D2F]">Monochrome Atelier</button></li>
                <li><button type="button" onClick={() => go('/edit/avant-garde')} className="hover:text-[#6B1D2F]">Avant-Garde Draping</button></li>
                <li><button type="button" onClick={() => go('/edit/resort-evening')} className="hover:text-[#6B1D2F]">Resort & Eveningwear</button></li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Full Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6E2DA] bg-[#FAF9F6] max-h-[80vh] overflow-y-auto px-6 py-6 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852]">Departments</p>
            <div className="grid grid-cols-2 gap-2.5 text-sm font-medium">
              <button type="button" onClick={() => go('/women')} className="text-left py-2 border-b border-[#E6E2DA]">Women</button>
              <button type="button" onClick={() => go('/men')} className="text-left py-2 border-b border-[#E6E2DA]">Men</button>
              <button type="button" onClick={() => go('/footwear')} className="text-left py-2 border-b border-[#E6E2DA]">Footwear</button>
              <button type="button" onClick={() => go('/accessories')} className="text-left py-2 border-b border-[#E6E2DA]">Accessories</button>
              <button type="button" onClick={() => go('/shop')} className="text-left py-2 border-b border-[#E6E2DA]">Shop All</button>
              <button type="button" onClick={() => go('/search')} className="text-left py-2 border-b border-[#E6E2DA]">Search</button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852]">Fashion Edits</p>
            <div className="grid grid-cols-2 gap-2 text-sm text-[#5C5852]">
              <button type="button" onClick={() => go('/edit/quiet-luxury')} className="text-left py-1">Quiet Luxury</button>
              <button type="button" onClick={() => go('/edit/riviera-linen')} className="text-left py-1">Riviera Linen</button>
              <button type="button" onClick={() => go('/edit/monochrome-atelier')} className="text-left py-1">Monochrome</button>
              <button type="button" onClick={() => go('/edit/smart-casual')} className="text-left py-1">Smart Casual</button>
              <button type="button" onClick={() => go('/edit/resort-evening')} className="text-left py-1">Resort Evening</button>
              <button type="button" onClick={() => go('/edit/indie-heritage')} className="text-left py-1">Indie Heritage</button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5C5852]">Account & Maison</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <button type="button" onClick={() => go(user ? '/account' : '/auth')} className="text-left py-1">{user ? 'Profile' : 'Sign In'}</button>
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
  );
}
