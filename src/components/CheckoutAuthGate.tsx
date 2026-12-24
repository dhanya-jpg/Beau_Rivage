import React, { useState } from 'react';
import { Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PhoneSignInForm } from './PhoneSignInForm';

export function CheckoutAuthGate() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, navigate } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup' | 'phone'>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogle = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setErrorMsg(
          'This domain is not authorized for Google Sign-In yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.'
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Your browser blocked the Google Sign-In pop-up. Please allow pop-ups and try again.');
      } else if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Google Sign-In was closed before finishing. Please try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMsg('Google Sign-In is not enabled in Firebase Console → Authentication → Sign-in method.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Google sign-in was cancelled.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Enter your email address and password to continue.');
      return;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setErrorMsg('Enter your full name to create your account.');
      return;
    }
    if (mode === 'signup' && !consentAccepted) {
      setErrorMsg('Please agree to the Privacy Policy and Terms & Conditions to create your account.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(fullName.trim(), email.trim(), password);
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Email/Password sign-in is disabled in Firebase Console. Please click "Continue with Google" above to sign in immediately and proceed to address & payment.'
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrorMsg('Incorrect email or password. Verify credentials and try again.');
      } else {
        setErrorMsg(err?.message || 'Authentication failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Account Required Before Purchase"
      className="bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden"
    >
      <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] px-6 sm:px-8 py-6 border-b border-[var(--header-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#C69D58]">
            Step 1 of 3 · Member Verification Required
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium mt-1">
            Sign In or Create Account Before Buying
          </h2>
          <p className="text-xs text-[#CFC4B4] mt-1">
            We require a verified account to link your delivery address, dispatch your order confirmation &amp; delivery-date email, and protect payment settlement.
          </p>
        </div>
        <UserCheck className="w-7 h-7 text-[#C69D58] shrink-0 hidden sm:block" />
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        <GoogleSignInButton
          label="Sign in with Google to Checkout"
          disabled={submitting}
          onClick={handleGoogle}
          className="w-full"
        />

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <div className="h-px flex-1 bg-[var(--border-hairline)]" />
          <span className="uppercase tracking-[0.14em]">or sign up / sign in with email</span>
          <div className="h-px flex-1 bg-[var(--border-hairline)]" />
        </div>

        <div className="grid grid-cols-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
              mode === 'signup'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
              mode === 'signin'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('phone');
              setErrorMsg(null);
            }}
            className={`py-2 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
              mode === 'phone'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Phone SMS
          </button>
        </div>

        {mode === 'phone' ? (
          <PhoneSignInForm
            onSuccess={() => undefined}
            submitLabel="Verify & Continue to Address"
          />
        ) : (
        <form autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label htmlFor="chk-auth-name" className="block text-[11px] font-semibold tracking-[0.14em] uppercase">
                Full Name
              </label>
              <input
                id="chk-auth-name"
                type="text"
                autoComplete="off"
                readOnly={!unlocked}
                onFocus={() => setUnlocked(true)}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-3 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="chk-auth-email" className="block text-[11px] font-semibold tracking-[0.14em] uppercase">
              Email Address (For Order &amp; Review Mail)
            </label>
            <input
              id="chk-auth-email"
              type="email"
              autoComplete="off"
              readOnly={!unlocked}
              onFocus={() => setUnlocked(true)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full px-3.5 py-3 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="chk-auth-pass" className="block text-[11px] font-semibold tracking-[0.14em] uppercase">
              Password
            </label>
            <input
              id="chk-auth-pass"
              type="password"
              autoComplete="new-password"
              readOnly={!unlocked}
              onFocus={() => setUnlocked(true)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-3 text-sm bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
            />
          </div>

          {mode === 'signup' && (
            <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer leading-relaxed">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent-cognac)] shrink-0"
              />
              <span>
                I agree to the{' '}
                <button type="button" onClick={() => navigate('/terms')} className="underline text-[var(--accent-cognac)]">
                  Terms &amp; Conditions
                </button>{' '}
                and{' '}
                <button type="button" onClick={() => navigate('/privacy')} className="underline text-[var(--accent-cognac)]">
                  Privacy Policy
                </button>
                .
              </span>
            </label>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)]"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
          >
            {submitting
              ? 'Verifying...'
              : mode === 'signup'
                ? 'Create Account & Continue to Address'
                : 'Sign In & Continue to Address'}
          </button>
        </form>
        )}

        <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Zero-autofill protected session
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-cognac)]" /> Bag preserved
          </span>
        </div>
      </div>
    </section>
  );
}
