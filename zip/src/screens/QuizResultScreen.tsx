import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Play,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  NotificationItem,
  QuizAttemptSummary,
  QuizReviewQuestion,
  TutorQuizContext,
} from '../types';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface QuizResultScreenProps {
  attempt: QuizAttemptSummary;
  reviewQuestions: QuizReviewQuestion[];
  onBackToQuizzes: () => void;
  onPracticeTopic: (topicFilter?: string) => void;
  onAskTutorWithContext: (context: TutorQuizContext, prompt: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
}

type ReviewFilter = 'all' | 'incorrect' | 'correct';

export function QuizResultScreen({
  attempt,
  reviewQuestions,
  onBackToQuizzes,
  onPracticeTopic,
  onAskTutorWithContext,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
}: QuizResultScreenProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [ringAnimated, setRingAnimated] = useState(false);
  const [handoffQuestion, setHandoffQuestion] = useState<QuizReviewQuestion | null>(
    null,
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => setRingAnimated(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const filteredQuestions = useMemo(() => {
    if (filter === 'incorrect') return reviewQuestions.filter((q) => !q.isCorrect);
    if (filter === 'correct') return reviewQuestions.filter((q) => q.isCorrect);
    return reviewQuestions;
  }, [reviewQuestions, filter]);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = ringAnimated
    ? circumference * (1 - attempt.scorePct / 100)
    : circumference;

  const incorrectReviewCount = reviewQuestions.filter((q) => !q.isCorrect).length;
  const correctReviewCount = reviewQuestions.filter((q) => q.isCorrect).length;

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[1400px] w-full mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <button
              type="button"
              onClick={onBackToQuizzes}
              className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline mb-0.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Quizzes
            </button>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              {attempt.title}
            </h1>
          </div>
        </div>
        <NotificationsButton
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
        />
      </header>

      {/* Score Hero & 5-Tile Metrics Strip */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col lg:flex-row lg:items-center gap-6">
        <div className="flex items-center gap-5 shrink-0">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#ecefef"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={attempt.scorePct >= 70 ? '#1b6d24' : '#9b4500'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="ml-ring-progress"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-headline-lg text-on-surface tabular-nums leading-none">
                {attempt.scorePct}%
              </span>
              <span className="font-label text-label-sm text-on-surface-variant mt-1">
                {attempt.status}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="self-start font-label text-label-sm px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">
              Completed {attempt.date}
            </span>
            <p className="font-title text-title-md text-on-surface">
              {attempt.course}
            </p>
            <button
              type="button"
              onClick={() => onPracticeTopic('asyncio')}
              className="mt-1 self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Retake Quiz</span>
            </button>
          </div>
        </div>

        {/* 5-Tile Metrics Strip */}
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total', value: String(attempt.totalCount), tone: 'text-on-surface' },
            { label: 'Correct', value: String(attempt.correctCount), tone: 'text-success' },
            { label: 'Incorrect', value: String(attempt.incorrectCount), tone: 'text-error' },
            { label: 'Unanswered', value: String(attempt.unansweredCount), tone: 'text-on-surface-variant' },
            { label: 'Time taken', value: attempt.timeTaken, tone: 'text-primary' },
          ].map((tile) => (
            <div
              key={tile.label}
              className="rounded border border-outline-variant bg-surface p-3.5 flex flex-col gap-0.5"
            >
              <span className="font-label text-label-sm text-on-surface-variant">
                {tile.label}
              </span>
              <span className={`font-display text-headline-sm tabular-nums ${tile.tone}`}>
                {tile.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Review Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
        <div role="tablist" aria-label="Filter reviewed questions" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `All (${reviewQuestions.length})` },
              { id: 'incorrect', label: `Incorrect (${incorrectReviewCount})` },
              { id: 'correct', label: `Correct (${correctReviewCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded font-label text-label-md ${
                filter === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">
          Click any explanation to inspect the rationale
        </span>
      </div>

      {/* Reviewed Questions */}
      <div className="flex flex-col gap-4">
        {filteredQuestions.map((q) => (
          <article
            key={q.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 md:p-6 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  Q{q.number}
                </span>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant">
                  {q.topic}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 font-label text-label-sm px-2.5 py-0.5 rounded-full ${
                  q.isCorrect
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-error-container text-on-error-container'
                }`}
              >
                {q.isCorrect ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {q.isCorrect ? 'Correct' : 'Incorrect'}
              </span>
            </div>

            <h2 className="font-title text-title-md text-on-surface">
              {q.question}
            </h2>

            {/* Side-by-side comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div
                className={`rounded border p-3.5 ${
                  q.isCorrect
                    ? 'border-success/40 bg-success-container/30'
                    : 'border-error/40 bg-error-container/35'
                }`}
              >
                <p className="font-label text-label-sm text-on-surface-variant mb-1">
                  Your answer
                </p>
                <p className="font-body text-body-md text-on-surface">
                  {q.learnerAnswer}
                </p>
              </div>
              <div className="rounded border border-success/40 bg-success-container/25 p-3.5">
                <p className="font-label text-label-sm text-on-success-container mb-1">
                  Correct answer
                </p>
                <p className="font-body text-body-md text-on-surface">
                  {q.correctAnswer}
                </p>
              </div>
            </div>

            <details className="group border border-outline-variant rounded bg-surface">
              <summary className="cursor-pointer px-4 py-2.5 flex items-center justify-between font-label text-label-md text-on-surface list-none">
                <span>Explanation</span>
                <ChevronDown className="w-4 h-4 text-on-surface-variant group-open:rotate-180 transition-transform" />
              </summary>
              <p className="px-4 pb-3.5 pt-2 border-t border-outline-variant font-body text-body-md text-on-surface-variant">
                {q.explanation}
              </p>
            </details>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setHandoffQuestion(q)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-label-md hover:bg-secondary hover:text-on-secondary"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Ask the tutor about this question</span>
              </button>
              <button
                type="button"
                onClick={() => onPracticeTopic(q.topic.toLowerCase())}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline-variant text-on-surface font-label text-label-md hover:border-primary hover:text-primary"
              >
                <span>Practice this topic</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Ask Tutor Handoff Modal */}
      {handoffQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="handoff-modal-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/50 ml-modal-backdrop"
            onClick={() => setHandoffQuestion(null)}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 id="handoff-modal-title" className="font-headline text-headline-sm text-on-surface">
                    Ask the AI Tutor
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Context from {attempt.title} · Q{handoffQuestion.number}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHandoffQuestion(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded border border-outline-variant bg-surface p-3.5 flex flex-col gap-2 font-body text-body-sm">
              <p className="font-title text-title-md text-on-surface">
                {handoffQuestion.question}
              </p>
              <p className="text-on-surface-variant">
                <strong className="text-error">Your answer:</strong>{' '}
                {handoffQuestion.learnerAnswer}
              </p>
              <p className="text-on-surface-variant">
                <strong className="text-success">Correct answer:</strong>{' '}
                {handoffQuestion.correctAnswer}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setHandoffQuestion(null)}
                className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const q = handoffQuestion;
                  setHandoffQuestion(null);
                  onAskTutorWithContext(
                    {
                      sourceLabel: `${attempt.title} · Q${q.number}`,
                      question: q.question,
                      userAnswer: q.learnerAnswer,
                      correctAnswer: q.correctAnswer,
                      topic: q.topic,
                    },
                    `I answered "${q.learnerAnswer}" for Q${q.number} ("${q.question}"), but the correct answer is "${q.correctAnswer}". Explain why and give me a quick tip to remember it.`,
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-md hover:bg-primary"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Open in AI Tutor</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
