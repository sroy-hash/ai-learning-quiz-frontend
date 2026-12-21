import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import { NotificationItem, QuizAttemptSummary } from '../types';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface QuizzesScreenProps {
  attempts: QuizAttemptSummary[];
  onStartQuiz: (topicFilter?: string) => void;
  onViewResult: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
}

const TOPIC_DRILLS = [
  {
    id: 'asyncio',
    title: 'asyncio.gather & ExceptionGroup',
    meta: 'Questions 1–10 · Core async semantics',
    badge: 'Recommended',
    badgeClass: 'bg-error-container text-on-error-container',
  },
  {
    id: 'concurrency',
    title: 'Blocking I/O & Semaphores',
    meta: 'Questions 11–20 · Rate limits & to_thread()',
    badge: 'Needs focus',
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
  {
    id: 'event-loop',
    title: 'Event Loop & Cancellation',
    meta: 'Questions 21–30 · Timeouts & cooperative yield',
    badge: 'Practice',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
  },
];

export function QuizzesScreen({
  attempts,
  onStartQuiz,
  onViewResult,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
}: QuizzesScreenProps) {
  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.scorePct, 0) / attempts.length)
      : 0;

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[1400px] w-full mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              Quizzes
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Take timed knowledge checks or jump into targeted topic drills.
            </p>
          </div>
        </div>
        <NotificationsButton
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
        />
      </header>

      {/* Featured Active Quiz Card */}
      <section className="bg-primary text-on-primary rounded-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col gap-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-on-primary/15">
              Ready to take
            </span>
            <span className="font-body text-body-sm text-on-primary/80">
              Python Async Programming
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-on-primary">
            Week 3 Quiz — Set A
          </h2>
          <p className="font-body text-body-md text-on-primary/85">
            Covers asyncio.gather(), TaskGroup structured cancellation, blocking I/O offloading, semaphores, and event loop semantics.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 font-label text-label-sm text-on-primary/90">
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              30 questions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" aria-hidden="true" />
              12 min 41 sec timer
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Target className="w-4 h-4" aria-hidden="true" />
              Avg score: {avgScore}%
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onStartQuiz()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-pure-white text-primary font-label text-label-lg hover:bg-primary-container"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Start Quiz</span>
          </button>
          <button
            type="button"
            onClick={onViewResult}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-on-primary/35 text-on-primary font-label text-label-lg hover:bg-on-primary/10"
          >
            <span>Latest Result</span>
          </button>
        </div>
      </section>

      {/* Focused Topic Drills */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Topic-Focused Practice
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TOPIC_DRILLS.map((drill) => (
            <div
              key={drill.id}
              className="ml-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2">
                <span className={`self-start font-label text-label-sm px-2.5 py-0.5 rounded-full ${drill.badgeClass}`}>
                  {drill.badge}
                </span>
                <h3 className="font-title text-title-md text-on-surface">
                  {drill.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {drill.meta}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartQuiz(drill.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:border-primary hover:text-primary"
              >
                <Sparkles className="w-4 h-4 text-secondary" aria-hidden="true" />
                <span>Jump to Topic</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Past Attempts Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Recent Attempts
          </h2>
          <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
            {attempts.length} completed
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/60 border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                <th className="py-3 px-5">Quiz</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body text-body-md">
              {attempts.map((a) => (
                <tr key={a.id} className="hover:bg-surface-container-low/40">
                  <td className="py-3.5 px-5">
                    <p className="font-title text-title-md text-on-surface">{a.title}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">{a.course}</p>
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-variant whitespace-nowrap">
                    {a.date}
                  </td>
                  <td className="py-3.5 px-4 font-label text-label-md text-on-surface tabular-nums whitespace-nowrap">
                    {a.scorePct}% ({a.correctCount}/{a.totalCount})
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-variant tabular-nums whitespace-nowrap">
                    {a.timeTaken}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-label text-label-sm px-2.5 py-0.5 rounded-full ${
                        a.status === 'Passed'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={onViewResult}
                      className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
                    >
                      <span>Review</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
