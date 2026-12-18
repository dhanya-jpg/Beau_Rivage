import React, { useState } from 'react';
import { Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CheckoutAuthGate() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogle = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in was cancelled.');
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
        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogle}
          className="w-full py-3.5 px-5 border border-[var(--text-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-inverted)] hover:text-[var(--text-inverted)] transition-colors flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.14em] uppercase disabled:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.6 2.8C6.1 7.2 8.8 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.2 14.8c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.6-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.9-2.2-6.8-5.1l-3.6 2.8C3.5 21.4 7.4 24 12 24z"
            />
          </svg>
          <span>Continue with Google to Checkout</span>
        </button>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <div className="h-px flex-1 bg-[var(--border-hairline)]" />
          <span className="uppercase tracking-[0.14em]">or sign up / sign in with email</span>
          <div className="h-px flex-1 bg-[var(--border-hairline)]" />
        </div>

        <div className="grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
              mode === 'signup'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
              mode === 'signin'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Sign In
          </button>
        </div>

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
