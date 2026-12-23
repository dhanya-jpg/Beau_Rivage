# Beau Rivage — Complete Technical & Architectural Specification

> **Beau Rivage** is a full-stack contemporary luxury fashion storefront and multi-department atelier platform priced transparently between **₹3,000 and ₹10,000 INR**, built with React, Vite, Express, TypeScript, Firebase (Auth & Firestore), Google Workspace (Gmail & Google Drive APIs), and Nodemailer SMTP.

---

## 1. Core Tech Stack

| Layer | Technology | Version / Notes |
| --- | --- | --- |
| **Frontend Framework** | React | `^19.0.1` (`react`, `react-dom`) |
| **Language** | TypeScript | `^7.0.2` (strict type-checking via `tsc --noEmit`) |
| **Build Tool & Bundler** | Vite | `^8.3.0` (`@vitejs/plugin-react` `^6.1.1`) |
| **Styling & Design System** | Tailwind CSS | `^4.3.3` (`@tailwindcss/vite`, `@import "tailwindcss";`) |
| **Typography** | Google Fonts | *Cormorant Garamond* (display), *Plus Jakarta Sans* (UI/body), *JetBrains Mono* (tabular numerals/prices) |
| **Iconography** | Lucide React | `^0.546.0` |
| **Backend Server** | Express | `^4.21.2` (`server.ts`, mounts Vite middleware in dev) |
| **Runtime (TS Server / Tests)** | `tsx` + Node.js built-in test runner | `tsx ^4.21.0`, `node:test` |
| **Database** | Firebase Cloud Firestore (Enterprise Edition) | Named database configured in `firebase-applet-config.json` (`asia-southeast1`) |
| **Authentication** | Firebase Authentication | `firebase ^13.5.1` (client) + `firebase-admin ^14.7.0` (`verifyIdToken` only on server) |
| **Transactional Email (Server)** | Nodemailer SMTP | `nodemailer ^10.6.7` (`@types/nodemailer ^8.0.2`) |
| **Google Workspace Integration** | Gmail REST API v1 & Google Drive REST API v3 | Client-side OAuth 2.0 Bearer tokens (held strictly in memory) |
| **Environment Loading** | `dotenv` | `^17.2.3` |
| **Security Rules Linting** | ESLint + Firebase Security Rules Plugin | `eslint ^10.17.0`, `@firebase/eslint-plugin-security-rules ^0.0.2` |

> **Note:** `@google/genai` (`^2.4.0`) is present in `package.json` from the base platform template; the current Beau Rivage storefront itself does **not** run a chatbot or LLM calls in the UI.

---

## 2. Project Metadata & Configuration

- **App Name:** Beau Rivage
- **Description:** *Beau Rivage — Contemporary Luxury Fashion House & Multi-Department Atelier Storefront*
- **Firebase Project ID:** `virtual-period-2xfhk`
- **Firestore Region:** `asia-southeast1`
- **Firestore Database ID:** `ai-studio-3f3f15d5-3d06-4170-bb0b-c8cfe7743312` (loaded from `firebase-applet-config.json`)
- **Theme Persistence:** Light (Atelier Ivory/Espresso) & Dark (Espresso Noir/Gold), stored under `localStorage` key `br_theme` and applied to `<html data-theme="light|dark">` before first paint in `index.html`.
- **Image Optimization & Preconnects:** Preconnect/DNS prefetch to `https://images.unsplash.com` and `https://cdn.dummyjson.com`; slot-based responsive sizing helper in `src/utils/imageUrl.ts`.
- **Vite Production Asset Plugin:** Custom `copy-unbundled-src-assets` plugin in `vite.config.ts` copies `src/assets` into `dist/src/assets` during `vite build`.
- **Server Port:** `3000` (configurable via `PORT` env var, binds to `0.0.0.0`).

---

## 3. Application Architecture

