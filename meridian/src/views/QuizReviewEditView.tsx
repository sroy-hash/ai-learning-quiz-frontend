import { useEffect, useState } from 'react';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import { DEFAULT_WEEK3_QUESTIONS } from '../data/seedData';
import type { QuizQuestion } from '../types';

export function QuizReviewEditView() {
  const { selectedQuiz, setQuizzes, navigate, showToast } = useApp();

  const [questions, setQuestions] = useState<QuizQuestion[]>(
    () => selectedQuiz?.questions || DEFAULT_WEEK3_QUESTIONS
  );
  const [dueIso, setDueIso] = useState(selectedQuiz?.dueIso || '2026-12-22');
  const [timeLimit, setTimeLimit] = useState(selectedQuiz?.timeLimit || 15);
  const [openPassages, setOpenPassages] = useState<Record<string, boolean>>({});
  const [newAccepted, setNewAccepted] = useState<Record<string, string>>({});
  const [regenId, setRegenId] = useState<string | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);

  useEffect(() => {
    setQuestions(selectedQuiz?.questions || DEFAULT_WEEK3_QUESTIONS);
    setDueIso(selectedQuiz?.dueIso || '2026-12-22');
    setTimeLimit(selectedQuiz?.timeLimit || 15);
  }, [selectedQuiz?.id]);

  const updateQuestion = (id: string, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const updateOption = (id: string, optIdx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id || !q.options) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const addAcceptedAnswer = (id: string) => {
    const val = (newAccepted[id] || '').trim();
    if (!val) return;
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const current = q.acceptedAnswers || [];
        if (current.includes(val)) return q;
        return { ...q, acceptedAnswers: [...current, val] };
      })
    );
    setNewAccepted((prev) => ({ ...prev, [id]: '' }));
  };

  const removeAcceptedAnswer = (id: string, target: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? { ...q, acceptedAnswers: (q.acceptedAnswers || []).filter((a) => a !== target) }
          : q
      )
    );
  };

  const deleteQuestion = (id: string) => {
    if (questions.length <= 1) {
      showToast('A quiz must contain at least one question.', 'error');
      return;
    }
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    showToast('Question removed from draft.', 'info');
  };

  const handleRegenerate = async (q: QuizQuestion) => {
    setRegenId(q.id);
    try {
      const res = await fetch('/api/regenerate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: q.topic,
          type: q.type,
          difficulty: selectedQuiz?.difficulty || 'Medium',
          existingPrompt: q.prompt,
          sourceCitation: q.sourceCitation,
        }),
      });

      const data = (await res.json()) as {
        question?: Partial<QuizQuestion>;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Failed to regenerate question.');
      }

      if (!data.question) {
        throw new Error('No replacement question returned.');
      }

      const fresh = data.question;
      updateQuestion(q.id, {
        prompt: fresh.prompt || q.prompt,
        options: q.type === 'mcq' && Array.isArray(fresh.options) ? fresh.options : q.options,
        correctIndex:
          q.type === 'mcq' && typeof fresh.correctIndex === 'number'
            ? fresh.correctIndex
            : q.correctIndex,
        acceptedAnswers:
          q.type === 'fib' && Array.isArray(fresh.acceptedAnswers)
            ? fresh.acceptedAnswers
            : q.acceptedAnswers,
        explanation: fresh.explanation || q.explanation,
        sourceCitation: fresh.sourceCitation || q.sourceCitation,
        sourcePassage: fresh.sourcePassage || q.sourcePassage,
      });
      showToast('Question regenerated with updated source citation.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to regenerate question.';
      showToast(msg, 'error');
    } finally {
      setRegenId(null);
    }
  };

  const formatDueLabel = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return selectedQuiz.dueLabel;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleSaveDraft = () => {
    setQuizzes((prev) =>
      prev.map((quiz) =>
        quiz.id === selectedQuiz.id
          ? {
              ...quiz,
              questions,
              questionsCount: questions.length,
              dueIso,
              dueLabel: formatDueLabel(dueIso),
              timeLimit,
            }
          : quiz
      )
    );
    showToast('Draft changes saved.', 'success');
  };

  const handleConfirmPublish = () => {
    setQuizzes((prev) =>
      prev.map((quiz) =>
        quiz.id === selectedQuiz.id
          ? {
              ...quiz,
              status: 'Published',
              learnerStatus: quiz.learnerStatus === 'Completed' ? 'Completed' : 'Due soon',
              questions,
              questionsCount: questions.length,
              dueIso,
              dueLabel: formatDueLabel(dueIso),
              timeLimit,
            }
          : quiz
      )
    );
    setShowPublishModal(false);
    showToast(`"${selectedQuiz.title}" published to 48 learners.`, 'success');
    navigate('quizzes');
  };

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Header summary card */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-gutter-md">
        <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-end lg:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate('quizzes')}
              className="inline-flex items-center gap-1 font-label text-label-md text-secondary hover:text-primary mb-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Quizzes
            </button>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-display text-display-md text-on-surface tracking-tight">
                {selectedQuiz.title}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-sm px-2 py-[3px] font-label text-label-sm ${
                  selectedQuiz.status === 'Published'
                    ? 'bg-success-container text-success'
                    : 'bg-warning-container text-warning'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]">
                  {selectedQuiz.status === 'Published' ? 'check_circle' : 'edit_note'}
                </span>
                {selectedQuiz.status}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {questions.length} questions · {selectedQuiz.difficulty} · Grounded in{' '}
              {(selectedQuiz.sourceDocs || ['asyncio_notes.pdf']).join(', ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              Save draft
            </button>
            <button
              type="button"
              onClick={() => setShowPublishModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">publish</span>
              Publish quiz
            </button>
          </div>
        </div>
      </div>

      <CourseTabs variant="underline" active="quizzes" includeGenerate />

      {/* Main 8/4 layout */}
      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Editable questions */}
        <div className="lg:col-span-8 space-y-gutter-md">
          {questions.map((q, index) => {
            const passageOpen = Boolean(openPassages[q.id]);
            const isRegenerating = regenId === q.id;
            return (
              <article
                key={q.id}
                className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-gutter-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-mono-sm font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-sm">
                      Q{index + 1}
                    </span>
                    <span className="font-label text-label-sm uppercase tracking-wider bg-surface-container-low text-on-surface-variant px-2 py-0.5 rounded-sm">
                      {q.type === 'mcq' ? 'Multiple choice' : 'Fill in the blank'}
                    </span>
                    <span className="font-body text-body-sm text-secondary">{q.topic}</span>
                  </div>

                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      disabled={isRegenerating}
                      onClick={() => handleRegenerate(q)}
                      className="inline-flex items-center gap-1 rounded-sm border border-outline-variant px-2.5 py-1 font-label text-label-sm text-primary hover:bg-surface-container-low disabled:opacity-60 cursor-pointer"
                    >
                      <span
                        className={`material-symbols-outlined text-[15px] ${
                          isRegenerating ? 'animate-spin' : ''
                        }`}
                      >
                        {isRegenerating ? 'progress_activity' : 'refresh'}
                      </span>
                      {isRegenerating ? 'Regenerating…' : 'Regenerate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteQuestion(q.id)}
                      aria-label={`Delete question ${index + 1}`}
                      className="inline-flex items-center justify-center rounded-sm border border-outline-variant p-1 text-on-surface-variant hover:text-error hover:border-error/40 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[17px]">delete</span>
                    </button>
                  </div>
                </div>

                {/* Prompt */}
                <div>
                  <label className="block font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">
                    Question prompt
                  </label>
                  <textarea
                    rows={2}
                    value={q.prompt}
                    onChange={(e) => updateQuestion(q.id, { prompt: e.target.value })}
                    className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary resize-y"
                  />
                </div>

                {/* MCQ options */}
                {q.type === 'mcq' && q.options && (
                  <div className="space-y-2">
                    <span className="block font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Answer choices (select correct option)
                    </span>
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-gutter-sm rounded-md border px-3 py-2 transition-colors ${
                            isCorrect
                              ? 'border-success/50 bg-success-container/35'
                              : 'border-outline-variant bg-surface'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={isCorrect}
                            onChange={() => updateQuestion(q.id, { correctIndex: optIdx })}
                            aria-label={`Mark option ${optIdx + 1} as correct`}
                            className="h-4 w-4 accent-success shrink-0"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                            className="flex-1 bg-transparent font-body text-body-md text-on-surface focus:outline-none"
                          />
                          {isCorrect && (
                            <span className="font-label text-label-sm text-success whitespace-nowrap shrink-0">
                              Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* FIB accepted answers */}
                {q.type === 'fib' && (
                  <div className="space-y-2">
                    <span className="block font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Accepted answers
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(q.acceptedAnswers || []).map((ans) => (
                        <span
                          key={ans}
                          className="inline-flex items-center gap-1 rounded-sm bg-success-container text-success px-2.5 py-1 font-mono text-mono-sm"
                        >
                          {ans}
                          <button
                            type="button"
                            onClick={() => removeAcceptedAnswer(q.id, ans)}
                            aria-label={`Remove ${ans}`}
                            className="hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">close</span>
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 max-w-sm">
                      <input
                        type="text"
                        value={newAccepted[q.id] || ''}
                        onChange={(e) =>
                          setNewAccepted((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addAcceptedAnswer(q.id);
                          }
                        }}
                        placeholder="Add accepted variant…"
                        className="flex-1 rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => addAcceptedAnswer(q.id)}
                        className="rounded-md border border-outline-variant px-3 py-1.5 font-label text-label-sm text-primary hover:bg-surface-container-low cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {/* Explanation */}
                <div>
                  <label className="block font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">
                    Explanation
                  </label>
                  <textarea
                    rows={2}
                    value={q.explanation}
                    onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                    className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary resize-y"
                  />
                </div>

                {/* Source citation & collapsible passage */}
                <div className="rounded-md bg-surface-container-low border border-outline-variant/80 p-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-mono text-mono-sm text-secondary">
                      <span className="material-symbols-outlined text-[16px]">menu_book</span>
                      <span>Source: {q.sourceCitation}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenPassages((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      {passageOpen ? 'Hide passage' : 'View passage'}
                      <span className="material-symbols-outlined text-[16px]">
                        {passageOpen ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>
                  </div>
                  {passageOpen && (
                    <blockquote className="mt-2 border-l-2 border-secondary pl-3 font-body text-body-sm text-on-surface-variant italic">
                      “{q.sourcePassage}”
                    </blockquote>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Right 4 cols: Publish Settings */}
        <aside className="lg:col-span-4 lg:sticky lg:top-gutter-lg space-y-gutter-md">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center gap-2 border-b border-outline-variant pb-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-primary">settings</span>
              <h2 className="font-heading text-heading-md text-on-surface">Publish settings</h2>
            </div>

            <div>
              <label
                htmlFor="review-due-date"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Due date
              </label>
              <input
                id="review-due-date"
                type="date"
                value={dueIso}
                onChange={(e) => setDueIso(e.target.value)}
                className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="review-time-limit"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Time limit (minutes)
              </label>
              <input
                id="review-time-limit"
                type="number"
                min={5}
                max={120}
                value={timeLimit}
                onChange={(e) =>
                  setTimeLimit(Math.max(5, Math.min(120, Number(e.target.value) || 15)))
                }
                className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div className="rounded-md bg-surface-container-low p-gutter-sm space-y-1 font-body text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Enrolled audience</span>
                <span className="font-label text-on-surface">48 learners</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Source grounding</span>
                <span className="font-label text-success">100% cited</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Total questions</span>
                <span className="font-mono text-on-surface tabular-nums">{questions.length}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPublishModal(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary px-gutter-md py-2.5 font-label text-label-md hover:bg-primary-container cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
              Publish to 48 learners
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              Save draft
            </button>
          </div>
        </aside>
      </div>

      {/* Publish confirmation modal */}
      {showPublishModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md"
        >
          <div className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md shadow-xl meridian-surface-in">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="publish-modal-title" className="font-heading text-heading-lg text-on-surface">
                  Publish quiz to cohort?
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  “{selectedQuiz.title}” will become visible to all 48 enrolled learners with a due
                  date of {formatDueLabel(dueIso)} and a {timeLimit}-minute timer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                aria-label="Close modal"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded-md border border-outline-variant px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-primary-container cursor-pointer"
              >
                Confirm & publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
