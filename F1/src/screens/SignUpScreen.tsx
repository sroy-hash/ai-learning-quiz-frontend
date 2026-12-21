import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';

export function SignUpScreen() {
  const { navigate, signup } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = signup(fullName, email, password);
    if (!res.ok) {
      setError(res.error ?? 'Please complete all required fields.');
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
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            Create your account
          </h1>
          <p className="font-body text-body-md text-on-surface text-pretty">
            Sign up to access your courses, quizzes, and AI tutor.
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
            <label htmlFor="full-name" className="font-label text-label-md text-on-surface">
              Full name
            </label>
            <input
              id="full-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Asha Kulkarni"
              className="w-full rounded border border-outline-variant bg-surface/75 text-on-surface px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="signup-email" className="font-label text-label-md text-on-surface">
              Work email
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded border border-outline-variant bg-surface/75 text-on-surface px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="signup-password" className="font-label text-label-md text-on-surface">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="signup-password"
                type={showPw ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded border border-outline-variant bg-surface/75 text-on-surface pl-gutter-md pr-10 py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Icon name={showPw ? 'visibility_off' : 'visibility'} className="text-title-md" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="mt-gutter-xs w-full inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Sign up
          </button>
        </form>

        <footer className="pt-gutter-md border-t border-outline-variant text-center">
          <p className="font-body text-body-sm text-on-surface-variant">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('login')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Log in
            </button>
          </p>
        </footer>
      </section>
    </AuthShell>
  );
}