```
Browser (React 19 SPA + Vite)
 ├── Routing: Custom History API SPA router (StoreContext + pushState/popstate)
 ├── State: React Context (StoreContext.tsx)
 │    ├── Firebase Auth (permanent browserLocalPersistence)
 │    ├── Firestore real-time/one-shot reads & writes (users/{uid}/...)
 │    ├── In-memory Google OAuth access token (Gmail & Drive)
 │    └── Guest fallback caches (localStorage for bag, wishlist, orders, reviews, theme)
 ├── External APIs (Direct from Browser, Bearer OAuth Token)
 │    ├── Gmail REST API v1 (send, list, read, trash)
 │    └── Google Drive REST API v3 (list, folder ensure, upload, create note, rename, delete)
 └── Backend API (Express server.ts)
      ├── Firebase Admin verifyIdToken() (stateless Bearer auth check; no IAM needed)
      ├── Server-authoritative catalog price & total recomputation
      ├── Payment & address validation + order verification
      ├── Nodemailer SMTP transactional email dispatch (TLS 587/465 auto-fallback)
      └── Review storage & validation (synced with Firestore on client)
```

---

## 4. Backend REST API (`server.ts`)

| Method & Route | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Health check returning `{ ok, brand, smtpConfigured, timestamp }` (no secrets exposed). |
| `POST /api/smtp/verify` | Bearer (`Firebase ID Token`) | Verifies live SMTP server connectivity/authentication via `transporter.verify()` and returns non-secret host/port/TLS status or sanitized error code. |
| `GET /api/catalog` | Public | Returns filtered and sorted products from `CATALOG` using query params: `search`, `department`, `category`, `niche`, `styleEdit`, `sortBy`. |
| `POST /api/payments/verify` | Bearer (`Firebase ID Token`) | Server-authoritative checkout endpoint. Validates gateway (`razorpay`, `stripe`, `cashfree`), payment method (`upi`, `card`, `netbanking`, `wallet`, `emi`, `cod`), payment details (Luhn/UPI/expiry/CVV/wallet/EMI), and full shipping address. Recomputes canonical prices, GST (5%), shipping, and per-item business-day delivery dates (skipping Sundays) from `CATALOG`. Dispatches order confirmation + review email via SMTP and returns `{ verified, order }`. |
| `POST /api/orders/resend-email` | Bearer (`Firebase ID Token`) | Re-sends an order confirmation email via SMTP. Recomputes line-item prices/totals from `CATALOG` and enforces verified recipient rules to prevent relay abuse. |
| `GET /api/reviews` | Public | Returns submitted reviews (optionally filtered by `?productId=`). |
| `POST /api/reviews` | Bearer (`Firebase ID Token`) | Validates and saves product, craftsmanship, packaging, and delivery reviews (ratings 1–5, fit feedback, headline, comment). |
| `GET *` (production) | Public | Serves `dist/index.html` for SPA client-side routing. |

---

## 5. External APIs & Integrations

### A. Google Gmail REST API v1 (`src/utils/workspaceApi.ts`)
Called directly from the browser using the user's in-memory Google OAuth access token:

| Endpoint | Wrapper Function | Purpose |
| --- | --- | --- |
| `POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send` | `sendGmailMessage`, `sendOrderReceiptViaGmail` | Sends RFC 2047/2822 UTF-8 multipart (`text/plain` + `text/html`) emails encoded in base64url. Used both in `/workspace` and automatically as checkout fallback if server SMTP fails. |
| `GET https://gmail.googleapis.com/gmail/v1/users/me/messages` | `listGmailMessages` | Lists inbox/search messages (`q`, `maxResults`) and hydrates headers (`Subject`, `From`, `To`, `Date`). |
| `GET https://gmail.googleapis.com/gmail/v1/users/me/messages/{id}?format=full` | `getGmailMessageDetail` | Reads full message body (decodes UTF-8 base64url MIME parts). |
| `POST https://gmail.googleapis.com/gmail/v1/users/me/messages/{id}/trash` | `trashGmailMessage` | Moves a selected message to Gmail Trash (gated behind confirmation modal). |

### B. Google Drive REST API v3 (`src/utils/workspaceApi.ts`)
Called directly from the browser using the user's in-memory Google OAuth access token:

| Endpoint | Wrapper Function | Purpose |
| --- | --- | --- |
| `GET https://www.googleapis.com/drive/v3/files` | `listDriveFiles` | Lists non-trashed files with search query, metadata (`id`, `name`, `mimeType`, `size`, `modifiedTime`, `webViewLink`, `starred`). |
| `GET/POST https://www.googleapis.com/drive/v3/files` | `ensureBeauRivageDriveFolder` | Finds or creates the `"Beau Rivage Atelier"` folder in the user's Google Drive. |
| `POST https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart` | `uploadOrderDossierToDrive`, `uploadUserFileToDrive`, `createAtelierNoteInDrive` | Uploads formatted HTML order invoices, user files, and plain-text atelier styling notes. |
| `PATCH https://www.googleapis.com/drive/v3/files/{id}` | `renameDriveFile` | Renames an existing Drive file (gated behind confirmation modal). |
| `DELETE https://www.googleapis.com/drive/v3/files/{id}` | `deleteDriveFile` | Deletes a Drive file (gated behind confirmation modal). |

