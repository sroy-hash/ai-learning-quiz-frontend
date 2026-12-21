import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';

export function AcceptInvitationScreen() {
  const { data, selectedInviteToken, navigate, acceptInvite } = useApp();
  const invite =
    data.invitations.find((i) => i.token === selectedInviteToken) ?? data.invitations[0];

  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = acceptInvite(invite?.token ?? 'ravi-learner-2026', fullName, password);
    if (!res.ok) {
      setError(res.error ?? 'Please enter your full name and an 8-character password.');
      return;
    }
    setError('');
  };

  const roleLabel = invite
    ? invite.role.charAt(0).toUpperCase() + invite.role.slice(1)
    : 'Learner';

  return (
    <AuthShell
      onLogoClick={() => navigate('landing')}
      backLabel="Back to Main page"
      onBack={() => navigate('landing')}
      watermark={false}
    >
      <section className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        {/* Invitation Context Pill */}
        <div className="rounded bg-surface-container-low border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary font-label text-label-md shrink-0">
              {invite?.orgInitials ?? 'NC'}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-surface truncate">
                {invite?.orgName ?? 'Nisum consulting pvt ltd'}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant truncate">
                {invite?.email ?? 'ravi@acme.ai'}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center shrink-0 rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm">
            {roleLabel}
          </span>
        </div>

        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            Accept your invitation
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Enter your name and choose a password to join{' '}
            {invite?.orgName ?? 'Nisum consulting pvt ltd'} on Meridian Learn.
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
            <label htmlFor="invite-name" className="font-label text-label-md text-on-surface">
              Full name
            </label>
            <input
              id="invite-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ravi Sharma"
              className="w-full rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="invite-password" className="font-label text-label-md text-on-surface">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="invite-password"
                type={showPw ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded border border-outline-variant bg-surface text-on-surface pl-gutter-md pr-10 py-gutter-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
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
            Accept invitation
          </button>
        </form>

        <footer className="pt-gutter-md border-t border-outline-variant text-center">
          <p className="font-body text-body-sm text-on-surface-variant">
            Already accepted this link?{' '}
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
