import { lazy, Suspense } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { CookieConsent } from './components/CookieConsent';
import { CustomCursor } from './components/CustomCursor';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { CatalogPage } from './pages/CatalogPage';
import { HomePage } from './pages/HomePage';

const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AccountPage }))
);
const BagPage = lazy(() =>
  import('./pages/BagAndCheckoutPages').then((m) => ({ default: m.BagPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/BagAndCheckoutPages').then((m) => ({ default: m.CheckoutPage }))
);
const OrdersPage = lazy(() =>
  import('./pages/BagAndCheckoutPages').then((m) => ({ default: m.OrdersPage }))
);
const OrderDetailPage = lazy(() =>
  import('./pages/BagAndCheckoutPages').then((m) => ({ default: m.OrderDetailPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/BagAndCheckoutPages').then((m) => ({ default: m.WishlistPage }))
);
const AboutPage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.AboutPage }))
);
const CraftsmanshipPage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.CraftsmanshipPage }))
);
const LookbookPage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.LookbookPage }))
);
const SizeGuidePage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.SizeGuidePage }))
);
const ShippingReturnsPage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.ShippingReturnsPage }))
);
const FaqPage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/EditorialAndCarePages').then((m) => ({ default: m.ContactPage }))
);
const WorkspacePage = lazy(() =>
  import('./pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsPage }))
);
const CookiePolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.CookiePolicyPage }))
);
const RefundPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.RefundPolicyPage }))
);
const LegalDisclosurePage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.LegalDisclosurePage }))
);

function RouteFallback() {
  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16">
      <div className="h-64 bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
    </main>
  );
}

function RouteView() {
  const { currentPath, currentSearch } = useStore();
  const path = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  if (path === '/') return <HomePage />;

  // Departments, Categories, Fashion Edits & Search
  if (
    path === '/shop' ||
    path === '/search' ||
    path === '/women' ||
    path === '/men' ||
    path === '/footwear' ||
    path === '/accessories' ||
    path.startsWith('/category/') ||
    path.startsWith('/edit/')
  ) {
    return <CatalogPage routePath={path} routeSearch={currentSearch} />;
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      {path.startsWith('/product/') ? (
        <ProductDetailPage slug={path.replace('/product/', '')} />
      ) : path.startsWith('/order/') ? (
        <OrderDetailPage orderId={path.replace('/order/', '')} />
      ) : path === '/wishlist' ? (
        <WishlistPage />
      ) : path === '/bag' ? (
        <BagPage />
      ) : path === '/checkout' ? (
        <CheckoutPage />
      ) : path === '/orders' ? (
        <OrdersPage />
      ) : path === '/auth' ? (
        <AuthPage />
      ) : path === '/account' ? (
        <AccountPage />
      ) : path === '/workspace' ? (
        <WorkspacePage />
      ) : path === '/about' ? (
        <AboutPage />
      ) : path === '/craftsmanship' ? (
        <CraftsmanshipPage />
      ) : path === '/lookbook' ? (
        <LookbookPage />
      ) : path === '/size-guide' ? (
        <SizeGuidePage />
      ) : path === '/shipping-returns' ? (
        <ShippingReturnsPage />
      ) : path === '/faq' ? (
        <FaqPage />
      ) : path === '/contact' ? (
        <ContactPage />
      ) : path === '/privacy' ? (
        <PrivacyPolicyPage />
      ) : path === '/terms' ? (
        <TermsPage />
      ) : path === '/cookies' ? (
        <CookiePolicyPage />
      ) : path === '/refund-policy' ? (
        <RefundPolicyPage />
      ) : path === '/legal' ? (
        <LegalDisclosurePage />
      ) : (
        <HomePage />
      )}
    </Suspense>
  );
}

function ToastBanner() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[80] bg-[var(--bg-espresso)] text-[#FBF8F3] px-5 py-3 text-xs tracking-[0.06em] shadow-xl border border-[#C69D58]/50"
    >
      {toastMessage}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <a href="#main-content" className="br-skip-link">
            Skip to main content
          </a>
          <CustomCursor />
          <Header />
          <div id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <RouteView />
          </div>
          <Footer />
          <BagDrawer />
          <CookieConsent />
          <ToastBanner />
        </div>
      </StoreProvider>
    </ErrorBoundary>
  );
}
