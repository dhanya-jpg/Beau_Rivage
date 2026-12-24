import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { CATALOG } from '../data/catalog';
import {
  auth,
  basicGoogleProvider,
  clearCachedWorkspaceAccessToken,
  db,
  getCachedWorkspaceAccessToken,
  googleProvider,
  handleFirestoreError,
  OperationType,
  setCachedWorkspaceAccessToken,
} from '../lib/firebase';
import type {
  BagLineItem,
  ColorVariant,
  CurrencyCode,
  CustomerOrder,
  EmailReceiptSummary,
  Product,
  ProductReview,
  ShippingAddress,
  SignInAlertSummary,
} from '../types/fashion';
import { buildBagItemId, calculateBagTotals, type BagTotals } from '../utils/catalogLogic';
import {
  CURRENCY_STORAGE_KEY,
  DEFAULT_CURRENCY,
  formatCurrency,
  normalizeCurrency,
} from '../utils/currency';
import { sendGmailMessage } from '../utils/workspaceApi';

interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  preferredStyle?: string;
  phone?: string;
}

interface StoreContextValue {
  currentPath: string;
  currentSearch: string;
  navigate: (to: string) => void;
  postAuthRedirect: string | null;
  setPostAuthRedirect: (path: string | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountInr: number) => string;
  user: User | null;
  authReady: boolean;
  workspaceAccessToken: string | null;
  connectWorkspaceGoogle: () => Promise<string | null>;
  clearWorkspaceToken: () => void;
  lastSignInAlert: SignInAlertSummary | null;
  notifyAfterSignIn: (firebaseUser: User, action?: 'signin' | 'signup') => Promise<SignInAlertSummary | null>;
  profile: UserProfileData | null;
  bag: BagLineItem[];
  bagTotals: BagTotals;
  bagDrawerOpen: boolean;
  setBagDrawerOpen: (open: boolean) => void;
  wishlistIds: string[];
  orders: CustomerOrder[];
  reviews: ProductReview[];
  savedAddresses: (ShippingAddress & { id: string; label: string; isDefault: boolean })[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addToBag: (product: Product, color: ColorVariant, size: string, qty?: number) => Promise<void>;
  updateBagQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromBag: (itemId: string) => Promise<void>;
  clearBag: () => Promise<void>;
  toggleWishlist: (product: Product, colorName?: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  saveOrder: (order: CustomerOrder) => Promise<void>;
  updateOrderEmailReceipt: (orderId: string, emailReceipt: EmailReceiptSummary) => void;
  submitOrderReviews: (reviews: Omit<ProductReview, 'id' | 'createdAtIso'>[]) => Promise<ProductReview[]>;
  saveAddress: (address: ShippingAddress & { label: string }) => Promise<void>;
  updateStylePreference: (style: string, phone?: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const GUEST_BAG_KEY = 'br_guest_bag_v1';
const GUEST_WISHLIST_KEY = 'br_guest_wishlist_v1';
const GUEST_ORDERS_KEY = 'br_guest_orders_v1';
const REVIEWS_CACHE_KEY = 'br_reviews_v1';
const ORDER_EMAIL_CACHE_KEY = 'br_order_emails_v1';
const THEME_KEY = 'br_theme';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const path = window.location.pathname || '/';
    return path;
  });
  const [currentSearch, setCurrentSearch] = useState<string>(() => window.location.search || '');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      return normalizeCurrency(window.localStorage.getItem(CURRENCY_STORAGE_KEY));
    } catch {
      return DEFAULT_CURRENCY;
    }
  });
  const setCurrency = useCallback((code: CurrencyCode) => {
    const normalized = normalizeCurrency(code);
    setCurrencyState(normalized);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, normalized);
    } catch {
      // ignore storage quota errors
    }
  }, []);
  const formatPrice = useCallback(
    (amountInr: number) => formatCurrency(amountInr, currency),
    [currency]
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceAccessToken, setWorkspaceAccessToken] = useState<string | null>(() =>
    getCachedWorkspaceAccessToken()
  );
  const [lastSignInAlert, setLastSignInAlert] = useState<SignInAlertSummary | null>(null);
  const [postAuthRedirect, setPostAuthRedirect] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [bag, setBag] = useState<BagLineItem[]>(() => readLocalJson(GUEST_BAG_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readLocalJson(GUEST_WISHLIST_KEY, [])
  );
  const [orders, setOrders] = useState<CustomerOrder[]>(() =>
    readLocalJson(GUEST_ORDERS_KEY, [])
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readLocalJson(REVIEWS_CACHE_KEY, [])
  );
  const [savedAddresses, setSavedAddresses] = useState<
    (ShippingAddress & { id: string; label: string; isDefault: boolean })[]
  >([]);
  const [bagDrawerOpen, setBagDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setCurrentSearch(window.location.search || '');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    if (normalized !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', normalized);
    }
    const qIdx = normalized.indexOf('?');
    const cleanPathname = (qIdx >= 0 ? normalized.slice(0, qIdx) : normalized) || '/';
    const searchPart = qIdx >= 0 ? normalized.slice(qIdx) : '';
    setCurrentPath(cleanPathname);
    setCurrentSearch(searchPart);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const syncUserFirestoreData = useCallback(async (firebaseUser: User) => {
    if (!firebaseUser.emailVerified) {
      // Allow client state to work safely for phone-authenticated or unverified-email sessions
      setProfile({
        uid: firebaseUser.uid,
        displayName:
          firebaseUser.displayName || firebaseUser.phoneNumber || 'Beau Rivage Guest',
        email: firebaseUser.email || '',
        phone: firebaseUser.phoneNumber || undefined,
        photoURL: firebaseUser.photoURL || undefined,
      });
      return;
    }

    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);

    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newProfile = {
          uid,
          displayName: (firebaseUser.displayName || 'Beau Rivage Member').slice(0, 80),
          email: (firebaseUser.email || '').slice(0, 120),
          ...(firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL.slice(0, 500) } : {}),
          preferredStyle: 'quiet-luxury',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile({
          uid,
          displayName: newProfile.displayName,
          email: newProfile.email,
          photoURL: firebaseUser.photoURL || undefined,
          preferredStyle: 'quiet-luxury',
        });
      } else {
        const data = snap.data();
        setProfile({
          uid,
          displayName: data.displayName || firebaseUser.displayName || 'Member',
          email: data.email || firebaseUser.email || '',
          photoURL: data.photoURL || firebaseUser.photoURL || undefined,
          preferredStyle: data.preferredStyle || 'quiet-luxury',
          phone: data.phone || undefined,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    // Load Bag, Wishlist, Addresses, and Orders in parallel
    try {
      const [bagSnap, wishSnap, addrSnap, orderSnap, reviewSnap] = await Promise.all([
        getDocs(query(collection(db, `users/${uid}/bag`), limit(30))),
        getDocs(query(collection(db, `users/${uid}/wishlist`), limit(50))),
        getDocs(query(collection(db, `users/${uid}/addresses`), limit(10))),
        getDocs(
          query(
            collection(db, `users/${uid}/orders`),
            orderBy('createdAt', 'desc'),
            limit(25)
          )
        ),
        getDocs(
          query(
            collection(db, `users/${uid}/reviews`),
            orderBy('createdAt', 'desc'),
            limit(40)
          )
        ),
      ]);

      const remoteBag: BagLineItem[] = bagSnap.docs.map((d) => {
        const data = d.data();
        const product = CATALOG.find((p) => p.id === data.productId);
        const matchedColor = product?.colors.find((c) => c.name === data.colorName);
        return {
          id: d.id,
          productId: data.productId,
          slug: data.slug,
          name: data.name,
          category: data.category,
          silhouette: product?.silhouette || 'blazer',
          imageUrl: product?.imageUrl,
          colorName: data.colorName,
          colorHex: data.colorHex,
          secondaryHex: matchedColor?.secondaryHex || data.colorHex,
          buttonHex: matchedColor?.buttonHex || '#B08D57',
          size: data.size,
          price: data.price,
          quantity: data.quantity,
        };
      });

      // Merge any guest bag items if remote bag was empty
      const guestBag = readLocalJson<BagLineItem[]>(GUEST_BAG_KEY, []);
      if (remoteBag.length === 0 && guestBag.length > 0) {
        for (const item of guestBag.slice(0, 10)) {
          const itemDocRef = doc(db, `users/${uid}/bag`, item.id);
          await setDoc(itemDocRef, {
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            category: item.category,
            colorName: item.colorName,
            colorHex: item.colorHex,
            size: item.size,
            price: item.price,
            quantity: item.quantity,
            updatedAt: serverTimestamp(),
          });
        }
        setBag(guestBag);
        window.localStorage.removeItem(GUEST_BAG_KEY);
      } else {
        setBag(remoteBag);
      }

      setWishlistIds(wishSnap.docs.map((d) => d.data().productId as string));
      setSavedAddresses(
        addrSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as ShippingAddress & { label: string; isDefault: boolean }),
        }))
      );
      const cachedEmails = readLocalJson<Record<string, EmailReceiptSummary>>(
        ORDER_EMAIL_CACHE_KEY,
        {}
      );
      setOrders(
        orderSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orderNumber: data.orderNumber,
            userId: data.userId,
            customerEmail: data.customerEmail,
            paymentGateway: data.paymentGateway,
            paymentMethod: data.paymentMethod,
            paymentStatus: data.paymentStatus,
            paymentReference: data.paymentReference,
            orderStatus: data.orderStatus,
            shippingSpeed: data.shippingSpeed,
            estimatedDeliveryDate: data.estimatedDeliveryDate,
            estimatedDeliveryLabel: data.estimatedDeliveryLabel,
            dispatchByLabel: data.dispatchByLabel,
            subtotal: data.subtotal,
            shipping: data.shipping,
            tax: data.tax,
            total: data.total,
            items: data.items,
            shippingAddress: data.shippingAddress,
            emailReceipt: cachedEmails[d.id],
            createdAtIso: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          };
        })
      );
      const remoteReviews: ProductReview[] = reviewSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          productId: data.productId,
          productName: data.productName,
          orderId: data.orderId,
          orderNumber: data.orderNumber,
          userId: data.userId,
          authorName: data.authorName,
          rating: data.rating,
          fitFeedback: data.fitFeedback,
          headline: data.headline,
          comment: data.comment,
          craftsmanshipRating: data.craftsmanshipRating,
          packagingRating: data.packagingRating,
          deliveryRating: data.deliveryRating,
          createdAtIso: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
        };
      });
      if (remoteReviews.length > 0) {
        setReviews((prev) => {
          const map = new Map<string, ProductReview>();
          for (const r of [...remoteReviews, ...prev]) map.set(r.id, r);
          const merged = Array.from(map.values());
          window.localStorage.setItem(REVIEWS_CACHE_KEY, JSON.stringify(merged));
          return merged;
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}`);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setWorkspaceAccessToken(getCachedWorkspaceAccessToken());
        syncUserFirestoreData(firebaseUser).catch((err) => {
          console.error('Failed syncing Firestore data:', err);
        });
      } else {
        clearCachedWorkspaceAccessToken();
        setWorkspaceAccessToken(null);
        setProfile(null);
        setSavedAddresses([]);
        setBag(readLocalJson(GUEST_BAG_KEY, []));
        setWishlistIds(readLocalJson(GUEST_WISHLIST_KEY, []));
        setOrders(readLocalJson(GUEST_ORDERS_KEY, []));
      }
    });
    return unsubscribe;
  }, [syncUserFirestoreData]);

  const bagTotals = useMemo(() => calculateBagTotals(bag), [bag]);

  const addToBag = useCallback(
    async (product: Product, color: ColorVariant, size: string, qty = 1) => {
      const itemId = buildBagItemId(product.id, color.name, size);
      const existing = bag.find((b) => b.id === itemId);
      const nextQty = Math.min(10, (existing?.quantity || 0) + qty);

      const nextItem: BagLineItem = {
        id: itemId,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        silhouette: product.silhouette,
        imageUrl: product.imageUrl,
        colorName: color.name,
        colorHex: color.hex,
        secondaryHex: color.secondaryHex,
        buttonHex: color.buttonHex,
        size,
        price: product.price,
        quantity: nextQty,
      };

      const nextBag = existing
        ? bag.map((b) => (b.id === itemId ? nextItem : b))
        : [nextItem, ...bag];
      setBag(nextBag);
      setBagDrawerOpen(true);
      showToast(`Added ${product.name} (Size ${size}) to bag`);

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/bag/${itemId}`;
        try {
          await setDoc(doc(db, `users/${user.uid}/bag`, itemId), {
            productId: nextItem.productId,
            slug: nextItem.slug,
            name: nextItem.name,
            category: nextItem.category,
            colorName: nextItem.colorName,
            colorHex: nextItem.colorHex,
            size: nextItem.size,
            price: nextItem.price,
            quantity: nextItem.quantity,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      } else {
        window.localStorage.setItem(GUEST_BAG_KEY, JSON.stringify(nextBag));
      }
    },
    [bag, showToast, user]
  );

  const updateBagQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        const nextBag = bag.filter((b) => b.id !== itemId);
        setBag(nextBag);
        if (user && user.emailVerified) {
          try {
            await deleteDoc(doc(db, `users/${user.uid}/bag`, itemId));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/bag/${itemId}`);
          }
        } else {
          window.localStorage.setItem(GUEST_BAG_KEY, JSON.stringify(nextBag));
        }
        return;
      }

      const clamped = Math.min(10, Math.max(1, quantity));
      const nextBag = bag.map((b) => (b.id === itemId ? { ...b, quantity: clamped } : b));
      setBag(nextBag);

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/bag/${itemId}`;
        try {
          await updateDoc(doc(db, `users/${user.uid}/bag`, itemId), {
            quantity: clamped,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        window.localStorage.setItem(GUEST_BAG_KEY, JSON.stringify(nextBag));
      }
    },
    [bag, user]
  );

  const removeFromBag = useCallback(
    async (itemId: string) => {
      await updateBagQuantity(itemId, 0);
      showToast('Removed item from shopping bag');
    },
    [showToast, updateBagQuantity]
  );

  const clearBag = useCallback(async () => {
    const previous = [...bag];
    setBag([]);
    if (user && user.emailVerified) {
      for (const item of previous) {
        try {
          await deleteDoc(doc(db, `users/${user.uid}/bag`, item.id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/bag/${item.id}`);
        }
      }
    } else {
      window.localStorage.removeItem(GUEST_BAG_KEY);
    }
  }, [bag, user]);

  const toggleWishlist = useCallback(
    async (product: Product, colorName?: string) => {
      const exists = wishlistIds.includes(product.id);
      const nextIds = exists
        ? wishlistIds.filter((id) => id !== product.id)
        : [product.id, ...wishlistIds];
      setWishlistIds(nextIds);
      showToast(
        exists ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`
      );

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/wishlist/${product.id}`;
        try {
          if (exists) {
            await deleteDoc(doc(db, `users/${user.uid}/wishlist`, product.id));
          } else {
            await setDoc(doc(db, `users/${user.uid}/wishlist`, product.id), {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              selectedColor: colorName || product.colors[0].name,
              price: product.price,
              addedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      } else {
        window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(nextIds));
      }
    },
    [showToast, user, wishlistIds]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const notifyAfterSignIn = useCallback(
    async (
      firebaseUser: User,
      action: 'signin' | 'signup' = 'signin',
      googleAccessTokenOverride?: string | null
    ): Promise<SignInAlertSummary | null> => {
      try {
        const idToken = await firebaseUser.getIdToken();
        const res = await fetch('/api/auth/notify-signin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ action }),
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { sent?: boolean; alert?: SignInAlertSummary };
        let alert = data.alert || null;
        if (!alert) return null;

        // If server SMTP did not deliver the email alert and we hold a live Gmail token, send via Gmail API
        const activeGmailToken = googleAccessTokenOverride ?? getCachedWorkspaceAccessToken();
        if (
          alert.channel === 'email' &&
          alert.deliveryMode === 'unconfigured' &&
          activeGmailToken &&
          firebaseUser.email &&
          alert.subject &&
          alert.textContent
        ) {
          try {
            await sendGmailMessage(activeGmailToken, {
              to: firebaseUser.email,
              subject: alert.subject,
              textBody: alert.textContent,
              htmlBody: alert.htmlContent,
            });
            alert = {
              ...alert,
              deliveryMode: 'gmail_api',
              deliveryNote: `Security email sent directly via Gmail to ${firebaseUser.email}`,
            };
          } catch {
            // Keep honest SMTP notice if Gmail fallback is rejected
          }
        }

        // Do not retain bulky HTML body in React state beyond sending
        const compactAlert: SignInAlertSummary = {
          channel: alert.channel,
          target: alert.target,
          provider: alert.provider,
          action: alert.action,
          deliveryMode: alert.deliveryMode,
          deliveryNote: alert.deliveryNote,
          sentAtIso: alert.sentAtIso,
        };
        setLastSignInAlert(compactAlert);

        if (compactAlert.deliveryMode === 'smtp' || compactAlert.deliveryMode === 'gmail_api') {
          showToast(`Sign-in alert emailed to ${compactAlert.target}`);
        } else if (compactAlert.deliveryMode === 'twilio') {
          showToast(`Sign-in alert sent via SMS to ${compactAlert.target}`);
        } else if (compactAlert.deliveryMode === 'unconfigured') {
          showToast(
            compactAlert.channel === 'sms'
              ? 'Signed in. Add Twilio secrets to enable live SMS sign-in alerts.'
              : 'Signed in. Alert email could not be dispatched right now.'
          );
        }
        return compactAlert;
      } catch {
        return null;
      }
    },
    [showToast]
  );

  const connectWorkspaceGoogle = useCallback(async (): Promise<string | null> => {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken || null;
    if (token) {
      setCachedWorkspaceAccessToken(token);
      setWorkspaceAccessToken(token);
      showToast('Connected Google account with Gmail, Drive & Docs access');
    } else {
      showToast('Signed in with Google');
    }
    return token;
  }, [showToast]);

  const clearWorkspaceToken = useCallback(() => {
    clearCachedWorkspaceAccessToken();
    setWorkspaceAccessToken(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, basicGoogleProvider);
    showToast('Signed in with Google');
    if (result.user) {
      void notifyAfterSignIn(result.user, 'signin', null);
    }
  }, [notifyAfterSignIn, showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (!cred.user.emailVerified) {
        showToast('Signed in. Please verify your email address for cloud sync.');
      } else {
        showToast('Welcome back to Beau Rivage');
      }
      void notifyAfterSignIn(cred.user, 'signin');
    },
    [notifyAfterSignIn, showToast]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name.slice(0, 80) });
      await sendEmailVerification(cred.user).catch(() => undefined);
      showToast('Account created. Verification email sent.');
      void notifyAfterSignIn(cred.user, 'signup');
    },
    [notifyAfterSignIn, showToast]
  );

  const signOut = useCallback(async () => {
    clearCachedWorkspaceAccessToken();
    setWorkspaceAccessToken(null);
    setLastSignInAlert(null);
    await firebaseSignOut(auth);
    showToast('Signed out of Beau Rivage');
    navigate('/');
  }, [navigate, showToast]);

  const saveOrder = useCallback(
    async (order: CustomerOrder) => {
      const nextOrders = [order, ...orders];
      setOrders(nextOrders);
      if (order.emailReceipt) {
        const cached = readLocalJson<Record<string, EmailReceiptSummary>>(ORDER_EMAIL_CACHE_KEY, {});
        cached[order.id] = order.emailReceipt;
        window.localStorage.setItem(ORDER_EMAIL_CACHE_KEY, JSON.stringify(cached));
      }
      if (user && user.emailVerified) {
        const path = `users/${user.uid}/orders/${order.id}`;
        try {
          await setDoc(doc(db, `users/${user.uid}/orders`, order.id), {
            orderNumber: order.orderNumber,
            userId: user.uid,
            ...(order.customerEmail ? { customerEmail: order.customerEmail.slice(0, 120) } : {}),
            ...(order.paymentGateway ? { paymentGateway: order.paymentGateway } : {}),
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            paymentReference: order.paymentReference,
            orderStatus: 'confirmed',
            ...(order.shippingSpeed ? { shippingSpeed: order.shippingSpeed } : {}),
            ...(order.estimatedDeliveryDate
              ? { estimatedDeliveryDate: order.estimatedDeliveryDate.slice(0, 60) }
              : {}),
            ...(order.estimatedDeliveryLabel
              ? { estimatedDeliveryLabel: order.estimatedDeliveryLabel.slice(0, 80) }
              : {}),
            ...(order.dispatchByLabel
              ? { dispatchByLabel: order.dispatchByLabel.slice(0, 60) }
              : {}),
            ...(order.emailReceipt?.deliveryMode
              ? { emailDispatchMode: order.emailReceipt.deliveryMode }
              : {}),
            subtotal: order.subtotal,
            shipping: order.shipping,
            tax: order.tax,
            total: order.total,
            items: order.items,
            shippingAddress: order.shippingAddress,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        window.localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(nextOrders));
      }
    },
    [orders, user]
  );

  const updateOrderEmailReceipt = useCallback(
    (orderId: string, emailReceipt: EmailReceiptSummary) => {
      const cached = readLocalJson<Record<string, EmailReceiptSummary>>(ORDER_EMAIL_CACHE_KEY, {});
      cached[orderId] = emailReceipt;
      window.localStorage.setItem(ORDER_EMAIL_CACHE_KEY, JSON.stringify(cached));
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, emailReceipt } : o))
      );
    },
    []
  );

  const submitOrderReviews = useCallback(
    async (
      drafts: Omit<ProductReview, 'id' | 'createdAtIso'>[]
    ): Promise<ProductReview[]> => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers,
        body: JSON.stringify({ reviews: drafts }),
      });
      const data = await res.json();
      if (!res.ok || !data.saved) {
        throw new Error(data.error || 'Unable to submit review right now.');
      }
      const savedReviews = data.reviews as ProductReview[];

      if (user && user.emailVerified) {
        for (const rev of savedReviews) {
          const path = `users/${user.uid}/reviews/${rev.id}`;
          try {
            await setDoc(doc(db, `users/${user.uid}/reviews`, rev.id), {
              productId: rev.productId,
              productName: rev.productName,
              orderId: rev.orderId,
              orderNumber: rev.orderNumber,
              userId: user.uid,
              authorName: rev.authorName,
              rating: rev.rating,
              fitFeedback: rev.fitFeedback,
              headline: rev.headline,
              comment: rev.comment,
              craftsmanshipRating: rev.craftsmanshipRating,
              packagingRating: rev.packagingRating,
              deliveryRating: rev.deliveryRating,
              createdAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, path);
          }
        }
      }

      setReviews((prev) => {
        const next = [...savedReviews, ...prev];
        window.localStorage.setItem(REVIEWS_CACHE_KEY, JSON.stringify(next));
        return next;
      });
      showToast('Thank you — your review has been published');
      return savedReviews;
    },
    [showToast, user]
  );

  const saveAddress = useCallback(
    async (address: ShippingAddress & { label: string }) => {
      const id = `addr_${Date.now()}`;
      const record = { ...address, id, isDefault: savedAddresses.length === 0 };
      setSavedAddresses((prev) => [record, ...prev]);

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/addresses/${id}`;
        try {
          await setDoc(doc(db, `users/${user.uid}/addresses`, id), {
            label: address.label.slice(0, 40),
            fullName: address.fullName.slice(0, 80),
            phone: address.phone.slice(0, 20),
            line1: address.line1.slice(0, 160),
            ...(address.landmark?.trim()
              ? { landmark: address.landmark.trim().slice(0, 100) }
              : {}),
            city: address.city.slice(0, 60),
            state: address.state.slice(0, 60),
            postalCode: address.postalCode.slice(0, 16),
            isDefault: record.isDefault,
            updatedAt: serverTimestamp(),
          });
          showToast('Delivery address saved to your profile');
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    },
    [savedAddresses.length, showToast, user]
  );

  const updateStylePreference = useCallback(
    async (style: string, phone?: string) => {
      if (!user || !user.emailVerified) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          preferredStyle: style.slice(0, 60),
          ...(phone !== undefined ? { phone: phone.slice(0, 20) } : {}),
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev ? { ...prev, preferredStyle: style, phone: phone ?? prev.phone } : prev
        );
        showToast('Profile preferences updated');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [showToast, user]
  );

  return (
    <StoreContext.Provider
      value={{
        currentPath,
        currentSearch,
        navigate,
        postAuthRedirect,
        setPostAuthRedirect,
        theme,
        toggleTheme,
        currency,
        setCurrency,
        formatPrice,
        user,
        authReady,
        workspaceAccessToken,
        connectWorkspaceGoogle,
        clearWorkspaceToken,
        lastSignInAlert,
        notifyAfterSignIn,
        profile,
        bag,
        bagTotals,
        bagDrawerOpen,
        setBagDrawerOpen,
        wishlistIds,
        orders,
        reviews,
        savedAddresses,
        toastMessage,
        showToast,
        addToBag,
        updateBagQuantity,
        removeFromBag,
        clearBag,
        toggleWishlist,
        isWishlisted,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        saveOrder,
        updateOrderEmailReceipt,
        submitOrderReviews,
        saveAddress,
        updateStylePreference,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
