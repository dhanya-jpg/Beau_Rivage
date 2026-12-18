import React, { useState } from 'react';
import { Lock, LogOut, MapPin, Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STYLE_EDIT_OPTIONS } from './EditorialAndCarePages';

export function AuthPage() {
  const { user, signInWithGoogle, signInWithEmail, signUpWithEmail, navigate } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [unlockedFields, setUnlockedFields] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (user) {
    return (
      <main className="max-w-xl mx-auto px-4 sm:px-8 py-16 text-center space-y-6">
        <div className="border border-[#E6E2DA] bg-white p-8 space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Authenticated Session</p>
          <h1 className="font-display text-3xl font-medium text-[#141413]">
            Signed in as {user.displayName || user.email}
          </h1>
          <p className="text-sm text-[#5C5852]">
            Your Beau Rivage session is permanently persisted in your browser and synced with Firebase.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#6B1D2F] transition-colors"
            >
              Manage Profile
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 border border-[#141413] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#F2EFE9] transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate('/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter your email address and password.');
      return;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(cleanEmail, password);
      } else {
        await signUpWithEmail(fullName.trim(), cleanEmail, password);
      }
      navigate('/account');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Email/Password sign-in is not yet enabled in Firebase Console -> Authentication -> Sign-in method. Use "Continue with Google" below for instant access.'
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrorMsg('Incorrect email or password. Please verify and try again.');
      } else {
        setErrorMsg(err?.message || 'Unable to authenticate right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <div className="max-w-lg mx-auto bg-white border border-[#E6E2DA] p-8 sm:p-10 space-y-8">
        <div className="space-y-2 text-center">
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Maison Membership</p>
          <h1 className="font-display text-4xl font-medium text-[#141413]">
            {mode === 'signin' ? 'Sign In to Beau Rivage' : 'Create Your Account'}
          </h1>
          <p className="text-sm text-[#5C5852]">
            Permanent authorized session · Saved bag, wishlist, and order receipts
          </p>
        </div>

        {/* Google Sign-In Primary Option */}
        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleSignIn}
          className="w-full py-3.5 px-5 border border-[#141413] bg-[#FAF9F6] hover:bg-[#141413] hover:text-[#FAF9F6] transition-colors flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.14em] uppercase disabled:opacity-60"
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
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-4 text-xs text-[#5C5852]">
          <div className="h-px flex-1 bg-[#E6E2DA]" />
          <span className="uppercase tracking-[0.14em]">or enter credentials manually</span>
          <div className="h-px flex-1 bg-[#E6E2DA]" />
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border border-[#E6E2DA] bg-[#F2EFE9] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
              mode === 'signin' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#5C5852]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
              mode === 'signup' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#5C5852]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Zero-Autofill Credentials Form */}
        <form autoComplete="off" onSubmit={handleEmailSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label
                htmlFor="br-auth-name"
                className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#141413]"
              >
                Full Name
              </label>
              <input
                id="br-auth-name"
                name="br_manual_name"
                type="text"
                autoComplete="off"
                data-lpignore="true"
                readOnly={!unlockedFields}
                onFocus={() => setUnlockedFields(true)}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-3 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="br-auth-email"
              className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#141413]"
            >
              Email Address
            </label>
            <input
              id="br-auth-email"
              name="br_manual_email"
              type="email"
              autoComplete="off"
              data-lpignore="true"
              readOnly={!unlockedFields}
              onFocus={() => setUnlockedFields(true)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full px-3.5 py-3 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="br-auth-password"
              className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#141413]"
            >
              Password
            </label>
            <input
              id="br-auth-password"
              name="br_manual_secret"
              type="password"
              autoComplete="new-password"
              data-lpignore="true"
              readOnly={!unlockedFields}
              onFocus={() => setUnlockedFields(true)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-3 text-sm bg-white border border-[#E6E2DA] focus:border-[#6B1D2F] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 border border-[#6B1D2F] bg-[#6B1D2F]/5 text-xs text-[#6B1D2F] leading-relaxed"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#6B1D2F] text-[#FAF9F6] hover:bg-[#141413] transition-colors text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
          >
            {submitting
              ? 'Authenticating...'
              : mode === 'signin'
                ? 'Sign In Permanently'
                : 'Create Permanent Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6E2DA] flex items-start gap-2.5 text-xs text-[#5C5852]">
          <Lock className="w-4 h-4 text-[#141413] shrink-0 mt-0.5" />
          <p>
            Browser autofill is intentionally disabled on this page. Once authorized, your session stays signed in permanently until you choose to sign out.
          </p>
        </div>
      </div>
    </main>
  );
}

export function AccountPage() {
  const {
    user,
    profile,
    orders,
    savedAddresses,
    signOut,
    updateStylePreference,
    saveAddress,
    navigate,
  } = useStore();

  const [preferredStyle, setPreferredStyle] = useState(
    profile?.preferredStyle || 'quiet-luxury'
  );
  const [phone, setPhone] = useState(profile?.phone || '');
  const [addrLabel, setAddrLabel] = useState('Residence');
  const [fullName, setFullName] = useState(profile?.displayName || '');
  const [addrPhone, setAddrPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');

  if (!user) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center space-y-5">
        <div className="border border-[#E6E2DA] bg-white p-10 space-y-4">
          <UserIcon className="w-9 h-9 mx-auto text-[#5C5852]" strokeWidth={1.3} />
          <h1 className="font-display text-3xl font-medium">Sign in to view your account</h1>
          <p className="text-sm text-[#5C5852]">
            Access your saved addresses, style profile, and order receipts.
          </p>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="px-7 py-3 bg-[#6B1D2F] text-[#FAF9F6] text-xs font-semibold tracking-[0.14em] uppercase"
          >
            Sign In / Create Account
          </button>
        </div>
      </main>
    );
  }

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStylePreference(preferredStyle, phone);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !addrPhone.trim() || !line1.trim() || !city.trim() || !stateName.trim() || !postalCode.trim()) {
      return;
    }
    await saveAddress({
      label: addrLabel,
      fullName: fullName.trim(),
      phone: addrPhone.trim(),
      line1: line1.trim(),
      city: city.trim(),
      state: stateName.trim(),
      postalCode: postalCode.trim(),
    });
    setLine1('');
    setCity('');
    setStateName('');
    setPostalCode('');
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Beau Rivage Client</p>
          <h1 className="font-display text-4xl font-medium text-[#141413]">
            {profile?.displayName || user.displayName || 'Member Profile'}
          </h1>
          <p className="text-sm text-[#5C5852]">
            {user.email} · {user.emailVerified ? 'Verified Firebase Account' : 'Email verification pending'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="px-4 py-2.5 border border-[#141413] text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2"
          >
            <Package className="w-3.5 h-3.5" />
            <span>Orders ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="px-4 py-2.5 bg-[#141413] text-[#FAF9F6] hover:bg-[#6B1D2F] transition-colors text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Style Preferences */}
        <section className="lg:col-span-5 bg-white border border-[#E6E2DA] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-medium">Fashion Preferences</h2>
          </div>

          <form onSubmit={handleSavePrefs} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="pref-style"
                className="block text-[11px] font-semibold tracking-[0.14em] uppercase"
              >
                Preferred Fashion Edit
              </label>
              <select
                id="pref-style"
                value={preferredStyle}
                onChange={(e) => setPreferredStyle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2DA] bg-white"
              >
                {STYLE_EDIT_OPTIONS.map((opt) => (
                  <option key={opt.slug} value={opt.slug}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pref-phone"
                className="block text-[11px] font-semibold tracking-[0.14em] uppercase"
              >
                Concierge Phone
              </label>
              <input
                id="pref-phone"
                type="tel"
                autoComplete="off"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2DA] bg-white"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-[#141413] text-[#FAF9F6] hover:bg-[#6B1D2F] transition-colors text-xs font-medium tracking-[0.14em] uppercase"
            >
              Save Preferences
            </button>
          </form>
        </section>

        {/* Saved Addresses */}
        <section className="lg:col-span-7 bg-white border border-[#E6E2DA] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-medium">Delivery Addresses</h2>
          </div>

          {savedAddresses.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedAddresses.map((addr) => (
                <div key={addr.id} className="border border-[#E6E2DA] p-4 space-y-1 text-sm">
                  <p className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[#6B1D2F]">
                    {addr.label}
                  </p>
                  <p className="font-medium text-[#141413]">{addr.fullName}</p>
                  <p className="text-[#5C5852]">{addr.line1}</p>
                  <p className="text-[#5C5852]">
                    {addr.city}, {addr.state} {addr.postalCode}
                  </p>
                  <p className="text-xs text-[#5C5852] font-mono-tabular">{addr.phone}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddAddress} autoComplete="off" className="space-y-4 pt-4 border-t border-[#E6E2DA]">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase">Add New Address</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                autoComplete="off"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home / Studio)"
                className="px-3 py-2.5 text-sm border border-[#E6E2DA]"
              />
              <input
                type="text"
                autoComplete="off"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Recipient Name"
                className="px-3 py-2.5 text-sm border border-[#E6E2DA]"
              />
              <input
                type="tel"
                autoComplete="off"
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="Phone Number"
                className="px-3 py-2.5 text-sm border border-[#E6E2DA]"
              />
            </div>
            <input
              type="text"
              autoComplete="off"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="Street address, apartment, landmark"
              className="w-full px-3 py-2.5 text-sm border border-[#E6E2DA]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                autoComplete="off"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2.5 text-sm border border-[#E6E2DA]"
              />
              <input
                type="text"
                autoComplete="off"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="px-3 py-2.5 text-sm border border-[#E6E2DA]"
              />
              <input
                type="text"
                autoComplete="off"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="PIN / Postal Code"
                className="px-3 py-2.5 text-sm border border-[#E6E2DA]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#6B1D2F] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase"
            >
              Save Delivery Address
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
