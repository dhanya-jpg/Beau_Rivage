export const COOKIE_CONSENT_STORAGE_KEY = 'br_cookie_consent_v1';
export const OPEN_COOKIE_PREFS_EVENT = 'br:open-cookie-prefs';

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAtIso: string;
  version: 1;
}

export function createCookieConsent(
  preferences: boolean,
  analytics: boolean,
  now: Date = new Date()
): CookieConsentState {
  return {
    essential: true,
    preferences: Boolean(preferences),
    analytics: Boolean(analytics),
    decidedAtIso: now.toISOString(),
    version: 1,
  };
}

export function parseCookieConsent(raw: string | null | undefined): CookieConsentState | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (
      parsed &&
      parsed.version === 1 &&
      typeof parsed.preferences === 'boolean' &&
      typeof parsed.analytics === 'boolean' &&
      typeof parsed.decidedAtIso === 'string' &&
      parsed.decidedAtIso.length > 0
    ) {
      return {
        essential: true,
        preferences: parsed.preferences,
        analytics: parsed.analytics,
        decidedAtIso: parsed.decidedAtIso,
        version: 1,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function readStoredCookieConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    return parseCookieConsent(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveStoredCookieConsent(consent: CookieConsentState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // ignore storage quota or privacy-mode failures
  }
}

export function openCookiePreferencesModal(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_PREFS_EVENT));
}