### C. Registered Google OAuth 2.0 Scopes (`src/lib/firebase.ts`)
All scopes are configured in Google Cloud OAuth and attached via `GoogleAuthProvider.addScope(...)` with `prompt: 'select_account'`:

- **Google Drive (13 scopes):**
  - `https://www.googleapis.com/auth/drive`
  - `https://www.googleapis.com/auth/drive.activity`
  - `https://www.googleapis.com/auth/drive.activity.readonly`
  - `https://www.googleapis.com/auth/drive.appdata`
  - `https://www.googleapis.com/auth/drive.apps.readonly`
  - `https://www.googleapis.com/auth/drive.file`
  - `https://www.googleapis.com/auth/drive.install`
  - `https://www.googleapis.com/auth/drive.meet.readonly`
  - `https://www.googleapis.com/auth/drive.metadata`
  - `https://www.googleapis.com/auth/drive.metadata.readonly`
  - `https://www.googleapis.com/auth/drive.photos.readonly`
  - `https://www.googleapis.com/auth/drive.readonly`
  - `https://www.googleapis.com/auth/drive.scripts`
- **Gmail (14 scopes):**
  - `https://mail.google.com/`
  - `https://www.googleapis.com/auth/gmail.addons.current.action.compose`
  - `https://www.googleapis.com/auth/gmail.addons.current.message.action`
  - `https://www.googleapis.com/auth/gmail.addons.current.message.metadata`
  - `https://www.googleapis.com/auth/gmail.addons.current.message.readonly`
  - `https://www.googleapis.com/auth/gmail.compose`
  - `https://www.googleapis.com/auth/gmail.insert`
  - `https://www.googleapis.com/auth/gmail.labels`
  - `https://www.googleapis.com/auth/gmail.metadata`
  - `https://www.googleapis.com/auth/gmail.modify`
  - `https://www.googleapis.com/auth/gmail.readonly`
  - `https://www.googleapis.com/auth/gmail.send`
  - `https://www.googleapis.com/auth/gmail.settings.basic`
  - `https://www.googleapis.com/auth/gmail.settings.sharing`

> **Token Handling:** Google Workspace OAuth access tokens are stored **strictly in JavaScript memory** inside `src/lib/firebase.ts` and cleared automatically on sign-out or when signed out—never written to `localStorage` or `sessionStorage`.

### D. Transactional Email Delivery Architecture (SMTP + Gmail Fallback)
1. **Primary (Server-Side SMTP via Nodemailer):**
   - Configured via `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
   - Gmail hosts automatically strip spaces from 16-character Google App Passwords, enforce sender alignment to `SMTP_USER` (preventing placeholder domain rejections), enforce TLSv1.2+, and automatically retry alternate TLS ports (`587` STARTTLS ↔ `465` SSL) on connection/timeout errors.
   - CRLF header sanitization prevents email header injection.
   - Connection, greeting, and socket timeouts prevent hanging requests (`8s` / `8s` / `15s`).
2. **Automatic Fallback (Client-Side Gmail API):**
   - During checkout settlement (`CheckoutPage`), if server SMTP does not report `deliveryMode: 'smtp'` and the customer has an active in-memory Google/Gmail OAuth token, the app **automatically delivers the order confirmation & review email directly via the Gmail API** before saving the order and navigating to `/order/:id`.
3. **Email Content (`buildOrderEmailPayload` in `src/utils/catalogLogic.ts`):**
   - Fully HTML-escaped responsive HTML + plain-text email containing: order number, payment gateway/method/reference, guaranteed delivery date, dispatch date, itemized garments with individual delivery dates, shipping address, subtotal/courier/GST/total, and direct review link (`/order/:id#review`).
