import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  OPEN_COOKIE_PREFS_EVENT,
  createCookieConsent,
  readStoredCookieConsent,
  saveStoredCookieConsent,
  type CookieConsentState,
} from '../utils/cookieConsent';

export function CookieConsent() {
  const { navigate, showToast } = useStore();
  const [consent, setConsent] = useState<CookieConsentState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [draftPreferences, setDraftPreferences] = useState(true);
  const [draftAnalytics, setDraftAnalytics] = useState(false);

  useEffect(() => {
    const existing = readStoredCookieConsent();
    setConsent(existing);
    if (existing) {
      setDraftPreferences(existing.preferences);
      setDraftAnalytics(existing.analytics);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      const current = readStoredCookieConsent();
      setDraftPreferences(current ? current.preferences : true);
      setDraftAnalytics(current ? current.analytics : false);
      setModalOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_PREFS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_PREFS_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const commitConsent = (preferences: boolean, analytics: boolean, toastText: string) => {
    const next = createCookieConsent(preferences, analytics);
    saveStoredCookieConsent(next);
    setConsent(next);
    setDraftPreferences(next.preferences);
    setDraftAnalytics(next.analytics);
    setModalOpen(false);
    showToast(toastText);
  };

  if (!hydrated) return null;

  return (
    <>
      {!consent && !modalOpen && (
        <section
          role="region"
          aria-label="Cookie and storage consent"
          className="fixed bottom-0 inset-x-0 z-[75] bg-[var(--bg-espresso)] text-[#FBF8F3] border-t border-[#C69D58]/50 shadow-2xl"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-2.5 max-w-3xl">
              <Cookie className="w-4 h-4 sm:w-5 sm:h-5 text-[#C69D58] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5 text-[11px] sm:text-xs leading-relaxed text-[#E4DACB]">
                <p className="font-semibold tracking-[0.1em] uppercase text-[#FBF8F3]">
                  Your Privacy &amp; Storage Choices
                </p>
                <p>
                  Essential storage powers your bag &amp; sign-in; preferences save theme/currency; analytics is off unless enabled. See{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/cookies')}
                    className="underline text-[#D4AD6A] hover:text-[#FBF8F3]"
                  >
                    Cookie Policy
                  </button>{' '}
                  &amp;{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/privacy')}
                    className="underline text-[#D4AD6A] hover:text-[#FBF8F3]"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="col-span-2 sm:col-auto px-3.5 py-2 sm:py-2.5 border border-[#C69D58]/60 text-[#FBF8F3] hover:bg-[#FBF8F3]/10 transition-colors text-[11px] sm:text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center justify-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Manage Preferences</span>
              </button>
              <button
                type="button"
                onClick={() => commitConsent(false, false, 'Saved: Essential cookies & storage only')}
                className="px-3.5 py-2 sm:py-2.5 border border-[#E4DACB]/60 text-[#FBF8F3] hover:bg-[#FBF8F3]/10 transition-colors text-[11px] sm:text-xs font-medium tracking-[0.08em] uppercase"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => commitConsent(true, true, 'Saved: All cookie & storage preferences accepted')}
                className="px-4 py-2 sm:py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase"
              >
                Accept All
              </button>
            </div>
          </div>
        </section>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[98] flex items-center justify-center p-4 bg-[#0B0807]/75 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-prefs-title"
            className="w-full max-w-xl bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden my-auto"
          >
            <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] px-6 py-4 border-b border-[var(--header-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C69D58]" aria-hidden="true" />
                <h2 id="cookie-prefs-title" className="text-xs font-semibold tracking-[0.16em] uppercase">
                  Cookie &amp; Local Storage Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close cookie preferences"
                className="text-[#D8CEC0] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Choose which categories of browser storage Beau Rivage may use. This site does not load hidden third-party advertising trackers or marketing pixels. You can change these choices anytime from the footer.
              </p>

              <div className="space-y-3">
                <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Strictly Necessary
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Required for sign-in sessions, shopping bag, wishlist, guest orders, and saving your consent choice (<code className="font-mono-tabular">br_cookie_consent_v1</code>).
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-cognac)] whitespace-nowrap pt-0.5">
                    Always On
                  </span>
                </div>

                <label className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-card)] flex items-start justify-between gap-4 cursor-pointer">
                  <div className="space-y-1">
                    <span className="block text-sm font-semibold text-[var(--text-primary)]">
                      Preferences (Theme &amp; Currency)
                    </span>
                    <span className="block text-xs text-[var(--text-secondary)] leading-relaxed">
                      Remembers your light/dark display theme (<code className="font-mono-tabular">br_theme</code>) and preferred price display currency (<code className="font-mono-tabular">br_currency</code>) between visits.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftPreferences}
                    onChange={(e) => setDraftPreferences(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
                  />
                </label>

                <label className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-card)] flex items-start justify-between gap-4 cursor-pointer">
                  <div className="space-y-1">
                    <span className="block text-sm font-semibold text-[var(--text-primary)]">
                      Optional Analytics
                    </span>
                    <span className="block text-xs text-[var(--text-secondary)] leading-relaxed">
                      Off by default. Reserved solely for privacy-respecting, aggregate performance metrics if enabled in future updates. No ad-network tracking is loaded.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftAnalytics}
                    onChange={(e) => setDraftAnalytics(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
                  />
                </label>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    navigate('/cookies');
                  }}
                  className="text-xs underline text-[var(--accent-cognac)] hover:text-[var(--text-primary)]"
                >
                  Read full Cookie Policy
                </button>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => commitConsent(false, false, 'Saved: Essential cookies & storage only')}
                    className="px-4 py-2.5 border border-[var(--border-hairline)] text-xs font-medium uppercase tracking-[0.1em] hover:bg-[var(--bg-surface)]"
                  >
                    Essential Only
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      commitConsent(draftPreferences, draftAnalytics, 'Cookie & storage preferences saved')
                    }
                    className="px-5 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] text-xs font-semibold uppercase tracking-[0.1em]"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
