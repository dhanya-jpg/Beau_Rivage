import React, { useEffect, useId, useRef, useState } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { MessageSquare, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { auth } from '../lib/firebase';
import { isValidE164Phone, normalizePhoneToE164 } from '../utils/signInAlert';

declare global {
  interface Window {
    grecaptcha?: {
      reset: (widgetId?: number) => void;
    };
  }
}

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+49', label: 'Germany (+49)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+971', label: 'UAE (+971)' },
];

interface PhoneSignInFormProps {
  onSuccess: () => void;
  submitLabel?: string;
}

export function PhoneSignInForm({
  onSuccess,
  submitLabel = 'Verify Code & Sign In',
}: PhoneSignInFormProps) {
  const { notifyAfterSignIn, showToast, navigate } = useStore();
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [smsConsent, setSmsConsent] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaWidgetIdRef = useRef<number | null>(null);
  const rawId = useId();
  const recaptchaContainerId = `br-recaptcha-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const resetRecaptcha = async () => {
    const verifier = recaptchaRef.current;
    if (!verifier) return;
    try {
      const widgetId =
        recaptchaWidgetIdRef.current ?? (await verifier.render());
      recaptchaWidgetIdRef.current = widgetId;
      if (window.grecaptcha && typeof widgetId === 'number') {
        window.grecaptcha.reset(widgetId);
        return;
      }
    } catch {
      // Fall back to clearing verifier if widget cannot be reset
    }
    try {
      verifier.clear();
    } catch {
      // ignore cleanup failures
    }
    recaptchaRef.current = null;
    recaptchaWidgetIdRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore cleanup failures
        }
        recaptchaRef.current = null;
        recaptchaWidgetIdRef.current = null;
      }
    };
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const e164 = normalizePhoneToE164(phoneInput, countryCode);
    if (!isValidE164Phone(e164)) {
      setErrorMsg('Enter a valid mobile number including digits only (e.g., 9876543210).');
      return;
    }
    if (!smsConsent) {
      setErrorMsg('Please consent to receiving SMS verification and sign-in alert messages.');
      return;
    }

    setBusy(true);
    try {
      if (!recaptchaRef.current) {
        const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
          size: 'invisible',
          callback: () => {
            // reCAPTCHA solved; signInWithPhoneNumber proceeds
          },
          'expired-callback': () => {
            void resetRecaptcha();
          },
        });
        recaptchaRef.current = verifier;
        try {
          recaptchaWidgetIdRef.current = await verifier.render();
        } catch {
          recaptchaWidgetIdRef.current = null;
        }
      }
      const result = await signInWithPhoneNumber(auth, e164, recaptchaRef.current);
      setConfirmation(result);
      showToast(`Verification SMS sent to ${e164}`);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Phone (SMS) sign-in is not enabled yet in Firebase Console → Authentication → Sign-in method. Enable Phone and configure an SMS region policy.'
        );
      } else if (code === 'auth/billing-not-enabled') {
        setErrorMsg(
          'Firebase Phone SMS requires billing enabled on the project (or add test phone numbers in Firebase Console).'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMsg(
          'This domain is not authorized for Phone Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains (note: localhost is not supported).'
        );
      } else if (code === 'auth/invalid-phone-number') {
        setErrorMsg('The phone number format is invalid. Double-check the country code and digits.');
      } else if (code === 'auth/captcha-check-failed') {
        setErrorMsg('reCAPTCHA verification failed. Please retry sending the SMS code.');
      } else if (code === 'auth/quota-exceeded' || code === 'auth/too-many-requests') {
        setErrorMsg('SMS quota or attempt limit reached. Please wait a moment and try again.');
      } else {
        setErrorMsg(err?.message || 'Could not send verification SMS right now.');
      }
      await resetRecaptcha();
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setErrorMsg(null);
    const cleanOtp = otpCode.trim().replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMsg('Enter the 6-digit verification code sent via SMS.');
      return;
    }

    setBusy(true);
    try {
      const cred = await confirmation.confirm(cleanOtp);
      showToast('Phone verified — signed in to Beau Rivage');
      void notifyAfterSignIn(cred.user, 'signin');
      onSuccess();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/invalid-verification-code') {
        setErrorMsg('Incorrect verification code. Please check your SMS and retry.');
      } else if (code === 'auth/code-expired') {
        setErrorMsg('That OTP has expired. Request a fresh verification code.');
      } else {
        setErrorMsg(err?.message || 'Unable to verify code right now.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div id={recaptchaContainerId} />

      {!confirmation ? (
        <form onSubmit={handleSendOtp} autoComplete="off" className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="br-phone-cc"
              className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-primary)]"
            >
              Mobile Number (SMS Sign-In &amp; Security Alert)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <select
                id="br-phone-cc"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                aria-label="Country calling code"
                className="sm:col-span-5 px-3 py-3 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                id="br-phone-number"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="98765 43210"
                className="sm:col-span-7 px-3.5 py-3 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none font-mono-tabular"
              />
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)] flex items-start gap-2 leading-relaxed">
            <MessageSquare className="w-3.5 h-3.5 text-[var(--accent-cognac)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              We send a 6-digit SMS code to verify your phone. Standard message and data rates may apply. Upon sign-in, security alerts are routed automatically via SMS instead of email.
            </span>
          </p>

          <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer leading-relaxed">
            <input
              type="checkbox"
              checked={smsConsent}
              onChange={(e) => setSmsConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
            />
            <span>
              I agree to the{' '}
              <button type="button" onClick={() => navigate('/terms')} className="underline text-[var(--accent-cognac)]">
                Terms
              </button>{' '}
              and{' '}
              <button type="button" onClick={() => navigate('/privacy')} className="underline text-[var(--accent-cognac)]">
                Privacy Policy
              </button>{' '}
              and consent to receiving one-time SMS codes and sign-in security alerts at this number.
            </span>
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)] leading-relaxed"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
          >
            {busy ? 'Sending SMS Code...' : 'Send SMS Verification Code'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} autoComplete="off" className="space-y-4">
          <div className="p-3.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-cognac)] shrink-0" />
            <span>
              Code dispatched to <strong className="font-mono-tabular">{normalizePhoneToE164(phoneInput, countryCode)}</strong>
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="br-phone-otp"
              className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-primary)]"
            >
              6-Digit Verification Code
            </label>
            <input
              id="br-phone-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="w-full px-3.5 py-3 text-base tracking-[0.35em] text-center font-mono-tabular bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)] focus:border-[var(--accent-cognac)] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)] leading-relaxed"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setConfirmation(null);
                setOtpCode('');
                setErrorMsg(null);
              }}
              className="py-3 border border-[var(--border-hairline)] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[var(--bg-surface)] transition-colors"
            >
              Change Number
            </button>
            <button
              type="submit"
              disabled={busy}
              className="sm:col-span-2 py-3 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
            >
              {busy ? 'Verifying...' : submitLabel}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