4. **Order Receipt Page (`OrderDetailPage`):**
   - Displays exact delivery channel (`SMTP` or `Gmail`), recipient, timestamp/diagnostic note, modal email preview, Drive invoice archiving, and one-click retry/resend controls when needed.

---

## 6. Firebase Authentication & Firestore Database

### Authentication (`src/lib/firebase.ts`, `src/context/StoreContext.tsx`)
- **Providers:** Google Sign-In (`signInWithPopup` with all 27 Workspace scopes) + Email/Password Sign-In & Sign-Up (`sendEmailVerification` on signup).
- **Session Persistence:** `browserLocalPersistence` (permanent until explicit sign-out).
- **Autofill Control:** Sign-in/sign-up and checkout forms set `autoComplete="off"`.
- **Checkout Gate:** Users must authenticate before completing payment and placing an order (`CheckoutAuthGate.tsx`).

### Firestore Schema (`firebase-blueprint.json`) & Security Rules (`firestore.rules`)
All user data is strictly isolated per verified owner (`request.auth != null && request.auth.uid == userId && request.auth.token.email_verified == true`), with default-deny catch-all at the root.

| Collection Path | Entity | Allowed Operations | Key Validated Fields |
| --- | --- | --- | --- |
| `/users/{userId}` | `UserProfile` | `get`, `create`, `update` (`list`/`delete` denied) | `uid`, `displayName`, `email`, `photoURL?`, `preferredStyle?`, `phone?`, `createdAt`, `updatedAt` |
| `/users/{userId}/bag/{itemId}` | `BagItem` | `get`, `list`, `create`, `update`, `delete` | `productId`, `slug`, `name`, `category`, `colorName`, `colorHex`, `size`, `price` (3000–10000), `quantity` (1–10), `updatedAt` |
| `/users/{userId}/wishlist/{productId}` | `WishlistItem` | `get`, `list`, `create`, `delete` (`update` denied) | `productId`, `slug`, `name`, `selectedColor`, `price` (3000–10000), `addedAt` |
| `/users/{userId}/addresses/{addressId}` | `Address` | `get`, `list`, `create`, `update`, `delete` | `label`, `fullName`, `phone`, `line1`, `landmark?`, `city`, `state`, `postalCode`, `isDefault`, `updatedAt` |
| `/users/{userId}/orders/{orderId}` | `Order` | `get`, `list`, `create` (`update`/`delete` denied — immutable) | `orderNumber`, `userId`, `customerEmail?`, `paymentGateway?`, `paymentMethod`, `paymentStatus`, `paymentReference`, `orderStatus`, `shippingSpeed?`, `estimatedDeliveryDate?`, `estimatedDeliveryLabel?`, `dispatchByLabel?`, `emailDispatchMode?`, `subtotal`, `shipping`, `tax`, `total`, `items`, `shippingAddress`, `createdAt`, `updatedAt` |
| `/users/{userId}/reviews/{reviewId}` | `ProductReview` | `get`, `list`, `create` (`update`/`delete` denied — immutable) | `productId`, `productName`, `orderId`, `orderNumber`, `userId`, `authorName`, `rating` (1–5), `fitFeedback`, `headline`, `comment`, `craftsmanshipRating` (1–5), `packagingRating` (1–5), `deliveryRating` (1–5), `createdAt` |

- Startup connectivity check via `getDocFromServer(doc(db, 'test', 'connection'))`.
- Structured Firestore error reporter: `handleFirestoreError(error, operationType, path)` wrapped with React `ErrorBoundary`.

---

## 7. Checkout & Payment Gateways (`src/components/PaymentGatewaySection.tsx`)

> Note: Checkout validates all payment inputs client-side and server-side with an interactive 3DS/OTP verification modal before issuing verified order receipts. To process real-money settlement in production, connect live merchant keys/webhooks for your chosen gateway SDK.

