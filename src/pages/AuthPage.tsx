import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useAppState } from '../context/AppStateContext';
import { AUTH_SHIELD_IMAGE_URL } from '../data/seedData';

export const AuthPage: React.FC = () => {
  const { navigate, updateSettings } = useAppState();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: boolean; email?: boolean; password?: boolean }>({});

  const isSignup = authMode === 'signup';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const nextErrors: { fullName?: boolean; email?: boolean; password?: boolean } = {};
    if (!email.trim().includes('@')) nextErrors.email = true;
    if (password.length < 8) nextErrors.password = true;
    if (isSignup && fullName.trim().length < 2) nextErrors.fullName = true;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const body = isSignup
        ? { name: fullName, email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }

      updateSettings({
        fullName: data.user?.name || email.split('@')[0],
        email: data.user?.email || email.trim(),
      });
      navigate('dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface font-body antialiased">
      {/* Left Split: Cybersecurity Illustration & Privacy Messaging */}
      <div className="lg:col-span-6 bg-surface-dim border-b lg:border-b-0 lg:border-r border-outline-variant p-8 lg:p-12 flex flex-col justify-between gap-8">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-3 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded"
        >
          <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              shield_lock
            </span>
          </div>
          <span className="font-headline text-title-lg text-on-surface">CyberRaksha</span>
        </button>

        <div className="max-w-lg mx-auto w-full flex flex-col gap-6">
          <div className="rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest shadow-sm relative w-full h-72 sm:h-84">
            <SafeImage
              src={AUTH_SHIELD_IMAGE_URL}
              alt="CyberRaksha digital raksha squad shield"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                display: 'block',
                borderRadius: 'inherit',
              }}
              fallbackTitle="CyberRaksha Shield Architecture"
              fallbackIcon="shield_lock"
            />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-lg text-on-surface">
              Decode the Threat. Understand the Risk.
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Access your Scam Journey workspace, saved incident cases, and multilingual analysis
              history in one private dashboard.
            </p>
          </div>
        </div>

        <div className="bg-surface-container border border-outline-variant rounded-md p-4 flex items-start gap-3">
          <span className="material-symbols-outlined text-secondary shrink-0" aria-hidden="true">
            lock
          </span>
          <p className="font-body text-body-sm text-on-surface-variant">
            Privacy commitment: CyberRaksha never asks for banking PINs, OTPs, or financial
            passwords. Stored analyses remain under your direct control.
          </p>
        </div>
      </div>

      {/* Right Split: Login & Sign Up Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 p-1 rounded bg-surface-container-low border border-outline-variant gap-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={!isSignup}
              onClick={() => {
                setAuthMode('login');
                setErrors({});
                setServerError(null);
              }}
              className={
                !isSignup
                  ? 'px-4 py-2 rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg transition-colors duration-state-change'
                  : 'px-4 py-2 rounded-sm text-on-surface-variant font-label text-label-lg hover:text-on-surface transition-colors duration-state-change'
              }
            >
              Login
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={isSignup}
              onClick={() => {
                setAuthMode('signup');
                setErrors({});
                setServerError(null);
              }}
              className={
                isSignup
                  ? 'px-4 py-2 rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg transition-colors duration-state-change'
                  : 'px-4 py-2 rounded-sm text-on-surface-variant font-label text-label-lg hover:text-on-surface transition-colors duration-state-change'
              }
            >
              Sign Up
            </button>
          </div>

          <div role="tabpanel" className="flex flex-col gap-5">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                {isSignup ? 'Create your account' : 'Welcome back'}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {isSignup
                  ? 'Set up a private workspace for scam analysis and case tracking.'
                  : 'Sign in to continue to your CyberRaksha safety workspace.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {serverError && (
                <div
                  role="alert"
                  className="rounded p-3 bg-error-container border border-danger text-body-sm text-on-error-container font-medium"
                >
                  {serverError}
                </div>
              )}

              {isSignup && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Full name</span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
                  />
                  {errors.fullName && (
                    <span role="alert" className="font-body text-body-sm text-error">
                      Please enter your full name.
                    </span>
                  )}
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Email address</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-outline pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    inputMode="email"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
                  />
                </div>
                {errors.email && (
                  <span role="alert" className="font-body text-body-sm text-error">
                    Enter a valid email address (e.g. name@domain.com).
                  </span>
                )}
              </label>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="password-input" className="font-label text-label-md text-on-surface">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotNotice(true)}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-outline pointer-events-none"
                    aria-hidden="true"
                  >
                    key
                  </span>
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter password (min 8 characters)"
                    className="w-full pl-10 pr-11 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 text-outline hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {errors.password && (
                  <span role="alert" className="font-body text-body-sm text-error">
                    Password must be at least 8 characters long.
                  </span>
                )}
              </div>

              {forgotNotice && (
                <div className="rounded p-3 bg-surface-container-high border border-secondary text-body-sm text-secondary">
                  Workspace notice: Password reset emails are disabled in local workspace mode. Use
                  any 8+ character password to sign in.
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors duration-state-change disabled:opacity-60"
              >
                <span>{isLoading ? 'Processing...' : isSignup ? 'Create Account' : 'Sign In to Workspace'}</span>
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-outline-variant" />
              <span className="shrink mx-3 font-label text-label-sm text-outline">OR</span>
              <div className="flex-grow border-t border-outline-variant" />
            </div>

            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-2.5 rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:border-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg text-primary" aria-hidden="true">
                account_circle
              </span>
              <span>Continue as Guest / Demo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
