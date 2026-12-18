import { BagDrawer } from './components/BagDrawer';
import { CustomCursor } from './components/CustomCursor';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AccountPage, AuthPage } from './pages/AuthPage';
import {
  BagPage,
  CheckoutPage,
  OrderDetailPage,
  OrdersPage,
  WishlistPage,
} from './pages/BagAndCheckoutPages';
import { CatalogPage } from './pages/CatalogPage';
import {
  AboutPage,
  ContactPage,
  CraftsmanshipPage,
  FaqPage,
  LookbookPage,
  ShippingReturnsPage,
  SizeGuidePage,
} from './pages/EditorialAndCarePages';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function RouteView() {
  const { currentPath, currentSearch } = useStore();
  const path = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  if (path === '/') return <HomePage />;
  if (path.startsWith('/product/')) {
    return <ProductDetailPage slug={path.replace('/product/', '')} />;
  }
  if (path.startsWith('/order/')) {
    return <OrderDetailPage orderId={path.replace('/order/', '')} />;
  }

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

  // Shopping & Account
  if (path === '/wishlist') return <WishlistPage />;
  if (path === '/bag') return <BagPage />;
  if (path === '/checkout') return <CheckoutPage />;
  if (path === '/orders') return <OrdersPage />;
  if (path === '/auth') return <AuthPage />;
  if (path === '/account') return <AccountPage />;

  // Maison & Care
  if (path === '/about') return <AboutPage />;
  if (path === '/craftsmanship') return <CraftsmanshipPage />;
  if (path === '/lookbook') return <LookbookPage />;
  if (path === '/size-guide') return <SizeGuidePage />;
  if (path === '/shipping-returns') return <ShippingReturnsPage />;
  if (path === '/faq') return <FaqPage />;
  if (path === '/contact') return <ContactPage />;

  return <HomePage />;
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
        <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
          <CustomCursor />
          <Header />
          <div className="flex-1">
            <RouteView />
          </div>
          <Footer />
          <BagDrawer />
          <ToastBanner />
        </div>
      </StoreProvider>
    </ErrorBoundary>
  );
}