- **Gateway Brands:** `Razorpay Secure`, `Stripe India`, `Cashfree Direct`
- **Supported Payment Methods (6):**
  1. **UPI & QR:** UPI ID validation (`name@bank`) + app selector (`Google Pay`, `PhonePe`, `Paytm`, `BHIM`, `CRED UPI`) + rendered SVG QR matrix (`QrMatrixSvg.tsx`)
  2. **Credit / Debit Card:** Brand detection (`Visa`, `Mastercard`, `RuPay`, `Amex`), formatting, Luhn check, future expiry (`MM/YY`), CVV (3–4 digits)
  3. **Digital Wallets:** `Apple Pay`, `Google Pay Wallet`, `PhonePe Wallet`, `Paytm Wallet`
  4. **NetBanking:** Major Indian banks (`HDFC Bank`, `ICICI Bank`, and others)
  5. **EMI & Pay Later:** `Simpl Pay Later` (0% 15d), `HDFC EasyEMI` (3 mo 0% APR), `ICICI PayLater EMI` (6 mo)
  6. **Cash / UPI on Delivery (COD):** Doorstep settlement (`paymentStatus: 'cod_pending'`)
- **Delivery Tiers & Pricing Logic (`calculateBagTotals`, `calculateEstimatedDelivery`):**
  - Free insured courier on orders **≥ ₹5,000** (`₹199` below threshold)
  - Express Priority Air upgrade (`₹299`)
  - **5% GST** computed server-side
  - Business-day delivery calculator skipping Sundays (tailoring/outerwear have extended craft transit)

---

## 8. Product Catalog & Merchandising (`src/data/catalog.ts`)

- **Total Products:** **51 unique silhouettes** (zero duplicate product images)
- **Price Range:** **₹3,190 – ₹9,990 INR** (strictly within ₹3,000–₹10,000)
- **Departments (4):** Women (`21`), Men (`18`), Footwear (`6`), Accessories (`6`)
- **Categories (12):** `tailoring` (8), `outerwear` (6), `shirts` (6), `footwear` (6), `dresses` (5), `knitwear` (4), `streetwear` (4), `bags` (3), `denim` (3), `active` (3), `watches` (2), `eyewear` (1)
- **Fashion Style Edits (8):** Quiet Luxury, Riviera Linen, Monochrome Atelier, Avant-Garde Draping, Smart Casual, Resort & Evening, Indie Heritage, New Arrivals
- **Wardrobe Niches (13):** Acetate Eyewear, Alpine Cashmere, Artisanal Footwear, Evening & Silk, Maison Horology, Monochrome Atelier, Okayama Workwear, Quiet Streetwear, Resort & Club, Riviera Tailoring, Savile Tailoring, Smart Casual, Tuscan Saddlery
- **Fabrics / Materials (8):** Belgian Linen, Cashmere Blend, Full-Grain Calfskin, Japanese Selvedge, Merino Wool, Mulberry Silk, Organic Poplin, Supima Cotton
- **Filtering & Sorting:** Department, Category, Niche, Style Edit, Fabric, Size, Price Ceiling slider + quick brackets, Search query, Sort by (`featured`, `price-asc`, `price-desc`, `newest`, `rating`), plus paginated loading (`12` at a time or `Show All`).
- **Editorial Assets (5 bundled local hero/campaign photos in `src/assets/images/`):** Riviera hero campaign, menswear tailoring, knitwear & cashmere, footwear & leather, atelier craft.

---

## 9. Complete Route Directory (40+ Navigable Pages)

- **Home & Discovery:** `/`, `/shop`, `/search`
- **Departments (4):** `/women`, `/men`, `/footwear`, `/accessories`
- **Categories (12):** `/category/tailoring`, `/category/knitwear`, `/category/denim`, `/category/outerwear`, `/category/dresses`, `/category/shirts`, `/category/streetwear`, `/category/active`, `/category/footwear`, `/category/bags`, `/category/watches`, `/category/eyewear`
- **Style Edits (8):** `/edit/quiet-luxury`, `/edit/riviera-linen`, `/edit/monochrome-atelier`, `/edit/avant-garde`, `/edit/smart-casual`, `/edit/resort-evening`, `/edit/indie-heritage`, `/edit/new-arrivals`
- **Maison & Editorial (3):** `/about`, `/craftsmanship`, `/lookbook`
- **Client Care (4):** `/size-guide`, `/shipping-returns`, `/faq`, `/contact`
- **Shopping, Account & Workspace (7):** `/wishlist`, `/bag`, `/checkout`, `/orders`, `/auth`, `/account`, `/workspace`
- **Dynamic Routes (2):** `/product/:slug`, `/order/:id`

Total: **41 static routes + dynamic product detail & order receipt/review pages** (lazy-loaded with React `lazy()` + `Suspense`).

---

## 10. UI, UX & Performance Features

