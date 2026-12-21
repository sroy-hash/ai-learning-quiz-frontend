import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  BellRing,
  Briefcase,
  CheckCircle2,
  Edit3,
  Shield,
  X,
} from 'lucide-react';
import type { Course, NavRoute, ProfileData } from '../types';

interface TrainerProfileProps {
  profile: ProfileData;
  courses: Course[];
  focusSection?: string;
  onUpdateProfile: (patch: Partial<Pick<ProfileData, 'name' | 'email' | 'phone' | 'timezone'>>) => void;
  onUpdatePreferences: (prefs: ProfileData['preferences']) => void;
  onOpenCourse: (courseId: string, route: NavRoute) => void;
}

export const TrainerProfile: React.FC<TrainerProfileProps> = ({
  profile,
  courses,
  focusSection,
  onUpdateProfile,
  onUpdatePreferences,
  onOpenCourse,
}) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [prefs, setPrefs] = useState(profile.preferences);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setPrefs(profile.preferences);
  }, [profile]);

  useEffect(() => {
    if (!focusSection) return;
    const el = document.getElementById(focusSection);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusSection]);

  const handleSavePersonal = () => {
    onUpdateProfile({ name, email, phone });
    setEditing(false);
    setFeedback('Personal details updated.');
  };

  const handleCancelEdit = () => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setEditing(false);
  };

  const handleSavePrefs = () => {
    onUpdatePreferences(prefs);
    setFeedback('Notification preferences saved.');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordModalOpen(false);
    setCurrentPwd('');
    setNewPwd('');
    setFeedback(`Password reset instructions sent to ${profile.email}.`);
  };

  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Profile Hero Banner */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <div className="w-20 h-20 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-headline-lg shrink-0 border-2 border-secondary">
            {profile.initials}
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-on-surface">{profile.name}</h1>
              <span className="rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm">
                {profile.role}
              </span>
              <span className="rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                Active Account
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {profile.designation} · Meridian Learn
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {profile.email} · Joined {profile.joinedDate}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container cursor-pointer transition-colors whitespace-nowrap"
        >
          <Edit3 className="w-4 h-4" aria-hidden="true" />
          <span>Edit Profile</span>
        </button>
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className="meridian-enter rounded-md border border-success bg-success-container text-on-success-container px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <CheckCircle2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="font-body text-body-md">{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="text-on-success-container cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Personal & Professional Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-headline text-headline-sm text-on-surface">Personal Details</h2>
            <BadgeCheck className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="pf-name" className="font-label text-label-md text-on-surface-variant">
                Full name
              </label>
              <input
                id="pf-name"
                type="text"
                readOnly={!editing}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`rounded border border-outline-variant text-on-surface font-body text-body-md px-gutter-md py-gutter-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                  editing ? 'bg-surface' : 'bg-surface-container-low'
                }`}
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="pf-email"
                className="font-label text-label-md text-on-surface-variant"
              >
                Email address
              </label>
              <input
                id="pf-email"
                type="email"
                readOnly={!editing}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`rounded border border-outline-variant text-on-surface font-mono text-mono-md px-gutter-md py-gutter-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                  editing ? 'bg-surface' : 'bg-surface-container-low'
                }`}
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="pf-phone"
                className="font-label text-label-md text-on-surface-variant"
              >
                Contact information
              </label>
              <input
                id="pf-phone"
                type="tel"
                readOnly={!editing}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`rounded border border-outline-variant text-on-surface font-mono text-mono-md px-gutter-md py-gutter-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                  editing ? 'bg-surface' : 'bg-surface-container-low'
                }`}
              />
            </div>

            {editing && (
              <div className="flex justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePersonal}
                  className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Professional Details
            </h2>
            <Briefcase className="w-5 h-5 text-secondary" aria-hidden="true" />
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-on-surface-variant">Role</dt>
              <dd className="font-body text-body-md text-on-surface font-semibold">
                {profile.role}
              </dd>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-on-surface-variant">Designation</dt>
              <dd className="font-body text-body-md text-on-surface">{profile.designation}</dd>
            </div>
            <div className="flex flex-col gap-gutter-xs sm:col-span-2">
              <dt className="font-label text-label-sm text-on-surface-variant">Organisation</dt>
              <dd className="font-body text-body-md text-on-surface">{profile.organisation}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Assigned Courses ({courses.length})
            </span>
            <div className="flex flex-col gap-gutter-xs">
              {courses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onOpenCourse(c.id, 'dashboard')}
                  className="rounded border border-outline-variant p-gutter-sm flex items-center justify-between gap-2 hover:bg-surface-container-low text-left transition-colors cursor-pointer"
                >
                  <span className="font-body text-body-md text-on-surface truncate">
                    {c.id} · {c.title}
                  </span>
                  <span className="font-mono text-mono-sm text-primary shrink-0 tabular-nums">
                    {c.learnersCount} learners
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Account Security & Notification Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section
          id="account"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Account &amp; Security Settings
            </h2>
            <Shield className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <dl className="grid grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-on-surface-variant">Account status</dt>
              <dd>
                <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                  Active
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-on-surface-variant">Date joined</dt>
              <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                {profile.joinedDate}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface">
                  Two-factor authentication (2FA)
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Authenticator app enabled for trainer login
                </span>
              </div>
              <span className="rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-0.5 font-label text-label-sm shrink-0">
                {profile.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface">
                  Timezone &amp; locale
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {profile.timezone}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(true)}
                className="rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
              >
                Update Password
              </button>
            </div>
          </div>
        </section>

        <section
          id="preferences"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Notification Preferences
            </h2>
            <BellRing className="w-5 h-5 text-secondary" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {[
              {
                key: 'docProcessing' as const,
                title: 'Document processing & ingestion',
                desc: 'Alerts when uploaded materials become Ready or Fail',
              },
              {
                key: 'quizCompletions' as const,
                title: 'Quiz generation & completions',
                desc: 'Notify when AI drafts are ready or learners submit quizzes',
              },
              {
                key: 'assignmentSubmissions' as const,
                title: 'Assignment submissions & grading reminders',
                desc: 'New submissions, pending grading, and deadline alerts',
              },
              {
                key: 'aiQualityReports' as const,
                title: 'AI quality evaluation reports',
                desc: 'Notify when course-level AI quality runs complete',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-gutter-md p-gutter-sm rounded border border-outline-variant cursor-pointer hover:bg-surface-container-low transition-colors"
              >
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">{item.title}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {item.desc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                  className="w-4 h-4 rounded border-outline text-primary focus:ring-primary accent-primary shrink-0"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSavePrefs}
              className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </section>
      </div>

      {/* Password Update Modal */}
      {passwordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwd-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPasswordModalOpen(false);
          }}
        >
          <form
            onSubmit={handlePasswordSubmit}
            className="meridian-surface-in bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 id="pwd-modal-title" className="font-headline text-headline-sm text-on-surface">
                Update Password
              </h2>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 inline-flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Confirm your request to send a secure password reset link to{' '}
              <span className="font-mono text-on-surface">{profile.email}</span>.
            </p>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="cur-pwd" className="font-label text-label-md text-on-surface">
                Current password
              </label>
              <input
                id="cur-pwd"
                type="password"
                required
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-gutter-sm py-2 font-body text-body-md focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="new-pwd" className="font-label text-label-md text-on-surface">
                New password
              </label>
              <input
                id="new-pwd"
                type="password"
                required
                minLength={8}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-gutter-sm py-2 font-body text-body-md focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="rounded border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer"
              >
                Send Reset Link
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
