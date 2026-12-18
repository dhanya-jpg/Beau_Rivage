import { useStore } from '../context/StoreContext';

export function Footer() {
  const { navigate } = useStore();

  const linkBtn = (label: string, path: string) => (
    <li key={path}>
      <button
        type="button"
        onClick={() => navigate(path)}
        className="text-sm text-[#5C5852] hover:text-[#141413] transition-colors text-left"
      >
        {label}
      </button>
    </li>
  );

  return (
    <footer className="bg-[#F2EFE9] border-t border-[#E6E2DA] text-[#141413] mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Maison Intro */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="font-display text-2xl font-semibold tracking-[0.12em] uppercase">
              Beau Rivage
            </h2>
            <p className="text-sm text-[#5C5852] leading-relaxed">
              Contemporary luxury menswear, womenswear, footwear, and leather goods crafted from European textiles—priced transparently from ₹3,000 to ₹10,000.
            </p>
          </div>

          {/* Departments & Categories */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#141413] mb-4">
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
              {linkBtn('Poplin & Linen Shirts', '/category/shirts')}
            </ul>
          </div>

          {/* Fashion Edits */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#141413] mb-4">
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
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#141413] mb-4">
              The Maison
            </h3>
            <ul className="space-y-2">
              {linkBtn('Maison Beau Rivage', '/about')}
              {linkBtn('Textiles & Craftsmanship', '/craftsmanship')}
              {linkBtn('Editorial Lookbook', '/lookbook')}
              {linkBtn('Style Discovery Search', '/search')}
              {linkBtn('Atelier Concierge', '/contact')}
            </ul>
          </div>

          {/* Client Care & Account */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#141413] mb-4">
              Client Care & Account
            </h3>
            <ul className="space-y-2">
              {linkBtn('Sign In / Create Account', '/auth')}
              {linkBtn('Profile & Addresses', '/account')}
              {linkBtn('Order History & Tracking', '/orders')}
              {linkBtn('Saved Wishlist', '/wishlist')}
              {linkBtn('Shopping Bag', '/bag')}
              {linkBtn('Precision Size Guide', '/size-guide')}
              {linkBtn('Shipping & Returns', '/shipping-returns')}
              {linkBtn('Frequently Asked Questions', '/faq')}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#E6E2DA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5852]">
          <p>© {new Date().getFullYear()} Beau Rivage Maison. All rights reserved.</p>
          <p>Mumbai · New Delhi · Bengaluru · Paris Atelier</p>
        </div>
      </div>
    </footer>
  );
}
