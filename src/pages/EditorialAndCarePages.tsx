import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_IMAGES } from '../data/pages';
import { formatCurrencyRange } from '../utils/currency';

export const STYLE_EDIT_OPTIONS = [
  { slug: 'quiet-luxury', label: 'Quiet Luxury' },
  { slug: 'riviera-linen', label: 'Riviera Linen' },
  { slug: 'monochrome-atelier', label: 'Monochrome Atelier' },
  { slug: 'avant-garde', label: 'Avant-Garde Draping' },
  { slug: 'smart-casual', label: 'Smart Casual' },
  { slug: 'resort-evening', label: 'Resort & Evening' },
  { slug: 'indie-heritage', label: 'Indie Heritage' },
];

export function AboutPage() {
  const { navigate, currency, formatPrice } = useStore();
  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--header-border)] bg-[var(--bg-espresso)] text-[#FBF8F3] items-stretch">
        <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C69D58]">Maison Beau Rivage</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium leading-tight">
            Quiet tailoring without traditional luxury inflation.
          </h1>
          <p className="text-sm text-[#D8CEC0] leading-relaxed">
            Beau Rivage unites European textile provenance with Indian artisanal finishing. Every garment—from 22-momme mulberry silk dresses to hand-lasted Tuscan loafers—is engineered to remain strictly between {formatPrice(3000)} and {formatPrice(10000)}.
          </p>
          <div>
            <button
              type="button"
              onClick={() => navigate('/craftsmanship')}
              className="px-6 py-3 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[var(--accent-cognac-hover)] transition-colors"
            >
              Read Textile Provenance
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 min-h-[340px]">
          <img
            src={EDITORIAL_IMAGES.atelier}
            alt="Beau Rivage atelier worktable"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: '01. Honest Materiality',
            body: 'We source long-staple Belgian flax, Biella merino wool, and Grade-A cashmere without synthetic fillers.',
          },
          {
            title: '02. Architectural Fit',
            body: 'Half-canvas tailoring and 45-degree bias silk cuts designed for comfort in warm and temperate climates alike.',
          },
          {
            title: '03. Transparent Pricing',
            body: `Direct-to-atelier distribution eliminates six-fold retail markups, keeping every piece accessible from ${formatCurrencyRange(3000, 10000, currency)}.`,
          },
        ].map((pillar) => (
          <div
            key={pillar.title}
            className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-8 space-y-3"
          >
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              {pillar.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{pillar.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

export function CraftsmanshipPage() {
  const { navigate } = useStore();
  const mills = [
    {
      name: 'Biella, Italy',
      material: 'High-Twist Merino & Hopsack',
      detail: 'Crease-resistant suiting and double-faced coats.',
    },
    {
      name: 'Flanders & Normandy',
      material: 'Long-Staple Belgian Flax',
      detail: 'Enzyme-washed breathable coastal linen.',
    },
    {
      name: 'Como & Lyon',
      material: '22-Momme Mulberry Silk',
      detail: 'Bias-cut dresses and hand-rolled carré foulards.',
    },
    {
      name: 'Okayama, Japan',
      material: '13.5oz Shuttle-Loom Denim',
      detail: 'Vintage loom selvedge twill with oxidized rivets.',
    },
  ];

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] border border-[var(--header-border)] p-8 sm:p-10 space-y-3">
        <p className="text-xs tracking-[0.2em] uppercase text-[#C69D58]">Mills &amp; Provenance</p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium">Textiles &amp; Craftsmanship</h1>
        <p className="text-sm text-[#D8CEC0] leading-relaxed max-w-2xl">
          Every Beau Rivage garment carries traceable mill origins and single-needle finishing standards.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mills.map((mill) => (
          <div
            key={mill.name}
            className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-8 space-y-2"
          >
            <p className="text-xs tracking-[0.16em] uppercase text-[var(--accent-cognac)]">
              {mill.name}
            </p>
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
              {mill.material}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{mill.detail}</p>
          </div>
        ))}
      </div>

      <div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors"
        >
          Shop By Fabric
        </button>
      </div>
    </main>
  );
}

export function LookbookPage() {
  const { navigate } = useStore();
  const plates = [
    {
      title: 'Plate I — Riviera Colonnade',
      route: '/edit/riviera-linen',
      img: EDITORIAL_IMAGES.hero,
    },
    {
      title: 'Plate II — Biella Overcoat Study',
      route: '/edit/monochrome-atelier',
      img: EDITORIAL_IMAGES.menswear,
    },
    {
      title: 'Plate III — Cashmere & Flax Table',
      route: '/edit/quiet-luxury',
      img: EDITORIAL_IMAGES.knitwear,
    },
    {
      title: 'Plate IV — Tuscan Last & Saddlery',
      route: '/footwear',
      img: EDITORIAL_IMAGES.footwear,
    },
  ];

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] border border-[var(--header-border)] p-8 sm:p-10 space-y-2">
        <p className="text-xs tracking-[0.2em] uppercase text-[#C69D58]">Campaign Archive</p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium">2026 Editorial Lookbook</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {plates.map((plate) => (
          <button
            key={plate.title}
            type="button"
            data-cursor="view"
            onClick={() => navigate(plate.route)}
            className="group text-left bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-cognac)]/60 overflow-hidden transition-colors"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface)]">
              <img
                src={plate.img}
                alt={plate.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 flex items-center justify-between text-[var(--text-primary)]">
              <span className="font-display text-2xl font-medium">{plate.title}</span>
              <ArrowRight className="w-4 h-4 text-[var(--accent-cognac)]" />
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}

