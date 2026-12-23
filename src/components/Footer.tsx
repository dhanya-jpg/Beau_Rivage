import { useStore } from '../context/StoreContext';
import { openCookiePreferencesModal } from '../utils/cookieConsent';

export function Footer() {
  const { navigate, formatPrice } = useStore();

  const linkBtn = (label: string, path: string) => (
    <li key={path}>
      <button
        type="button"
        onClick={() => navigate(path)}
        className="text-sm text-[#CFC4B4] hover:text-[#C69D58] transition-colors text-left"
      >
        {label}
      </button>
    </li>
  );

  return (
    <footer className="bg-[var(--bg-espresso)] border-t border-[var(--header-border)] text-[#FBF8F3] mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Maison Intro */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="font-display text-2xl font-semibold tracking-[0.14em] uppercase text-[#FBF8F3]">
              Beau Rivage
            </h2>
            <p className="text-sm text-[#D6CBBB] leading-relaxed">
              Contemporary luxury menswear, womenswear, footwear, horology, and saddlery—priced transparently from {formatPrice(3000)} to {formatPrice(10000)} (INR base).
            </p>
            <p className="text-xs text-[#C7B9A7] leading-relaxed">
              Demo storefront · Checkout payments are simulated.
            </p>
          </div>

          {/* Departments & Categories */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C69D58] mb-4">
              Departments & Categories
            </h3>
            <ul className="space-y-2">
              {linkBtn('All Collection', '/shop')}
              {linkBtn('Womenswear', '/women')}
              {linkBtn('Menswear', '/men')}
              {linkBtn('Footwear Atelier', '/footwear')}
              {linkBtn('Accessories & Bags', '/accessories')}
              {linkBtn('Structured Tailoring', '/category/tailoring')}
              {linkBtn('Coats & Outerwear', '/category/outerwear')}
              {linkBtn('Cashmere & Knitwear', '/category/knitwear')}
              {linkBtn('Japanese Selvedge', '/category/denim')}
              {linkBtn('Silk Dresses & Skirts', '/category/dresses')}
              {linkBtn('Maison Horology', '/category/watches')}
              {linkBtn('Acetate Eyewear', '/category/eyewear')}
            </ul>
          </div>

          {/* Fashion Edits */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C69D58] mb-4">
              Fashion Edits
            </h3>
            <ul className="space-y-2">
              {linkBtn('Quiet Luxury', '/edit/quiet-luxury')}
              {linkBtn('Riviera Linen', '/edit/riviera-linen')}
              {linkBtn('Monochrome Atelier', '/edit/monochrome-atelier')}
              {linkBtn('Avant-Garde Draping', '/edit/avant-garde')}
              {linkBtn('Smart Casual', '/edit/smart-casual')}
              {linkBtn('Resort & Eveningwear', '/edit/resort-evening')}
              {linkBtn('Indie Heritage', '/edit/indie-heritage')}
              {linkBtn('2026 New Arrivals', '/edit/new-arrivals')}
              {linkBtn('Contemporary Streetwear', '/category/streetwear')}
              {linkBtn('Resort & Lounge', '/category/active')}
            </ul>
          </div>

          {/* The Maison */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C69D58] mb-4">
              The Maison
            </h3>
            <ul className="space-y-2">
              {linkBtn('Maison Beau Rivage', '/about')}
              {linkBtn('Textiles & Craftsmanship', '/craftsmanship')}
              {linkBtn('Editorial Lookbook', '/lookbook')}
              {linkBtn('Style Discovery Search', '/search')}
              {linkBtn('Contact & Inquiries', '/contact')}
            </ul>
          </div>

          {/* Client Care & Account */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C69D58] mb-4">
              Client Care & Account
            </h3>
            <ul className="space-y-2">
              {linkBtn('Sign In / Create Account', '/auth')}
              {linkBtn('Profile & Addresses', '/account')}
              {linkBtn('Gmail & Drive Workspace', '/workspace')}
              {linkBtn('Order History & Tracking', '/orders')}
              {linkBtn('Saved Wishlist', '/wishlist')}
              {linkBtn('Shopping Bag', '/bag')}
              {linkBtn('Precision Size Guide', '/size-guide')}
              {linkBtn('Shipping & Returns', '/shipping-returns')}
              {linkBtn('Frequently Asked Questions', '/faq')}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#3A302A] flex flex-col gap-5 text-xs text-[#D6CBBB]">
          <nav aria-label="Legal and compliance policies" className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="hover:text-[#D4AD6A] underline underline-offset-4 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms')}
              className="hover:text-[#D4AD6A] underline underline-offset-4 transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => navigate('/cookies')}
              className="hover:text-[#D4AD6A] underline underline-offset-4 transition-colors"
            >
              Cookie Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/refund-policy')}
              className="hover:text-[#D4AD6A] underline underline-offset-4 transition-colors"
            >
              Refund Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/legal')}
              className="hover:text-[#D4AD6A] underline underline-offset-4 transition-colors"
            >
              Business Details &amp; Notices
            </button>
            <button
              type="button"
              onClick={openCookiePreferencesModal}
              className="text-[#D4AD6A] hover:text-[#FBF8F3] underline underline-offset-4 transition-colors font-medium"
            >
              Cookie Preferences
            </button>
          </nav>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[#C7B9A7]">
            <p>© {new Date().getFullYear()} Beau Rivage (Demo Storefront — replace entity details in Business Notices before launch).</p>
            <p>Base currency INR · Multi-currency estimates</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
