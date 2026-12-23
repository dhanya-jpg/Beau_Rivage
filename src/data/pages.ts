import type { PageMeta } from '../types/fashion';

export const EDITORIAL_IMAGES = {
  hero: '/src/assets/images/hero_riviera_campaign_1797602028193.jpg',
  menswear: '/src/assets/images/editorial_menswear_tailoring_1797602027406.jpg',
  knitwear: '/src/assets/images/editorial_knitwear_cashmere_1797602029130.jpg',
  footwear: '/src/assets/images/editorial_footwear_leather_1797602028960.jpg',
  atelier: '/src/assets/images/editorial_atelier_craft_1797602029078.jpg',
} as const;

/**
 * Complete directory of 36+ navigable Beau Rivage pages/routes.
 * Every route resolves to a distinct, populated screen with zero dead links.
 */
export const PAGE_DIRECTORY: PageMeta[] = [
  // Departments (4)
  {
    path: '/women',
    title: 'Womenswear Collection',
    eyebrow: 'Maison Womenswear',
    description: 'Bias-cut mulberry silk, unstructured Belgian linen tailoring, and fine-gauge cashmere.',
    group: 'department',
    heroImage: EDITORIAL_IMAGES.hero,
  },
  {
    path: '/men',
    title: 'Menswear Collection',
    eyebrow: 'Maison Menswear',
    description: 'Neapolitan unstructured blazers, double-faced merino coats, and Okayama selvedge denim.',
    group: 'department',
    heroImage: EDITORIAL_IMAGES.menswear,
  },
  {
    path: '/footwear',
    title: 'Footwear Atelier',
    eyebrow: 'Hand-Lasted Footwear',
    description: 'Blake-stitched Tuscan calfskin loafers and minimalist Marche suede court sneakers.',
    group: 'department',
    heroImage: EDITORIAL_IMAGES.footwear,
  },
  {
    path: '/accessories',
    title: 'Leather Goods & Silk',
    eyebrow: 'Saddlery & Accoutrements',
    description: 'Architectural full-grain calfskin totes and hand-rolled Lyon silk foulards.',
    group: 'department',
    heroImage: EDITORIAL_IMAGES.footwear,
  },

  // Categories (10)
  {
    path: '/category/tailoring',
    title: 'Structured Tailoring',
    eyebrow: 'Category · Tailoring',
    description: 'Soft-shouldered blazers and double-pleated wool trousers crafted for effortless poise.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.menswear,
  },
  {
    path: '/category/knitwear',
    title: 'Fine Knitwear & Cashmere',
    eyebrow: 'Category · Knitwear',
    description: '12-gauge Mongolian cashmere crewnecks and Italian extra-fine merino polo knits.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.knitwear,
  },
  {
    path: '/category/denim',
    title: 'Japanese Selvedge & Denim',
    eyebrow: 'Category · Denim',
    description: 'Shuttle-loom Okayama selvedge and GOTS-certified organic wide-leg column denim.',
    group: 'category',
  },
  {
    path: '/category/outerwear',
    title: 'Coats & Outerwear',
    eyebrow: 'Category · Outerwear',
    description: 'Double-faced virgin wool trench coats and heavyweight French linen chore jackets.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.hero,
  },
  {
    path: '/category/dresses',
    title: 'Silk Dresses & Skirts',
    eyebrow: 'Category · Dresses & Skirts',
    description: 'Bias-cut 22-momme mulberry silk dresses and satin-back crepe midi skirts.',
    group: 'category',
  },
  {
    path: '/category/shirts',
    title: 'Poplin & Linen Shirting',
    eyebrow: 'Category · Shirting',
    description: 'Enzyme-washed Normandy flax shirts and crisp 120/2 Egyptian cotton poplin.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.knitwear,
  },
  {
    path: '/category/streetwear',
    title: 'Contemporary Streetwear',
    eyebrow: 'Category · Contemporary',
    description: '310gsm Supima interlock jersey, brushed wool overshirts, and asymmetric poplin.',
    group: 'category',
  },
  {
    path: '/category/active',
    title: 'Resort & Lounge',
    eyebrow: 'Category · Resort & Lounge',
    description: 'Sun-washed Belgian linen palazzo trousers and cashmere-blend loungewear.',
    group: 'category',
  },
  {
    path: '/category/footwear',
    title: 'Artisanal Footwear',
    eyebrow: 'Category · Footwear',
    description: 'Hand-lasted Italian loafers and low-profile suede court sneakers.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.footwear,
  },
  {
    path: '/category/bags',
    title: 'Bags & Silk Accessories',
    eyebrow: 'Category · Leather & Silk',
    description: 'Structured Ubrique leather totes and Lyon screen-printed silk scarves.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.footwear,
  },
  {
    path: '/category/watches',
    title: 'Maison Horology & Timepieces',
    eyebrow: 'Category · Horology',
    description: 'Automatic dress chronometers, moonphase calibres, and calfskin strap watches.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.menswear,
  },
  {
    path: '/category/eyewear',
    title: 'Riviera Acetate Eyewear',
    eyebrow: 'Category · Eyewear',
    description: 'Hand-beveled Japanese acetate frames with polarized mineral lenses.',
    group: 'category',
    heroImage: EDITORIAL_IMAGES.hero,
  },

  // Fashion Style Edits ("what kind of fashion the user is searching for", 8)
  {
    path: '/edit/quiet-luxury',
    title: 'Quiet Luxury Edit',
    eyebrow: 'Fashion Aesthetic · Quiet Luxury',
    description: 'Unbranded restraint, tonal neutrals, and noble European fibres without overt logos.',
    group: 'edit',
    heroImage: EDITORIAL_IMAGES.hero,
  },
  {
    path: '/edit/riviera-linen',
    title: 'Riviera Linen Edit',
    eyebrow: 'Fashion Aesthetic · Coastal Tailoring',
    description: 'Airy Belgian flax, open-collar merino knits, and unlined suede for sunlit escapes.',
    group: 'edit',
    heroImage: EDITORIAL_IMAGES.hero,
  },
  {
    path: '/edit/monochrome-atelier',
    title: 'Monochrome Atelier',
    eyebrow: 'Fashion Aesthetic · Architectural Noir & Chalk',
    description: 'Precision silhouettes rendered strictly in obsidian, anthracite, and warm chalk.',
    group: 'edit',
    heroImage: EDITORIAL_IMAGES.menswear,
  },
  {
    path: '/edit/avant-garde',
    title: 'Avant-Garde Draping',
    eyebrow: 'Fashion Aesthetic · Sculptural Form',
    description: 'Asymmetric closures, oversized raglan coats, and heavyweight Melton proportions.',
    group: 'edit',
  },
  {
    path: '/edit/smart-casual',
    title: 'Smart Casual Wardrobe',
    eyebrow: 'Fashion Aesthetic · Modern Workwear',
    description: 'Crease-resistant hopsack blazers, crisp poplin, and elevated court sneakers.',
    group: 'edit',
    heroImage: EDITORIAL_IMAGES.knitwear,
  },
  {
    path: '/edit/resort-evening',
    title: 'Resort & Eveningwear',
    eyebrow: 'Fashion Aesthetic · Dusk & Soirée',
    description: 'Lustrous bias-cut silk dresses, fluid skirts, and unlined Tuscan suede loafers.',
    group: 'edit',
  },
  {
    path: '/edit/indie-heritage',
    title: 'Indie Heritage & Craft',
    eyebrow: 'Fashion Aesthetic · Loom & Atelier',
    description: 'Okayama shuttle-loom denim, French workwear jackets, and Blake-stitched footwear.',
    group: 'edit',
    heroImage: EDITORIAL_IMAGES.atelier,
  },
  {
    path: '/edit/new-arrivals',
    title: 'Autumn / Riviera New Arrivals',
    eyebrow: 'Seasonal Release · 2026',
    description: 'Our newest garments freshly arrived from partner mills in Biella, Como, and Flanders.',
    group: 'edit',
    heroImage: EDITORIAL_IMAGES.hero,
  },

  // Maison & Editorial (3)
  {
    path: '/about',
    title: 'Maison Beau Rivage',
    eyebrow: 'The House',
    description: 'Founded on the principle that lasting elegance requires honest cloth, quiet tailoring, and fair transparent pricing.',
    group: 'maison',
    heroImage: EDITORIAL_IMAGES.atelier,
  },
  {
    path: '/craftsmanship',
    title: 'Textiles & Craftsmanship',
    eyebrow: 'Mills & Provenance',
    description: 'Traceable European flax, Grade-A cashmere, and small-batch Italian leatherwork.',
    group: 'maison',
    heroImage: EDITORIAL_IMAGES.atelier,
  },
  {
    path: '/lookbook',
    title: '2026 Editorial Lookbook',
    eyebrow: 'Campaign Archive',
    description: 'Full-bleed seasonal studies photographed along the Mediterranean limestone colonnades.',
    group: 'maison',
    heroImage: EDITORIAL_IMAGES.hero,
  },

  // Client Care (4)
  {
    path: '/size-guide',
    title: 'Precision Fit & Size Guide',
    eyebrow: 'Client Care · Sizing',
    description: 'Detailed garment measurements across tailoring, knitwear, denim, and European footwear.',
    group: 'care',
  },
  {
    path: '/shipping-returns',
    title: 'Shipping & Concierge Returns',
    eyebrow: 'Client Care · Delivery',
    description: 'Complimentary insured courier delivery above ₹5,000 and 14-day effortless exchanges.',
    group: 'care',
  },
  {
    path: '/faq',
    title: 'Frequently Asked Questions',
    eyebrow: 'Client Care · Support',
    description: 'Answers on textile care, Cash on Delivery verification, UPI payments, and bespoke alterations.',
    group: 'care',
  },
  {
    path: '/contact',
    title: 'Client Support & Inquiry Form',
    eyebrow: 'Client Care · Contact',
    description: 'Send a demo styling inquiry and review operator contact placeholders.',
    group: 'care',
  },

  // Legal & Compliance (5)
  { path: '/privacy', title: 'Privacy Policy & Data Collection', eyebrow: 'Legal · Privacy', description: 'What user data is collected, retention, third-party processors, and user rights.', group: 'care' },
  { path: '/terms', title: 'Terms and Conditions', eyebrow: 'Legal · Terms', description: 'Storefront terms, demo checkout notice, pricing, reviews, and image IP notices.', group: 'care' },
  { path: '/cookies', title: 'Cookie & Local Storage Policy', eyebrow: 'Legal · Cookies', description: 'Exact browser storage keys, session memory tokens, and preference controls.', group: 'care' },
  { path: '/refund-policy', title: 'Refund & Cancellation Policy', eyebrow: 'Legal · Returns', description: '14-day return window, damaged items, cancellations, and refund timelines.', group: 'care' },
  { path: '/legal', title: 'Business Details, Third-Party & Local Laws', eyebrow: 'Legal · Disclosures', description: 'Business placeholders, third-party services, copyrighted image notice, and applicable laws.', group: 'care' },

  // Shopping & Account (7 -> Total 41+ static routes + dynamic /product/:slug & /order/:id)
  { path: '/shop', title: 'Complete Collection', eyebrow: 'Catalogue', description: 'Explore every garment, footwear piece, and leather accessory.', group: 'department' },
  { path: '/search', title: 'Search & Style Discovery', eyebrow: 'Discovery', description: 'Find silhouettes by fabric, aesthetic, niche, or budget.', group: 'department' },
  { path: '/wishlist', title: 'Saved Wishlist', eyebrow: 'Curated Picks', description: 'Pieces you have reserved for consideration.', group: 'account' },
  { path: '/bag', title: 'Shopping Bag', eyebrow: 'Your Selection', description: 'Review garments, sizes, and quantities before checkout.', group: 'account' },
  { path: '/checkout', title: 'Demo Payment Gateway', eyebrow: 'Checkout', description: 'Simulated UPI, Card, NetBanking, Wallet, EMI, or COD checkout validation.', group: 'account' },
  { path: '/orders', title: 'Order History & Tracking', eyebrow: 'Your Orders', description: 'Order records, estimated delivery windows, and email receipts.', group: 'account' },
  { path: '/auth', title: 'Sign In or Create Account', eyebrow: 'Maison Membership', description: 'Synchronized access across bag, wishlist, and order receipts.', group: 'account' },
  { path: '/account', title: 'Client Profile & Addresses', eyebrow: 'Account Settings', description: 'Manage saved delivery addresses and preferred fashion aesthetics.', group: 'account' },
  { path: '/workspace', title: 'Gmail, Drive & Google Docs Atelier', eyebrow: 'Google Workspace', description: 'Send order receipts via Gmail, archive invoices in Google Drive, and create or read documents in Google Docs.', group: 'account' },
];

export const ALL_STATIC_PATHS = ['/', ...PAGE_DIRECTORY.map((p) => p.path)];