export function SizeGuidePage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Client Care</p>
        <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
          Precision Fit &amp; Size Guide
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Measurements are garment-body equivalents in centimetres.
        </p>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-x-auto">
        <table className="w-full text-sm text-left text-[var(--text-primary)]">
          <thead className="bg-[var(--bg-surface)] text-xs uppercase tracking-[0.12em]">
            <tr>
              <th className="p-4">Size</th>
              <th className="p-4">Chest (cm)</th>
              <th className="p-4">Waist (cm)</th>
              <th className="p-4">Hip (cm)</th>
              <th className="p-4">Shoulder (cm)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)] font-mono-tabular">
            {[
              ['XS', '84–88', '66–70', '90–94', '42'],
              ['S', '89–94', '71–76', '95–99', '44'],
              ['M', '95–100', '77–82', '100–105', '46'],
              ['L', '101–106', '83–88', '106–111', '48'],
              ['XL', '107–112', '89–95', '112–117', '50'],
            ].map((row) => (
              <tr key={row[0]}>
                <td className="p-4 font-semibold">{row[0]}</td>
                <td className="p-4">{row[1]}</td>
                <td className="p-4">{row[2]}</td>
                <td className="p-4">{row[3]}</td>
                <td className="p-4">{row[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function ShippingReturnsPage() {
  const { formatPrice } = useStore();
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-6">
      <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Client Care</p>
      <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
        Shipping &amp; Concierge Returns
      </h1>
      <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-8 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed">
        <p>
          <strong className="text-[var(--text-primary)]">Complimentary Delivery:</strong> All orders above {formatPrice(5000)} qualify for complimentary insured express courier across India (2–4 business days).
        </p>
        <p>
          <strong className="text-[var(--text-primary)]">Cash on Delivery:</strong> Available across 18,000+ PIN codes with phone verification at checkout.
        </p>
        <p>
          <strong className="text-[var(--text-primary)]">14-Day Returns &amp; Exchanges:</strong> Request a complimentary pickup from your Orders page within 14 days of delivery with original garment tags intact.
        </p>
      </div>
    </main>
  );
}

export function FaqPage() {
  const { formatPrice } = useStore();
  const faqs = [
    {
      q: `Why are all Beau Rivage garments priced between ${formatPrice(3000)} and ${formatPrice(10000)}?`,
      a: 'We partner directly with European and Japanese weavers and bypass wholesale intermediaries, keeping authentic cashmere, silk, and Belgian linen attainable.',
    },
    {
      q: 'How are textiles and mill origins verified?',
      a: 'Every garment specification lists its exact weave weight and partner mill origin across Biella, Como, Normandy, Flanders, and Okayama.',
    },
    {
      q: 'Is my Google sign-in session kept permanent?',
      a: 'Yes. Firebase browser local persistence keeps your authenticated session, saved bag, wishlist, and order history active across visits until you sign out.',
    },
    {
      q: 'Which payment methods are supported at checkout?',
      a: 'Checkout demonstrates UPI, Visa/Mastercard/RuPay cards, wallets, NetBanking, EMI options, and Cash on Delivery in simulated mode (no real cards are charged).',
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Client Care</p>
        <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
          Frequently Asked Questions
        </h1>
      </div>
      <div className="space-y-4">
        {faqs.map((item) => (
          <div
            key={item.q}
            className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-2"
          >
            <h2 className="font-medium text-base text-[var(--text-primary)]">{item.q}</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

export function ContactPage() {
  const { navigate } = useStore();
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!msg.trim()) {
      setErrorMsg('Please enter your message before submitting.');
      return;
    }
    if (!consentChecked) {
      setErrorMsg('Please agree to the Privacy Policy and Terms before sending your inquiry.');
      return;
    }
    setSent(true);
    setName('');
    setEmail('');
    setMsg('');
    setConsentChecked(false);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--accent-cognac)]">Client Support</p>
        <h1 className="font-display text-4xl font-medium text-[var(--text-primary)]">
          Contact &amp; Inquiries
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-4 text-sm">
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Business Contact (Placeholder)
          </h2>
          <p className="text-xs uppercase tracking-[0.1em] text-[var(--accent-cognac)] font-semibold">
            Replace with verified business details before launch
          </p>
          <p className="text-[var(--text-secondary)]">
            Entity: [Insert Registered Legal Entity Name]
          </p>
          <p className="text-[var(--text-secondary)]">
            Address: [Insert Registered Street Address, City, Country]
          </p>
          <p className="text-[var(--text-secondary)]">
            Email: [Insert Official Support &amp; Grievance Email]
          </p>
          <p className="text-xs text-[var(--text-secondary)] pt-2">
            View full disclosures on{' '}
            <button
              type="button"
              onClick={() => navigate('/legal')}
              className="underline text-[var(--accent-cognac)] hover:text-[var(--text-primary)]"
            >
              Business Details &amp; Notices
            </button>
            .
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Send a Styling Inquiry
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Demo inquiry form — confirmation is displayed locally and not dispatched to a live ticketing inbox.
          </p>
          {sent ? (
            <div className="space-y-3">
              <div
                role="status"
                className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm flex items-center gap-2 text-[var(--text-primary)]"
              >
                <Check className="w-4 h-4 text-[var(--accent-cognac)] shrink-0" aria-hidden="true" />
                <span>Inquiry recorded locally (demo mode).</span>
              </div>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-xs underline text-[var(--accent-cognac)]"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-primary)]">
                  Your Name (Optional)
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-primary)]">
                  Email Address (Optional)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full px-3 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-primary)]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  placeholder="Ask about sizing, fabric care, or order inquiries..."
                  className="w-full p-3 text-sm border border-[var(--border-hairline)]"
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
                />
                <span>
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/privacy')}
                    className="underline text-[var(--accent-cognac)]"
                  >
                    Privacy Policy
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/terms')}
                    className="underline text-[var(--accent-cognac)]"
                  >
                    Terms &amp; Conditions
                  </button>{' '}
                  for handling this inquiry.
                </span>
              </label>
              {errorMsg && (
                <p role="alert" className="text-xs text-[var(--accent-cognac)]">
                  {errorMsg}
                </p>
              )}
              <button
                type="submit"
                className="px-6 py-3 bg-[var(--bg-inverted)] text-[var(--text-inverted)] hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors text-xs font-medium tracking-[0.14em] uppercase"
              >
                Submit Inquiry
              </button>
            </>
          )}
        </form>
      </div>
    </main>
  );
}