- **Light / Dark Theme:** Consistent CSS custom properties across every route (`index.css`), instant toggle in header & mobile menu, no flash of wrong theme.
- **Scroll-Reactive Header:** Fixed-height sticky header (`Header.tsx`) with GPU-composited scroll progress hairline (`scaleX`), scroll badge reveal, department mega-menus (desktop), and slide-out mobile drawer.
- **Custom Pointer & Scroll Indicator (`CustomCursor.tsx`):** Centered GPU-composited ring tracking `pointermove`, leaving the native OS cursor intact; switches cleanly between `default`, `pointer`, `view` (product/edit cards), `scroll-down` / `scroll-up` directional arrows, and auto-hides over text inputs (`input`, `textarea`, `select`) and touch/reduced-motion devices. Re-evaluates hovered element with `document.elementFromPoint` after scroll settles.
- **Smooth Deterministic Scrolling:** No `content-visibility: auto` height jumps; independently scrollable sticky filter sidebar (`max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain`) on `/shop`.
- **Responsive Design:** Optimized for mobile (`390px`), tablet, and desktop (`1440px+`) viewports with zero horizontal overflow.
- **Explicit Action Confirmations (`WorkspaceConfirmModal.tsx`):** Every Gmail send/trash and Google Drive upload/note/rename/delete action requires explicit user confirmation.
- **Comprehensive Post-Order Review System (`OrderEmailAndReview.tsx`):** Ratings for individual items (stars + fit feedback + headline + comment) plus overall garment craftsmanship, atelier packaging, and courier delivery.
- **Error Resilience:** React `ErrorBoundary`, structured Firestore error logging, Google OAuth 401 session expiry handling with reconnect prompts.

---

## 11. Security Safeguards

- Secrets (`SMTP_PASS`, etc.) exist strictly in server-side `process.env`—never exposed to browser bundles or API responses.
- Firebase Admin SDK is initialized solely for stateless `verifyIdToken()` verification.
- Protected backend endpoints (`/api/payments/verify`, `/api/orders/resend-email`, `/api/smtp/verify`, `/api/reviews`) verify Firebase Bearer ID tokens and return `401` when unauthenticated.
- Server-side price, GST, shipping, and total recomputation from `CATALOG` prevents client-side price tampering.
- `POST /api/orders/resend-email` restricts recipient delivery to prevent open-relay abuse.
- Email headers sanitize `\r`/`\n` against header injection; email HTML escapes all interpolated strings against XSS.
- Google Workspace OAuth access tokens are stored strictly in memory and cleared on sign-out.
- Firestore rules enforce verified email ownership, strict field allowlists, type/size bounds, and immutable orders/reviews with default-deny fallback.

---

## 12. Environment Variables (`.env.example`)

Configure private values in **Settings → Secrets** (never commit secrets):

| Variable | Side | Purpose |
| --- | --- | --- |
| `APP_URL` | Server | Hosted application URL used for order review email links and callbacks. |
| `PORT` | Server | HTTP server port (defaults to `3000`). |
| `SMTP_HOST` | Server | Outgoing SMTP server hostname (e.g., `smtp.gmail.com`). |
| `SMTP_PORT` | Server | SMTP port (`587` STARTTLS or `465` SSL; Gmail auto-retries the alternate port on socket errors). |
| `SMTP_USER` | Server | SMTP account username (full email address for Gmail). |
| `SMTP_PASS` | Server | SMTP password (16-character Google App Password for Gmail). |
| `MAIL_FROM` | Server | Sender display header (auto-aligned to `SMTP_USER` for Gmail hosts). |
| `GEMINI_API_KEY` | Server | Template runtime placeholder (not used by the storefront UI). |

---

## 13. Scripts & Automated Tests

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts Express + Vite middleware dev server (`tsx server.ts`) on port `3000`. |
| `npm run build` | Compiles production client bundle via Vite (`vite build`) and copies `src/assets`. |
| `npm run start` | Runs production Node server (`node server.ts`). |
| `npm run lint` | Runs TypeScript type-check (`tsc --noEmit`). |
| `npm run preview` | Previews built Vite output locally. |
| `npm run clean` | Deletes `dist/` and `server.js`. |
| `npx --yes tsx --test src/utils/catalogLogic.test.ts src/utils/workspaceApi.test.ts` | Runs **16 unit tests** covering catalog pricing/uniqueness/niches, filtering/sorting, bag totals, Firestore doc IDs, payment/address validation, Sunday-skipping delivery calculation, escaped order email payloads, image URL optimization, Gmail UTF-8 base64url MIME encoding, and Drive formatting helpers. |

