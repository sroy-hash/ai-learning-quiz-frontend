import { useState } from 'react';
import { Quiz, QuizAttempt } from '../types';
import { Icon } from './Icon';
import { useApp } from '../context/AppContext';

export function QuizPlayerModal({
  quiz,
  onClose,
}: {
  quiz: Quiz;
  onClose: () => void;
}) {
  const { recordQuizAttempt, showToast } = useApp();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submittedAttempt) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = () => {
    const answers = quiz.questions.map((_, idx) => selectedAnswers[idx] ?? -1);
    const attempt = recordQuizAttempt(quiz.id, answers);
    if (attempt) {
      setSubmittedAttempt(attempt);
      showToast(`Quiz completed — you scored ${attempt.scorePercent}%!`);
    }
  };

  const allAnswered = quiz.questions.every((_, idx) => selectedAnswers[idx] !== undefined);

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[1px] flex items-center justify-center p-gutter-md overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-player-title"
        className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md my-auto max-h-[90vh] overflow-y-auto"
      >
        <header className="flex items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs">
              <span className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-0.5 font-label text-label-sm">
                {quiz.difficulty}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {quiz.timeLimitMin} min · {quiz.questions.length} questions
              </span>
            </div>
            <h2 id="quiz-player-title" className="font-headline text-headline-sm text-on-surface">
              {quiz.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low"
          >
            <Icon name="close" className="text-title-md" />
          </button>
        </header>

        {submittedAttempt && (
          <div className="rounded-md bg-success-container/60 border border-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-success text-on-success font-label text-label-md">
                {submittedAttempt.scorePercent}%
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Assessment complete!
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  You answered {submittedAttempt.correctCount} of {submittedAttempt.totalCount}{' '}
                  correctly.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmittedAttempt(null);
                setSelectedAnswers({});
              }}
              className="px-gutter-md py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-surface-container-low"
            >
              Retake Quiz
            </button>
          </div>
        )}

        <div className="flex flex-col gap-gutter-md">
          {quiz.questions.map((q, qIdx) => {
            const chosen = selectedAnswers[qIdx];
            const isCorrect = submittedAttempt && chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-md border border-outline-variant bg-surface p-gutter-md flex flex-col gap-gutter-sm"
              >
                <p className="font-label text-label-lg text-on-surface">
                  <span className="font-mono text-primary mr-2">
                    {String(qIdx + 1).padStart(2, '0')}
                  </span>
                  {q.question}
                </p>
                <div className="flex flex-col gap-gutter-xs">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    let cls =
                      'border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary';
                    if (submittedAttempt) {
                      if (optIdx === q.correctIndex) {
                        cls = 'border-success bg-success-container/60 text-on-success-container';
                      } else if (selected && optIdx !== q.correctIndex) {
                        cls = 'border-error bg-error-container/70 text-on-error-container';
                      }
                    } else if (selected) {
                      cls = 'border-primary bg-primary-container/60 text-on-primary-container';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={Boolean(submittedAttempt)}
                        onClick={() => handleSelect(qIdx, optIdx)}
                        className={`text-left rounded border px-gutter-md py-gutter-sm font-body text-body-sm flex items-center gap-gutter-sm ${cls}`}
                      >
                        <span className="font-mono text-mono-sm font-semibold shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {submittedAttempt && (
                  <div
                    className={`rounded p-gutter-sm text-body-sm flex flex-col gap-1 ${
                      isCorrect
                        ? 'bg-success-container/30 text-on-surface'
                        : 'bg-warning-container/40 text-on-surface'
                    }`}
                  >
                    <p className="font-body">{q.explanation}</p>
                    <span className="font-mono text-mono-sm text-primary">
                      Source: {q.source}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low"
          >
            {submittedAttempt ? 'Done' : 'Cancel'}
          </button>
          {!submittedAttempt && (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container disabled:opacity-50"
            >
              Submit Quiz
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
