import type { ReactNode } from 'react';
import { Cookie, FileText, Globe, Scale, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { openCookiePreferencesModal } from '../utils/cookieConsent';

const LAST_UPDATED = '23 December 2026';

const LEGAL_NAV = [
  { path: '/privacy', label: 'Privacy Policy' },
  { path: '/terms', label: 'Terms & Conditions' },
  { path: '/cookies', label: 'Cookie Policy' },
  { path: '/refund-policy', label: 'Refund Policy' },
  { path: '/legal', label: 'Business Details & Notices' },
];

function LegalShell({
  currentPath,
  eyebrow,
  title,
  summary,
  icon,
  children,
}: {
  currentPath: string;
  eyebrow: string;
  title: string;
  summary: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  const { navigate } = useStore();

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <header className="bg-[var(--bg-espresso)] text-[#FBF8F3] border border-[var(--header-border)] p-8 sm:p-10 space-y-4">
        <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#D4AD6A]">
          {icon}
          <span>{eyebrow}</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-balance">{title}</h1>
        <p className="text-sm text-[#E4DACB] max-w-3xl leading-relaxed">{summary}</p>
        <p className="text-xs text-[#CFC4B4] font-mono-tabular">Last updated: {LAST_UPDATED}</p>
      </header>

      <nav
        aria-label="Legal and policy pages"
        className="flex flex-wrap gap-2 pb-4 border-b border-[var(--border-hairline)]"
      >
        {LEGAL_NAV.map((item) => {
          const active = item.path === currentPath;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-current={active ? 'page' : undefined}
              className={`px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase border transition-colors ${
                active
                  ? 'bg-[var(--bg-inverted)] text-[var(--text-inverted)] border-[var(--bg-inverted)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-cognac)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="space-y-6">{children}</div>
    </main>
  );
}

function PolicySection({
  id,
  heading,
  children,
}: {
  id?: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed"
    >
      <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
        {heading}
      </h2>
      {children}
    </section>
  );
}

export function PrivacyPolicyPage() {
  const { navigate } = useStore();

  return (
    <LegalShell
      currentPath="/privacy"
      eyebrow="Privacy & Data Protection"
      title="Privacy Policy"
      summary="Clear disclosure of what personal data Beau Rivage collects, why it is processed, which third-party services handle it, and how you can access, export, or delete your information."
      icon={<ShieldCheck className="w-4 h-4" aria-hidden="true" />}
    >
      <PolicySection id="data-collected" heading="1. What User Data We Collect">
        <p>
          We collect only the information needed to operate authentication, shopping bags, orders, transactional notifications, and optional Google Workspace actions you explicitly trigger.
        </p>
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-xs text-left border border-[var(--border-hairline)]">
            <thead className="bg-[var(--bg-surface)] text-[var(--text-primary)] uppercase tracking-[0.08em]">
              <tr>
                <th className="p-3 border-b border-[var(--border-hairline)]">Category</th>
                <th className="p-3 border-b border-[var(--border-hairline)]">Specific Data</th>
                <th className="p-3 border-b border-[var(--border-hairline)]">Where Stored</th>
                <th className="p-3 border-b border-[var(--border-hairline)]">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Account Identity</td>
                <td className="p-3">UID, display name, email address, Google photo URL, or SMS-verified phone number, auth provider</td>
                <td className="p-3">Firebase Authentication &amp; Cloud Firestore</td>
                <td className="p-3">Sign-in, profile display, account recovery, and security alerts</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Delivery &amp; Orders</td>
                <td className="p-3">Recipient name, shipping address, landmark, city, state, postal code, contact phone/email, ordered items, INR totals, delivery estimates, payment method &amp; reference ID</td>
                <td className="p-3">Cloud Firestore (or guest browser storage)</td>
                <td className="p-3">Order records, receipt generation, and confirmation emails</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Payment Input</td>
                <td className="p-3">UPI ID, wallet handle, cardholder name, last-4 digits only after validation. <strong>Full card numbers &amp; CVVs are never stored.</strong></td>
                <td className="p-3">Transient request validation only (demo gateway)</td>
                <td className="p-3">Client/server format validation during simulated checkout</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Shopping State</td>
                <td className="p-3">Bag items, wishlist items, saved addresses, style preference, display currency, light/dark theme, cookie consent choice</td>
                <td className="p-3">Cloud Firestore &amp; browser localStorage</td>
                <td className="p-3">Keeping your selections and interface preferences between visits</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Product Reviews</td>
                <td className="p-3">Author display name, order number, star ratings, fit feedback, headline, comment</td>
                <td className="p-3">Cloud Firestore &amp; server memory cache</td>
                <td className="p-3">Displaying user-submitted reviews on product detail pages</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Google Workspace (Optional)</td>
                <td className="p-3">Google OAuth access token for Gmail, Drive, and Docs actions you explicitly confirm</td>
                <td className="p-3">Browser memory only (never written to localStorage or server DB)</td>
                <td className="p-3">Sending receipts via Gmail, saving invoices to Drive, or managing documents in Docs</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-[var(--text-primary)]">Sign-In Alerts</td>
                <td className="p-3">Verified email address or phone number, auth provider, timestamp, short cooldown record (15s per UID)</td>
                <td className="p-3">Server memory cooldown; sent via SMTP or Twilio SMS</td>
                <td className="p-3">Notifying you when a new sign-in occurs</td>
              </tr>
            </tbody>
          </table>
        </div>
      </PolicySection>

      <PolicySection heading="2. Legal Basis &amp; Consent">
        <p>
          We process account and order data to provide the storefront features you request (contractual/service necessity), send sign-in security alerts to protect your account (legitimate security interest), and rely on your explicit opt-in consent for account sign-up, SMS notifications, review publishing, optional preference/analytics storage, and optional Google Workspace connections.
        </p>
      </PolicySection>

      <PolicySection heading="3. How Third Parties Process Data">
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-[var(--text-primary)]">Google Firebase (Auth &amp; Firestore):</strong> Hosts user accounts, sessions, profiles, bags, wishlists, addresses, and orders in region <code className="font-mono-tabular">asia-southeast1</code>.</li>
          <li><strong className="text-[var(--text-primary)]">Configured SMTP Mail Provider:</strong> Delivers order confirmation emails and email sign-in alerts.</li>
          <li><strong className="text-[var(--text-primary)]">Twilio SMS API:</strong> Delivers SMS sign-in security alerts exclusively when you authenticate using your phone number.</li>
          <li><strong className="text-[var(--text-primary)]">Google Gmail, Drive &amp; Docs APIs:</strong> Used only if you connect your Google account and confirm an action.</li>
          <li><strong className="text-[var(--text-primary)]">Google Fonts &amp; External Image CDNs:</strong> Your browser requests typography and product photography directly from external hosts, which receive standard network metadata (IP address, user agent). See our{' '}
            <button type="button" onClick={() => navigate('/legal')} className="underline text-[var(--accent-cognac)]">
              Third-Party Services &amp; Embeds
            </button>{' '}
            disclosure.
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="4. Retention, Security &amp; Your Rights">
        <p>
          Account records remain stored until you request deletion. Guest browser storage remains on your device until you clear site data. Server-side Firebase ID tokens are verified on protected API routes, and Google Workspace OAuth tokens remain only in active tab memory.
        </p>
        <p>
          Depending on applicable law (including India&apos;s DPDP Act 2023, GDPR / UK GDPR, and CCPA/CPRA), you may request access to, correction of, export of, or deletion of your personal data, or withdraw consent for optional processing at any time by contacting our Grievance Officer listed on our{' '}
          <button type="button" onClick={() => navigate('/legal')} className="underline text-[var(--accent-cognac)]">
            Business Details &amp; Notices
          </button>{' '}
          page.
        </p>
      </PolicySection>

      <PolicySection heading="5. Children&apos;s Privacy">
        <p>
          Beau Rivage is intended for adults (18 years or older, or the age of majority in your jurisdiction). We do not knowingly collect personal information from minors.
        </p>
      </PolicySection>
    </LegalShell>
  );
}

export function TermsPage() {
  const { navigate } = useStore();

  return (
    <LegalShell
      currentPath="/terms"
      eyebrow="Terms of Use"
      title="Terms and Conditions"
      summary="Rules governing your use of the Beau Rivage storefront, demo checkout notice, pricing and currency display, user-submitted reviews, and intellectual property."
      icon={<FileText className="w-4 h-4" aria-hidden="true" />}
    >
      <PolicySection heading="1. Demo Storefront &amp; Simulated Payment Notice">
        <p className="p-4 border border-[var(--accent-cognac)]/50 bg-[var(--bg-surface)] text-[var(--text-primary)]">
          <strong>Important Notice:</strong> Checkout payment flows (Razorpay, Stripe, Cashfree, UPI, cards, wallets, NetBanking, and EMI options) are currently operated in <strong>simulated demonstration mode</strong>. Card and payment fields are validated for format only—no real bank account or card is charged, and no live shipping carrier dispatch occurs unless the site operator connects a licensed merchant payment gateway and updates these Terms.
        </p>
      </PolicySection>

      <PolicySection heading="2. Pricing, Taxes &amp; Currency Conversion">
        <p>
          Base catalog prices are denominated in Indian Rupees (INR), inclusive of the listed item price with shipping and estimated GST (5%) displayed at checkout. Multi-currency options (USD, CAD, AUD, EUR, GBP) use approximate reference exchange rates for browsing convenience only; all settlements are calculated in INR.
        </p>
      </PolicySection>

      <PolicySection heading="3. Accounts &amp; Security Alerts">
        <p>
          You are responsible for maintaining the confidentiality of your sign-in credentials. When you sign in by email or Google, the platform may send a security email alert; when you sign in by phone OTP, it may send an SMS security alert via Twilio.
        </p>
      </PolicySection>

      <PolicySection heading="4. User-Submitted Reviews">
        <p>
          Only post honest reviews based on genuine experience. Do not submit defamatory, unlawful, misleading, or copyrighted content belonging to others. We reserve the right to remove reviews that violate these rules. Illustrative catalog rating numbers shown prior to user submissions are preview indicators, not verified customer reviews.
        </p>
      </PolicySection>

      <PolicySection heading="5. Intellectual Property &amp; Copyrighted Images Notice">
        <p>
          Storefront code, layout, and original branding are protected by applicable intellectual property laws. Product and editorial photography referenced from external sources remains the copyright of its respective photographers, creators, or image providers and must be verified or licensed for commercial use by the store operator before public sale. Details are listed under{' '}
          <button type="button" onClick={() => navigate('/legal')} className="underline text-[var(--accent-cognac)]">
            Business Details &amp; Notices
          </button>
          .
        </p>
      </PolicySection>

      <PolicySection heading="6. Acceptable Use &amp; Limitation of Liability">
        <p>
          You agree not to misuse APIs, bypass authentication checks, scrape content abusively, or submit fraudulent order details. To the maximum extent permitted by applicable law, this storefront is provided on an &ldquo;as is&rdquo; basis without implied warranties of uninterrupted availability or commercial fulfillment during demonstration operation.
        </p>
      </PolicySection>

      <PolicySection heading="7. Governing Law">
        <p>
          These Terms are governed by the applicable laws of the jurisdiction specified in our{' '}
          <button type="button" onClick={() => navigate('/legal')} className="underline text-[var(--accent-cognac)]">
            Applicable Local Laws
          </button>{' '}
          notice (default framework: India, subject to mandatory consumer protections in your country of residence).
        </p>
      </PolicySection>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell
      currentPath="/cookies"
      eyebrow="Browser Storage & Tracking"
      title="Cookie &amp; Local Storage Policy"
      summary="Exact list of browser cookies, localStorage keys, and in-memory tokens used by Beau Rivage—plus a control to change your preferences at any time."
      icon={<Cookie className="w-4 h-4" aria-hidden="true" />}
    >
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[var(--text-secondary)]">
          Manage your saved consent decision for essential, preference, and optional analytics storage.
        </p>
        <button
          type="button"
          onClick={openCookiePreferencesModal}
          className="px-5 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-2 shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Open Cookie Preferences</span>
        </button>
      </div>

      <PolicySection heading="1. Exact Storage Keys Used">
        <div className="overflow-x-auto pt-1">
          <table className="w-full text-xs text-left border border-[var(--border-hairline)]">
            <thead className="bg-[var(--bg-surface)] text-[var(--text-primary)] uppercase tracking-[0.08em]">
              <tr>
                <th className="p-3 border-b border-[var(--border-hairline)]">Key / Mechanism</th>
                <th className="p-3 border-b border-[var(--border-hairline)]">Category</th>
                <th className="p-3 border-b border-[var(--border-hairline)]">Duration</th>
                <th className="p-3 border-b border-[var(--border-hairline)]">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">br_cookie_consent_v1</td>
                <td className="p-3">Strictly Necessary</td>
                <td className="p-3">Until cleared</td>
                <td className="p-3">Stores your cookie preference decision and timestamp</td>
              </tr>
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">Firebase Auth Local Storage</td>
                <td className="p-3">Strictly Necessary</td>
                <td className="p-3">Until sign-out</td>
                <td className="p-3">Keeps your authenticated session active across visits</td>
              </tr>
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">br_guest_bag_v1 / br_guest_wishlist_v1</td>
                <td className="p-3">Strictly Necessary</td>
                <td className="p-3">Until cleared / synced</td>
                <td className="p-3">Preserves shopping bag and wishlist items before sign-in</td>
              </tr>
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">br_guest_orders_v1 / br_reviews_v1 / br_order_emails_v1</td>
                <td className="p-3">Strictly Necessary</td>
                <td className="p-3">Until cleared</td>
                <td className="p-3">Local cache for order history, email preview, and submitted reviews</td>
              </tr>
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">br_theme</td>
                <td className="p-3">Preferences</td>
                <td className="p-3">Until cleared</td>
                <td className="p-3">Remembers light or dark display theme</td>
              </tr>
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">br_currency</td>
                <td className="p-3">Preferences</td>
                <td className="p-3">Until cleared</td>
                <td className="p-3">Remembers selected display currency (INR, USD, CAD, AUD, EUR, GBP)</td>
              </tr>
              <tr>
                <td className="p-3 font-mono-tabular text-[var(--text-primary)]">Google OAuth Access Token</td>
                <td className="p-3">Session Memory Only</td>
                <td className="p-3">Current tab / until sign-out</td>
                <td className="p-3">Held strictly in JavaScript memory for Gmail, Drive &amp; Docs API actions</td>
              </tr>
            </tbody>
          </table>
        </div>
      </PolicySection>

      <PolicySection heading="2. No Third-Party Advertising Trackers">
        <p>
          Beau Rivage does not embed third-party ad networks, social media tracking pixels, or cross-site behavioral fingerprinting scripts. Optional analytics is disabled by default unless you explicitly enable it in Cookie Preferences.
        </p>
      </PolicySection>
    </LegalShell>
  );
}

export function RefundPolicyPage() {
  const { navigate } = useStore();

  return (
    <LegalShell
      currentPath="/refund-policy"
      eyebrow="Returns, Exchanges & Refunds"
      title="Refund &amp; Cancellation Policy"
      summary="Standard return, exchange, cancellation, and refund terms template for Beau Rivage. Please review the demo-storefront note prior to live commercial launch."
      icon={<Scale className="w-4 h-4" aria-hidden="true" />}
    >
      <PolicySection heading="1. Live Merchant Disclaimer">
        <p className="p-4 border border-[var(--accent-cognac)]/50 bg-[var(--bg-surface)] text-[var(--text-primary)]">
          Because this storefront currently runs a <strong>simulated checkout gateway</strong>, no real monetary charges are processed and no monetary refunds are issued. Once a live payment processor is enabled, the timelines below serve as the storefront policy template (update to match your courier and merchant-account terms before accepting real orders).
        </p>
      </PolicySection>

      <PolicySection heading="2. 14-Day Return &amp; Exchange Window">
        <p>
          Eligible items may be returned or exchanged within <strong>14 calendar days of delivery</strong>, provided they are unworn, unwashed, undamaged, and include original tags and packaging.
        </p>
      </PolicySection>

      <PolicySection heading="3. Non-Returnable Items &amp; Damaged Deliveries">
        <p>
          Custom-altered items, worn garments, or items missing original hygiene seals/tags are not eligible for change-of-mind returns. Defective, wrong, or transit-damaged items qualify for replacement or a full refund regardless of category when reported within 48 hours of delivery with photos.
        </p>
      </PolicySection>

      <PolicySection heading="4. Cancellations &amp; Refund Timelines">
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-[var(--text-primary)]">Order Cancellation:</strong> Orders may be cancelled prior to courier dispatch at no charge.</li>
          <li><strong className="text-[var(--text-primary)]">Prepaid Refunds:</strong> After returned items pass inspection, refunds are initiated to the original payment method within <strong>5–7 business days</strong> (bank posting times vary).</li>
          <li><strong className="text-[var(--text-primary)]">Cash on Delivery (COD):</strong> Refunds for returned COD orders are processed via bank transfer / UPI once verified account details are provided.</li>
          <li><strong className="text-[var(--text-primary)]">Contact Support:</strong> Visit{' '}
            <button type="button" onClick={() => navigate('/contact')} className="underline text-[var(--accent-cognac)]">
              Contact &amp; Support
            </button>{' '}
            or check{' '}
            <button type="button" onClick={() => navigate('/legal')} className="underline text-[var(--accent-cognac)]">
              Business Details &amp; Grievance Officer
            </button>{' '}
            for escalation details.
          </li>
        </ul>
      </PolicySection>
    </LegalShell>
  );
}

export function LegalDisclosurePage() {
  return (
    <LegalShell
      currentPath="/legal"
      eyebrow="Transparency & Compliance"
      title="Business Details, Third-Party Notices &amp; Local Laws"
      summary="Operator identity placeholders, third-party embeds and APIs, image copyright/attribution responsibilities, review integrity rules, and applicable legal frameworks."
      icon={<Globe className="w-4 h-4" aria-hidden="true" />}
    >
      <PolicySection id="business-details" heading="1. Business Details &amp; Grievance Officer (Owner Setup Required)">
        <p className="text-xs uppercase tracking-[0.12em] text-[var(--accent-cognac)] font-semibold">
          Replace bracketed placeholders with your verified legal records before accepting real payments or going public.
        </p>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <dt className="font-semibold text-[var(--text-primary)] uppercase tracking-[0.08em]">Trading Brand</dt>
            <dd className="mt-1">Beau Rivage (Demonstration Storefront)</dd>
          </div>
          <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <dt className="font-semibold text-[var(--text-primary)] uppercase tracking-[0.08em]">Legal Entity Name</dt>
            <dd className="mt-1">[Insert Registered Legal Entity Name]</dd>
          </div>
          <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <dt className="font-semibold text-[var(--text-primary)] uppercase tracking-[0.08em]">Registered Address</dt>
            <dd className="mt-1">[Insert Street Address, City, State, PIN/Postal Code, Country]</dd>
          </div>
          <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <dt className="font-semibold text-[var(--text-primary)] uppercase tracking-[0.08em]">Tax / Registration Numbers</dt>
            <dd className="mt-1">[Insert GSTIN / CIN / VAT / Business Registration ID]</dd>
          </div>
          <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <dt className="font-semibold text-[var(--text-primary)] uppercase tracking-[0.08em]">Support &amp; Grievance Contact</dt>
            <dd className="mt-1">[Insert Grievance Officer Name &amp; Official Email / Phone]</dd>
          </div>
          <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <dt className="font-semibold text-[var(--text-primary)] uppercase tracking-[0.08em]">Response Timeline</dt>
            <dd className="mt-1">Acknowledge within 48 hours; resolve within 30 days (per India E-Commerce Rules)</dd>
          </div>
        </dl>
      </PolicySection>

      <PolicySection id="third-party-embeds" heading="2. Third-Party Services, APIs &amp; Embeds">
        <p>
          This application does not embed third-party ad scripts, chat widgets, or tracking iframes. It connects only to the following declared external providers:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-[var(--text-primary)]">Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`):</strong> Loads Cormorant Garamond, Plus Jakarta Sans, and JetBrains Mono webfonts.</li>
          <li><strong className="text-[var(--text-primary)]">Firebase Authentication &amp; Cloud Firestore:</strong> Identity management (Google, Email/Password, Phone OTP with invisible reCAPTCHA) and database persistence.</li>
          <li><strong className="text-[var(--text-primary)]">Google Workspace APIs (Gmail, Drive &amp; Docs):</strong> Opt-in client-side OAuth integration triggered only when a signed-in user connects their Google account.</li>
          <li><strong className="text-[var(--text-primary)]">Configured SMTP Server:</strong> Server-side dispatch of order receipts and email sign-in alerts.</li>
          <li><strong className="text-[var(--text-primary)]">Twilio REST API:</strong> Server-side dispatch of SMS sign-in security alerts for phone-authenticated accounts.</li>
          <li><strong className="text-[var(--text-primary)]">External Image CDNs (`images.unsplash.com`, `cdn.dummyjson.com`):</strong> Serve catalog photography referenced by URL.</li>
        </ul>
      </PolicySection>

      <PolicySection id="copyrighted-images" heading="3. Copyrighted Images &amp; Attribution Notice">
        <p>
          Catalog and lookbook visuals currently use a mix of bundled local editorial images and external URLs hosted on <code className="font-mono-tabular">images.unsplash.com</code> and <code className="font-mono-tabular">cdn.dummyjson.com</code>.
        </p>
        <p>
          Before launching publicly for commercial sales, the storefront operator must verify license permissions for every external photo—checking photographer/source terms, model releases where applicable, and replacing any sample image (especially third-party product photos such as <code className="font-mono-tabular">cdn.dummyjson.com</code>) with owned or explicitly commercially licensed photography.
        </p>
        <p>
          If you believe any image displayed on this site infringes your copyright, please send the image URL and proof of ownership to the Grievance Officer email listed above for prompt removal.
        </p>
      </PolicySection>

      <PolicySection id="review-integrity" heading="4. Fake Reviews &amp; Product Claims Notice">
        <p>
          Beau Rivage strictly prohibits fabricated customer reviews and unsupported claims. Where a product has not yet received submitted user reviews, any numerical score displayed on the catalog card is labeled as an <strong>illustrative preview rating</strong> rather than a verified buyer review. Only reviews explicitly submitted by users through the order review form appear in the submitted reviews list.
        </p>
        <p>
          Editorial copy describing textiles, origins, and delivery timelines reflects illustrative storefront copy during demo mode and must be substantiated with supplier certificates and courier SLAs before commercial launch.
        </p>
      </PolicySection>

      <PolicySection id="applicable-laws" heading="5. Applicable Local &amp; International Laws">
        <p className="text-xs text-[var(--text-secondary)]">
          This section is an operational overview—not formal legal advice. Consult a qualified attorney in your operating jurisdiction before commercial launch.
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-[var(--text-primary)]">India (Primary Base Currency INR):</strong> Digital Personal Data Protection Act, 2023 (DPDP Act); Consumer Protection Act, 2019 &amp; Consumer Protection (E-Commerce) Rules, 2020 (country of origin, return/refund disclosure, grievance officer); Information Technology Act, 2000 &amp; SPDI/Intermediary Rules; Legal Metrology (Packaged Commodities) Rules where applicable.</li>
          <li><strong className="text-[var(--text-primary)]">European Union &amp; United Kingdom (EUR / GBP Visitors):</strong> General Data Protection Regulation (GDPR) &amp; UK GDPR, ePrivacy Directive (explicit opt-in cookie consent before non-essential storage/analytics), and statutory consumer withdrawal rights.</li>
          <li><strong className="text-[var(--text-primary)]">United States, Canada &amp; Australia (USD / CAD / AUD Visitors):</strong> State privacy statutes such as CCPA/CPRA (California), Canada&apos;s PIPEDA &amp; provincial consumer laws, and the Australian Privacy Act 1988 &amp; Australian Consumer Law.</li>
        </ul>
      </PolicySection>
    </LegalShell>
  );
}