---

## 14. Key Repository File Map

```
/
├── server.ts                         # Express server, auth check, SMTP mail, REST APIs
├── index.html                        # HTML shell, SEO meta, font links, pre-paint theme script
├── vite.config.ts                    # Vite + React + Tailwind v4 + asset copy plugin
├── package.json                      # Dependencies and npm scripts
├── metadata.json                     # App name, description, capabilities
├── .env.example                      # Environment variable template (no secrets)
├── firebase-applet-config.json       # Firebase web app & named Firestore database config
├── firebase-blueprint.json           # JSON Schema blueprint for Firestore entities & paths
├── firestore.rules                   # Hardened Firestore Security Rules
└── src/
    ├── main.tsx                      # React root entry point
    ├── App.tsx                       # Route view switch, lazy pages, ErrorBoundary, Toast
    ├── index.css                     # Tailwind v4 theme variables, header, cursor, GSI button CSS
    ├── lib/firebase.ts               # Firebase init, OAuth scopes, in-memory token helpers, error logger
    ├── types/fashion.ts              # Shared TypeScript interfaces (Product, Order, Email, Review)
    ├── context/StoreContext.tsx      # Auth, Firestore sync, Workspace OAuth, bag, wishlist, orders, theme
    ├── data/
    │   ├── catalog.ts                # 51 unique products across 4 departments, 12 categories, 13 niches
    │   └── pages.ts                  # 40+ route metadata definitions & editorial image map
    ├── utils/
    │   ├── catalogLogic.ts           # Filtering, sorting, totals, delivery dates, Luhn/address validation, email HTML
    │   ├── catalogLogic.test.ts      # 13 unit tests for commerce, checkout & email logic
    │   ├── workspaceApi.ts           # Gmail v1 & Google Drive v3 REST API helpers + MIME encoder
    │   ├── workspaceApi.test.ts      # 3 unit tests for UTF-8 MIME & Drive helpers
    │   └── imageUrl.ts               # Slot-based responsive image URL optimizer
    ├── components/
    │   ├── Header.tsx                # Sticky header, scroll progress bar, mega-menu, mobile drawer
    │   ├── Footer.tsx                # Multi-column navigation footer
    │   ├── CustomCursor.tsx          # Centered GPU cursor ring & scroll direction indicator
    │   ├── BagDrawer.tsx             # Slide-out shopping bag drawer
    │   ├── ProductCard.tsx           # Product card with quick-add & wishlist
    │   ├── GarmentStudioPlate.tsx    # Responsive optimized garment imagery container
    │   ├── CheckoutAuthGate.tsx      # Sign-in/sign-up gate before purchase
    │   ├── PaymentGatewaySection.tsx # Multi-gateway payment UI + OTP verification modal
    │   ├── QrMatrixSvg.tsx           # Crisp SVG QR matrix renderer for UPI QR mode
    │   ├── OrderEmailAndReview.tsx   # Confirmation email preview modal + multi-item review form
    │   ├── GoogleSignInButton.tsx    # Official-style Google Sign-In button
    │   ├── WorkspaceConfirmModal.tsx # Explicit confirmation dialog for Gmail/Drive actions
    │   └── ErrorBoundary.tsx         # Global React error boundary
    └── pages/
        ├── HomePage.tsx              # Editorial hero, style edits, signature grid, provenance story
        ├── CatalogPage.tsx           # Multi-facet filtered & sorted catalog with scrollable sidebar
        ├── ProductDetailPage.tsx     # Full product view, sizing, fabric specs, reviews
        ├── BagAndCheckoutPages.tsx   # Wishlist, Bag, Checkout (auto SMTP/Gmail mail), Orders, OrderDetail
        ├── AuthPage.tsx              # Sign-in / Sign-up / Account profile & saved addresses
        ├── WorkspacePage.tsx         # Live Gmail inbox/composer & Google Drive Atelier Vault
        └── EditorialAndCarePages.tsx # About, Craftsmanship, Lookbook, Size Guide, Shipping, FAQ, Contact
```
