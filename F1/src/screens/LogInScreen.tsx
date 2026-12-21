import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';

export function LogInScreen() {
  const { navigate, login, showToast } = useApp();
  const [email, setEmail] = useState('sana@meridian.io');
  const [password, setPassword] = useState('password123');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotMode) {
      if (!email.includes('@')) {
        setError('Enter a valid work email address.');
        return;
      }
      setError('');
      showToast(`Password reset link sent to ${email}.`);
      setForgotMode(false);
      return;
    }

    const res = login(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Unable to log in.');
      return;
    }
    setError('');
  };

  return (
    <AuthShell
      onLogoClick={() => navigate('landing')}
      backLabel="Back to Main page"
      onBack={() => navigate('landing')}
      watermark
    >
      <section className="w-full bg-surface-container-lowest/70 backdrop-blur-[2px] border border-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
        <div className="flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              {forgotMode ? 'Reset your password' : 'Welcome back'}
            </h1>
            <p className="font-body text-body-md text-on-surface text-pretty">
              {forgotMode
                ? 'Enter your work email and we will send password reset instructions.'
                : 'Log in to access your courses, quizzes, and AI tutor.'}
            </p>
          </header>

          {error && (
            <div
              role="alert"
              className="rounded bg-error-container text-on-error-container p-gutter-md flex items-start gap-gutter-sm"
            >
              <Icon name="error" className="text-title-md shrink-0" />
              <p className="font-body text-body-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="login-email" className="font-label text-label-md text-on-surface">
                Work email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded border border-outline-variant bg-surface/75 text-on-surface px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            {!forgotMode && (
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <label
                    htmlFor="login-password"
                    className="font-label text-label-md text-on-surface"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setError('');
                    }}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded border border-outline-variant bg-surface/75 text-on-surface pl-gutter-md pr-10 py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Icon
                      name={showPw ? 'visibility_off' : 'visibility'}
                      className="text-title-md"
                    />
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="mt-gutter-xs w-full inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {forgotMode ? 'Send reset link' : 'Log in'}
            </button>

            {forgotMode && (
              <button
                type="button"
                onClick={() => setForgotMode(false)}
                className="w-full text-center font-label text-label-md text-on-surface-variant hover:text-primary"
              >
                Back to log in
              </button>
            )}
          </form>

          <footer className="pt-gutter-md border-t border-outline-variant text-center">
            <p className="font-body text-body-sm text-on-surface-variant">
              New to Meridian Learn?{' '}
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="font-label text-label-md text-primary hover:underline"
              >
                Sign up
              </button>
            </p>
          </footer>
        </div>
      </section>
    </AuthShell>
  );
}
