import React, { useState } from 'react';
import { RotateCcw, Save, User } from 'lucide-react';
import { LearnerProfile, NotificationItem } from '../types';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface SettingsScreenProps {
  profile: LearnerProfile;
  onSaveProfile: (next: LearnerProfile) => void;
  onResetDemoData: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
  onShowToast: (text: string, variant?: 'info' | 'warning' | 'error' | 'success') => void;
}

export function SettingsScreen({
  profile,
  onSaveProfile,
  onResetDemoData,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
  onShowToast,
}: SettingsScreenProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [weeklyGoalSessions, setWeeklyGoalSessions] = useState(
    profile.weeklyGoalSessions,
  );
  const [emailReminders, setEmailReminders] = useState(profile.emailReminders);
  const [autosaveQuizzes, setAutosaveQuizzes] = useState(profile.autosaveQuizzes);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim() || profile.fullName;
    const parts = cleanedName.split(/\s+/);
    const firstName = parts[0] || cleanedName;
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');

    onSaveProfile({
      ...profile,
      fullName: cleanedName,
      firstName,
      initials: initials || profile.initials,
      email: email.trim() || profile.email,
      weeklyGoalSessions: Math.max(1, Math.min(28, Number(weeklyGoalSessions) || 10)),
      emailReminders,
      autosaveQuizzes,
    });
    onShowToast('Preferences saved.', 'success');
  };

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[960px] w-full mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              Settings
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Update your learner profile, weekly goal, and study preferences.
            </p>
          </div>
        </div>
        <NotificationsButton
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
        />
      </header>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-outline-variant">
          <span className="w-12 h-12 rounded-full bg-primary text-on-primary font-label text-title-md flex items-center justify-center">
            {profile.initials}
          </span>
          <div>
            <h2 className="font-title text-title-md text-on-surface flex items-center gap-1.5">
              <User className="w-4 h-4 text-primary" aria-hidden="true" />
              Learner Profile
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {profile.cohort}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Full name
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-10 px-3 rounded border border-outline-variant bg-surface font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Email address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 px-3 rounded border border-outline-variant bg-surface font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5 max-w-xs">
          <span className="font-label text-label-md text-on-surface">
            Weekly focused session goal ({weeklyGoalSessions})
          </span>
          <input
            type="range"
            min={3}
            max={20}
            value={weeklyGoalSessions}
            onChange={(e) => setWeeklyGoalSessions(Number(e.target.value))}
            className="accent-primary"
          />
        </label>

        <div className="flex flex-col gap-3 pt-2 border-t border-outline-variant">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-md text-on-surface">
                Due date email reminders
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Receive reminders 48 hours before assignment deadlines.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(e) => setEmailReminders(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-md text-on-surface">
                Autosave quiz progress
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Automatically save your selected answer after every click.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autosaveQuizzes}
              onChange={(e) => setAutosaveQuizzes(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-error/40 text-error font-label text-label-md hover:bg-error-container/50"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Local Data</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>

      {resetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-on-surface/50 ml-modal-backdrop"
            onClick={() => setResetModalOpen(false)}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-headline-sm text-on-surface">
              Reset learner data?
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              This clears your locally saved assignment submissions, lesson progress, quiz attempts, and tutor chats back to the initial cohort state.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetModalOpen(false);
                  onResetDemoData();
                }}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
