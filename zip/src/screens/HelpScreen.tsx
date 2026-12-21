import { useMemo, useState } from 'react';
import { ChevronDown, Keyboard, Mail, Search, Sparkles } from 'lucide-react';
import { NotificationItem } from '../types';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface HelpScreenProps {
  onAskTutor: (prompt: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
}

const FAQS = [
  {
    q: 'How are assignment files validated?',
    a: 'Assignments accept .py, .zip, or .pdf files up to 25 MB, or a valid https:// repository URL. You can update a submitted assignment while it remains under review.',
  },
  {
    q: 'Can I navigate quizzes with my keyboard?',
    a: 'Yes. Press keys 1 through 4 to select an option, Left and Right arrow keys to move between questions, and M to flag or unflag a question for review.',
  },
  {
    q: 'Where do the AI Tutor citations come from?',
    a: 'The AI Tutor grounds its answers in the four Applied AI Cohort reference documents ([1] AsyncIO Lecture Notes, [2] Concurrency Lab, [3] Blocking I/O Reference, and [4] Rate Limiting Guide). Click any badge to preview the excerpt.',
  },
  {
    q: 'Where is my learning progress saved?',
    a: 'Your course checklist, assignment submissions, quiz history, settings, and tutor conversations are persisted in your browser storage automatically.',
  },
];

export function HelpScreen({
  onAskTutor,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
}: HelpScreenProps) {
  const [query, setQuery] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[960px] w-full mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              Help and Support
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Find answers, keyboard shortcuts, and cohort contact details.
            </p>
          </div>
        </div>
        <NotificationsButton
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
        />
      </header>

      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help articles..."
          aria-label="Search help articles"
          className="w-full h-10 pl-9 pr-3 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
        />
      </div>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md divide-y divide-outline-variant">
        {filteredFaqs.map((faq) => (
          <details key={faq.q} className="group p-5">
            <summary className="cursor-pointer flex items-center justify-between gap-4 font-title text-title-md text-on-surface list-none">
              <span>{faq.q}</span>
              <ChevronDown className="w-4 h-4 text-on-surface-variant group-open:rotate-180 transition-transform shrink-0" />
            </summary>
            <p className="font-body text-body-md text-on-surface-variant mt-2.5">
              {faq.a}
            </p>
          </details>
        ))}
        {filteredFaqs.length === 0 && (
          <p className="p-6 text-center font-body text-body-md text-on-surface-variant">
            No help topics matched "{query}".
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-on-surface flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-primary" aria-hidden="true" />
            Keyboard Shortcuts
          </h2>
          <ul className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
            <li className="flex justify-between">
              <span>Select quiz option</span>
              <kbd className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-on-surface">
                1 – 4
              </kbd>
            </li>
            <li className="flex justify-between">
              <span>Previous / Next question</span>
              <kbd className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-on-surface">
                ← / →
              </kbd>
            </li>
            <li className="flex justify-between">
              <span>Flag question for review</span>
              <kbd className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-on-surface">
                M
              </kbd>
            </li>
            <li className="flex justify-between">
              <span>Send AI Tutor message</span>
              <kbd className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-on-surface">
                Enter
              </kbd>
            </li>
          </ul>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title text-title-md text-on-surface flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" aria-hidden="true" />
              Cohort Support
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Need grading help or an extension? Reach teaching staff at{' '}
              <span className="font-mono text-on-surface">
                support@meridianlearn.edu
              </span>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskTutor('What should I review first for Assignment 01?')
            }
            className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-md hover:bg-primary"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Ask AI Tutor Instead</span>
          </button>
        </section>
      </div>
    </div>
  );
}
