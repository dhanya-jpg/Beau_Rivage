import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_IMAGES } from '../data/pages';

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
  const { navigate } = useStore();
  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 border border-[#E6E2DA] bg-white items-stretch">
        <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Maison Beau Rivage</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium leading-tight">
            Quiet tailoring without traditional luxury inflation.
          </h1>
          <p className="text-sm text-[#5C5852] leading-relaxed">
            Beau Rivage unites European textile provenance with Indian artisanal finishing. Every garment—from 22-momme mulberry silk dresses to hand-lasted Tuscan loafers—is engineered to remain strictly between ₹3,000 and ₹10,000.
          </p>
          <div>
            <button
              type="button"
              onClick={() => navigate('/craftsmanship')}
              className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#6B1D2F] transition-colors"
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
            body: 'Direct-to-atelier distribution eliminates six-fold retail markups, keeping every piece accessible from ₹3k to ₹10k.',
          },
        ].map((pillar) => (
          <div key={pillar.title} className="bg-white border border-[#E6E2DA] p-8 space-y-3">
            <h2 className="font-display text-2xl font-medium">{pillar.title}</h2>
            <p className="text-sm text-[#5C5852] leading-relaxed">{pillar.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

export function CraftsmanshipPage() {
  const { navigate } = useStore();
  const mills = [
    { name: 'Biella, Italy', material: 'High-Twist Merino & Hopsack', detail: 'Crease-resistant suiting and double-faced coats.' },
    { name: 'Flanders & Normandy', material: 'Long-Staple Belgian Flax', detail: 'Enzyme-washed breathable coastal linen.' },
    { name: 'Como & Lyon', material: '22-Momme Mulberry Silk', detail: 'Bias-cut dresses and hand-rolled carré foulards.' },
    { name: 'Okayama, Japan', material: '13.5oz Shuttle-Loom Denim', detail: 'Vintage loom selvedge twill with oxidized rivets.' },
  ];

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Mills & Provenance</p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium">Textiles & Craftsmanship</h1>
        <p className="text-sm text-[#5C5852] leading-relaxed">
          Every Beau Rivage garment carries traceable mill origins and single-needle finishing standards.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mills.map((mill) => (
          <div key={mill.name} className="bg-white border border-[#E6E2DA] p-8 space-y-2">
            <p className="text-xs tracking-[0.16em] uppercase text-[#6B1D2F]">{mill.name}</p>
            <h2 className="font-display text-2xl font-medium">{mill.material}</h2>
            <p className="text-sm text-[#5C5852]">{mill.detail}</p>
          </div>
        ))}
      </div>

      <div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase"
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
    { title: 'Plate I — Riviera Colonnade', route: '/edit/riviera-linen', img: EDITORIAL_IMAGES.hero },
    { title: 'Plate II — Biella Overcoat Study', route: '/edit/monochrome-atelier', img: EDITORIAL_IMAGES.menswear },
    { title: 'Plate III — Cashmere & Flax Table', route: '/edit/quiet-luxury', img: EDITORIAL_IMAGES.knitwear },
    { title: 'Plate IV — Tuscan Last & Saddlery', route: '/footwear', img: EDITORIAL_IMAGES.footwear },
  ];

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Campaign Archive</p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium">2026 Editorial Lookbook</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 br-perspective-stage">
        {plates.map((plate) => (
          <button
            key={plate.title}
            type="button"
            data-cursor="view"
            onClick={() => navigate(plate.route)}
            className="group text-left bg-white border border-[#E6E2DA] overflow-hidden br-tilt-card"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2EFE9]">
              <img
                src={plate.img}
                alt={plate.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 flex items-center justify-between">
              <span className="font-display text-2xl font-medium">{plate.title}</span>
              <ArrowRight className="w-4 h-4 text-[#6B1D2F]" />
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
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Client Care</p>
        <h1 className="font-display text-4xl font-medium">Precision Fit & Size Guide</h1>
        <p className="text-sm text-[#5C5852]">Measurements are garment-body equivalents in centimetres.</p>
      </div>

      <div className="bg-white border border-[#E6E2DA] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F2EFE9] text-xs uppercase tracking-[0.12em]">
            <tr>
              <th className="p-4">Size</th>
              <th className="p-4">Chest (cm)</th>
              <th className="p-4">Waist (cm)</th>
              <th className="p-4">Hip (cm)</th>
              <th className="p-4">Shoulder (cm)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2DA] font-mono-tabular">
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
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-6">
      <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Client Care</p>
      <h1 className="font-display text-4xl font-medium">Shipping & Concierge Returns</h1>
      <div className="bg-white border border-[#E6E2DA] p-8 space-y-4 text-sm text-[#5C5852] leading-relaxed">
        <p><strong className="text-[#141413]">Complimentary Delivery:</strong> All orders above ₹5,000 qualify for complimentary insured express courier across India (2–4 business days).</p>
        <p><strong className="text-[#141413]">Cash on Delivery:</strong> Available across 18,000+ PIN codes with phone verification at checkout.</p>
        <p><strong className="text-[#141413]">14-Day Returns & Exchanges:</strong> Request a complimentary pickup from your Orders page within 14 days of delivery with original garment tags intact.</p>
      </div>
    </main>
  );
}

export function FaqPage() {
  const faqs = [
    {
      q: 'Why are all Beau Rivage garments priced between ₹3,000 and ₹10,000?',
      a: 'We partner directly with European and Japanese weavers and bypass wholesale intermediaries, keeping authentic cashmere, silk, and Belgian linen attainable.',
    },
    {
      q: 'Do colour swatches show the actual garment shade?',
      a: 'Yes. Selecting any colour swatch on a product card or detail page updates the garment preview and adds that exact colorway to your bag.',
    },
    {
      q: 'Is my Google sign-in session kept permanent?',
      a: 'Yes. Firebase browser local persistence keeps your authenticated session, saved bag, wishlist, and order history active across visits until you sign out.',
    },
    {
      q: 'Which payment methods are supported at checkout?',
      a: 'We support instant UPI (GPay, PhonePe, BHIM), Visa/Mastercard/RuPay cards, NetBanking across major banks, and Cash on Delivery.',
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Client Care</p>
        <h1 className="font-display text-4xl font-medium">Frequently Asked Questions</h1>
      </div>
      <div className="space-y-4">
        {faqs.map((item) => (
          <div key={item.q} className="bg-white border border-[#E6E2DA] p-6 space-y-2">
            <h2 className="font-medium text-base text-[#141413]">{item.q}</h2>
            <p className="text-sm text-[#5C5852] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return;
    setSent(true);
    setMsg('');
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Atelier Concierge</p>
        <h1 className="font-display text-4xl font-medium">Private Appointments & Care</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-[#E6E2DA] p-6 space-y-4 text-sm">
          <h2 className="font-display text-2xl font-medium">Flagship Salons</h2>
          <p className="text-[#5C5852]">Mumbai — Kala Ghoda Heritage Precinct</p>
          <p className="text-[#5C5852]">New Delhi — Mehrauli Design Mile</p>
          <p className="text-[#5C5852]">Bengaluru — Lavelle Road Atelier</p>
          <p className="text-xs text-[#5C5852] pt-2">concierge@beaurivage.atelier</p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" className="bg-white border border-[#E6E2DA] p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium">Send a Styling Inquiry</h2>
          {sent ? (
            <div className="p-4 bg-[#F2EFE9] text-sm flex items-center gap-2 text-[#141413]">
              <Check className="w-4 h-4 text-[#6B1D2F]" />
              <span>Our atelier stylist will respond shortly.</span>
            </div>
          ) : (
            <>
              <textarea
                rows={4}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Ask about sizing, fabric care, or private tailoring..."
                className="w-full p-3 text-sm border border-[#E6E2DA]"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase"
              >
                Send Message
              </button>
            </>
          )}
        </form>
      </div>
    </main>
  );
}
