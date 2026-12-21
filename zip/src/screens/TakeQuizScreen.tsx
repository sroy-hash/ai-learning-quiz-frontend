import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CloudCheck,
  Flag,
  Grid2x2,
  RefreshCw,
  X,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/meridianData';
import { QuizAttemptSummary, QuizReviewQuestion } from '../types';

interface TakeQuizScreenProps {
  initialTopicFilter?: string | null;
  autosaveEnabled: boolean;
  onExit: () => void;
  onCompleteQuiz: (
    attempt: QuizAttemptSummary,
    reviewQuestions: QuizReviewQuestion[],
  ) => void;
  onViewResult: () => void;
}

const INITIAL_SECONDS = 12 * 60 + 41; // 12:41 matching Stitch design
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function formatTimer(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TakeQuizScreen({
  initialTopicFilter,
  autosaveEnabled,
  onExit,
  onCompleteQuiz,
  onViewResult,
}: TakeQuizScreenProps) {
  const startIdx = useMemo(() => {
    if (!initialTopicFilter) return 6; // Default Q7 "Where is await allowed?" matching Stitch export
    const found = QUIZ_QUESTIONS.findIndex((q) => q.topic === initialTopicFilter);
    return found >= 0 ? found : 0;
  }, [initialTopicFilter]);

  const [currentIdx, setCurrentIdx] = useState(startIdx);
  const [answers, setAnswers] = useState<Record<number, number>>({
    1: 1,
    2: 2,
    3: 1,
    4: 2,
    5: 1,
    6: 2,
  });
  const [flagged, setFlagged] = useState<Set<number>>(new Set([4]));
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState('just now');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<QuizAttemptSummary | null>(
    null,
  );

  const isExpired = secondsLeft <= 0 && !submittedSummary;
  const isWarning = secondsLeft > 0 && secondsLeft < 300 && !submittedSummary;

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flagged.size;
  const unansweredCount = QUIZ_QUESTIONS.length - answeredCount;
  const progressPct = Math.round((answeredCount / QUIZ_QUESTIONS.length) * 100);

  // Countdown timer
  useEffect(() => {
    if (submittedSummary || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [submittedSummary, secondsLeft]);

  const triggerSave = useCallback(() => {
    if (!autosaveEnabled) return;
    setSaveState('saving');
    window.setTimeout(() => {
      setSaveState('saved');
      setLastSavedTime(
        new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      );
    }, 260);
  }, [autosaveEnabled]);

  const selectOption = useCallback(
    (optionIndex: number) => {
      if (isExpired || submittedSummary) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.num]: optionIndex }));
      triggerSave();
    },
    [currentQuestion.num, isExpired, submittedSummary, triggerSave],
  );

  const toggleFlag = useCallback(() => {
    if (isExpired || submittedSummary) return;
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.num)) next.delete(currentQuestion.num);
      else next.add(currentQuestion.num);
      return next;
    });
    triggerSave();
  }, [currentQuestion.num, isExpired, submittedSummary, triggerSave]);

  // Keyboard shortcuts: 1-4, Left/Right, M
  useEffect(() => {
    if (submittedSummary || submitModalOpen || exitModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        selectOption(Number(e.key) - 1);
      } else if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(QUIZ_QUESTIONS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'm') {
        toggleFlag();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submittedSummary, submitModalOpen, exitModalOpen, selectOption, toggleFlag]);

  const handleConfirmSubmit = () => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;

    const review: QuizReviewQuestion[] = QUIZ_QUESTIONS.map((q) => {
      const chosenIdx = answers[q.num];
      const isUnanswered = chosenIdx === undefined;
      const isCorrect = !isUnanswered && chosenIdx === q.correctIndex;
      if (isUnanswered) unanswered += 1;
      else if (isCorrect) correct += 1;
      else incorrect += 1;

      return {
        id: `rq-${q.num}`,
        number: q.num,
        topic: q.topic,
        question: q.prompt,
        learnerAnswer: isUnanswered ? 'No answer selected' : q.options[chosenIdx],
        correctAnswer: q.options[q.correctIndex],
        isCorrect,
        explanation: q.explanation,
      };
    });

    const elapsedSec = Math.max(1, INITIAL_SECONDS - secondsLeft);
    const em = Math.floor(elapsedSec / 60);
    const es = elapsedSec % 60;
    const scorePct = Math.round((correct / QUIZ_QUESTIONS.length) * 100);

    const attempt: QuizAttemptSummary = {
      id: `attempt-${Date.now()}`,
      title: 'Week 3 Quiz — Set A',
      course: 'Python Async Programming',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      scorePct,
      correctCount: correct,
      totalCount: QUIZ_QUESTIONS.length,
      incorrectCount: incorrect,
      unansweredCount: unanswered,
      timeTaken: `${em}m ${String(es).padStart(2, '0')}s`,
      status: scorePct >= 70 ? 'Passed' : 'Needs Review',
    };

    setSubmitModalOpen(false);
    setSubmittedSummary(attempt);
    onCompleteQuiz(attempt, review);
  };

  if (submittedSummary) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="ml-modal-card w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-md p-6 md:p-8 flex flex-col items-center text-center gap-5 shadow-sm">
          <span className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">
              Quiz submitted
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {submittedSummary.title} has been graded and saved to your progress report.
            </p>
          </div>
          <div className="w-full grid grid-cols-3 gap-3">
            <div className="p-3 rounded bg-surface border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">Score</p>
              <p className="font-display text-headline-sm text-primary tabular-nums">
                {submittedSummary.scorePct}%
              </p>
            </div>
            <div className="p-3 rounded bg-surface border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">Correct</p>
              <p className="font-display text-headline-sm text-success tabular-nums">
                {submittedSummary.correctCount}/{submittedSummary.totalCount}
              </p>
            </div>
            <div className="p-3 rounded bg-surface border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">Time</p>
              <p className="font-display text-headline-sm text-on-surface tabular-nums">
                {submittedSummary.timeTaken}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={onViewResult}
              className="flex-1 min-w-[160px] px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
            >
              View Quiz Result
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex-1 min-w-[160px] px-4 py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-low"
            >
              Return to Quizzes
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderNavigatorGrid = (onPick?: () => void) => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-title text-title-md text-on-surface">
          Question Navigator
        </h2>
        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
          {answeredCount}/{QUIZ_QUESTIONS.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const isCurrent = idx === currentIdx;
          const isAnswered = answers[q.num] !== undefined;
          const isFlagged = flagged.has(q.num);

          let cls =
            'bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-primary';
          if (isCurrent) {
            cls = 'bg-primary border-primary text-on-primary ring-2 ring-primary/25';
          } else if (isFlagged) {
            cls = 'bg-warning-container border-warning/50 text-on-warning-container';
          } else if (isAnswered) {
            cls = 'bg-secondary-container/70 border-secondary/40 text-on-secondary-container';
          }

          return (
            <button
              key={q.num}
              type="button"
              onClick={() => {
                setCurrentIdx(idx);
                onPick?.();
              }}
              aria-label={`Question ${q.num}${isAnswered ? ', answered' : ''}${
                isFlagged ? ', flagged for review' : ''
              }`}
              aria-current={isCurrent ? 'step' : undefined}
              className={`relative h-9 rounded border font-label text-label-sm tabular-nums flex items-center justify-center ${cls}`}
            >
              {q.num}
              {isFlagged && !isCurrent && (
                <span
                  className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-warning"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant font-body text-body-sm text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-secondary-container border border-secondary/40" />
          Answered ({answeredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-warning-container border border-warning/50" />
          Flagged ({flaggedCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-surface-container-lowest border border-outline-variant" />
          Remaining ({unansweredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-primary" />
          Current
        </span>
      </div>

      <button
        type="button"
        onClick={() => setSubmitModalOpen(true)}
        className="w-full py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
      >
        Submit Quiz
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Focused Sticky Header */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant px-4 md:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setExitModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Exit</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-title text-title-md text-on-surface truncate">
              Week 3 Quiz — Set A
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant hidden sm:block truncate">
              Python Async Programming · Question {currentQuestion.num} of {QUIZ_QUESTIONS.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Autosave status */}
          <button
            type="button"
            onClick={triggerSave}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-on-surface-variant hover:bg-surface-container-low font-body text-body-sm"
            title="Click to sync draft"
          >
            {saveState === 'saving' ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
            ) : (
              <CloudCheck className="w-4 h-4 text-success" />
            )}
            <span>
              {saveState === 'saving' ? 'Saving...' : `Saved ${lastSavedTime}`}
            </span>
          </button>

          {/* Timer Chip */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-mono text-mono-md tabular-nums ${
              isExpired
                ? 'bg-error-container border-error text-on-error-container'
                : isWarning
                  ? 'bg-warning-container border-warning text-on-warning-container'
                  : 'bg-surface border-outline-variant text-on-surface'
            }`}
            aria-live="polite"
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md"
            aria-label="Open question navigator"
          >
            <Grid2x2 className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">
              {currentQuestion.num}/{QUIZ_QUESTIONS.length}
            </span>
          </button>
        </div>
      </header>

      {/* Progress Track */}
      <div className="h-1 bg-surface-container w-full">
        <div
          className="h-full bg-secondary ml-progress-fill"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Expired / Warning Banner */}
      {isExpired && (
        <div
          role="alert"
          className="bg-error-container border-b border-error/40 px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-on-error-container font-body text-body-md"
        >
          <span className="inline-flex items-center gap-2 font-label text-label-md">
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            Time is up. Answers are locked — submit your attempt to see your score.
          </span>
          <button
            type="button"
            onClick={handleConfirmSubmit}
            className="px-3.5 py-1.5 rounded bg-error text-on-error font-label text-label-sm"
          >
            Submit Now
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Stage */}
        <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-5 md:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container tabular-nums">
                Question {currentQuestion.num} of {QUIZ_QUESTIONS.length}
              </span>
              <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant capitalize">
                {currentQuestion.topic.replace('-', ' ')}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleFlag}
              disabled={isExpired}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-label text-label-md ${
                flagged.has(currentQuestion.num)
                  ? 'bg-warning-container border-warning/50 text-on-warning-container'
                  : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Flag
                className={`w-4 h-4 ${
                  flagged.has(currentQuestion.num) ? 'fill-current' : ''
                }`}
                aria-hidden="true"
              />
              <span>
                {flagged.has(currentQuestion.num)
                  ? 'Marked for review'
                  : 'Mark for review'}
              </span>
            </button>
          </div>

          <h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface text-balance">
            {currentQuestion.prompt}
          </h2>

          <div className="flex flex-col gap-3" role="radiogroup" aria-label="Answer options">
            {currentQuestion.options.map((opt, oIdx) => {
              const selected = answers[currentQuestion.num] === oIdx;
              return (
                <button
                  key={`${currentQuestion.num}-${oIdx}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isExpired}
                  onClick={() => selectOption(oIdx)}
                  className={`w-full text-left p-4 rounded-md border flex items-start gap-3 transition-colors ${
                    selected
                      ? 'bg-primary-container/60 border-primary text-on-surface ring-1 ring-primary'
                      : 'bg-surface border-outline-variant text-on-surface hover:border-secondary hover:bg-surface-container-low/40'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded font-label text-label-md flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant'
                    }`}
                  >
                    {OPTION_LETTERS[oIdx]}
                  </span>
                  <span className="font-body text-body-lg pt-0.5">{opt}</span>
                </button>
              );
            })}
          </div>

          <p className="hidden sm:block font-body text-body-sm text-on-surface-variant">
            Shortcuts: Press <kbd className="px-1.5 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-[11px]">1–4</kbd> to answer,{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-[11px]">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-[11px]">→</kbd> to navigate,{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-[11px]">M</kbd> to mark for review.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {currentIdx < QUIZ_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(QUIZ_QUESTIONS.length - 1, i + 1))
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
              >
                <span>Review &amp; Submit</span>
              </button>
            )}
          </div>
        </section>

        {/* Desktop Navigator Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-5 sticky top-24">
          {renderNavigatorGrid()}
        </aside>
      </main>

      {/* Mobile Navigator Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Question navigator"
        >
          <div
            className="fixed inset-0 bg-on-surface/45 ml-modal-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="ml-drawer-right relative z-10 w-[310px] max-w-[88vw] bg-surface-container-lowest border-l border-outline-variant p-5 h-full overflow-y-auto shadow-xl flex flex-col gap-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close question navigator"
                className="w-8 h-8 rounded border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavigatorGrid(() => setDrawerOpen(false))}
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {submitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-submit-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/50 ml-modal-backdrop"
            onClick={() => setSubmitModalOpen(false)}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4">
            <h3 id="quiz-submit-title" className="font-headline text-headline-sm text-on-surface">
              Submit quiz attempt?
            </h3>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded bg-secondary-container/50">
                <p className="font-display text-headline-sm text-on-secondary-container tabular-nums">
                  {answeredCount}
                </p>
                <p className="font-label text-label-sm text-on-secondary-container">
                  Answered
                </p>
              </div>
              <div className="p-2.5 rounded bg-surface-container-low">
                <p className="font-display text-headline-sm text-on-surface tabular-nums">
                  {unansweredCount}
                </p>
                <p className="font-label text-label-sm text-on-surface-variant">
                  Unanswered
                </p>
              </div>
              <div className="p-2.5 rounded bg-warning-container">
                <p className="font-display text-headline-sm text-on-warning-container tabular-nums">
                  {flaggedCount}
                </p>
                <p className="font-label text-label-sm text-on-warning-container">
                  Flagged
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Once submitted, your score and detailed explanations will be generated immediately.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSubmitModalOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
              >
                Submit Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {exitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-exit-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/50 ml-modal-backdrop"
            onClick={() => setExitModalOpen(false)}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4">
            <h3 id="quiz-exit-title" className="font-headline text-headline-sm text-on-surface">
              Leave this quiz?
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              You have answered {answeredCount} of {QUIZ_QUESTIONS.length} questions. Exiting now returns you to the Quizzes hub.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setExitModalOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                Stay in Quiz
              </button>
              <button
                type="button"
                onClick={() => {
                  setExitModalOpen(false);
                  onExit();
                }}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                Exit Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
