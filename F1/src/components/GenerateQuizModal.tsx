import React, { useState } from 'react';
import { Course, QuizQuestion } from '../types';
import { Icon } from './Icon';
import { useApp } from '../context/AppContext';

export function GenerateQuizModal({
  course,
  onClose,
}: {
  course: Course;
  onClose: () => void;
}) {
  const { addQuiz, trackAiRequest } = useApp();
  const [topicId, setTopicId] = useState(course.topics[0]?.id ?? '');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [questionCount, setQuestionCount] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState<{
    title: string;
    questions: QuizQuestion[];
  } | null>(null);

  const selectedTopic = course.topics.find((t) => t.id === topicId);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGenerated(null);

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          topicTitle: selectedTopic?.title,
          difficulty,
          questionCount,
          materials: course.materials.map((m) => ({ title: m.title, summary: m.summary })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Quiz generation failed.');
      }

      const questions: QuizQuestion[] = (payload.questions ?? []).map(
        (q: Omit<QuizQuestion, 'id'>, idx: number) => ({
          ...q,
          id: `gen-q-${Date.now()}-${idx}`,
        })
      );

      setGenerated({
        title: payload.title || `${selectedTopic?.title ?? course.title} Quiz`,
        questions,
      });
      trackAiRequest(850, 420);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate quiz right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (status: 'Published' | 'Draft') => {
    if (!generated) return;
    addQuiz({
      courseId: course.id,
      title: generated.title,
      difficulty,
      timeLimitMin: Math.max(10, generated.questions.length * 5),
      dueDate: 'Dec 30',
      status,
      questions: generated.questions,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[1px] flex items-center justify-center p-gutter-md overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gen-quiz-title"
        className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md my-auto max-h-[90vh] overflow-y-auto"
      >
        <header className="flex items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-secondary-container text-secondary shrink-0">
              <Icon name="auto_awesome" className="text-title-md" />
            </span>
            <div>
              <h2 id="gen-quiz-title" className="font-headline text-headline-sm text-on-surface">
                AI Quiz Generator
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">{course.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close generator"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low"
          >
            <Icon name="close" className="text-title-md" />
          </button>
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

        {!generated ? (
          <form onSubmit={handleGenerate} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="gen-topic" className="font-label text-label-md text-on-surface">
                Course topic
              </label>
              <select
                id="gen-topic"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="">All course topics</option>
                {course.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {String(t.order).padStart(2, '0')} · {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="gen-diff" className="font-label text-label-md text-on-surface">
                  Difficulty
                </label>
                <select
                  id="gen-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                  className="w-full rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="gen-count" className="font-label text-label-md text-on-surface">
                  Number of questions
                </label>
                <input
                  id="gen-count"
                  type="number"
                  min={1}
                  max={8}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded bg-surface-container-low border border-outline-variant p-gutter-sm font-body text-body-sm text-on-surface-variant">
              Grounded against {course.materials.length} course material
              {course.materials.length === 1 ? '' : 's'}. Generated questions will be available to
              review before publishing.
            </div>

            <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-md hover:bg-on-secondary-container disabled:opacity-60"
              >
                <Icon name="auto_awesome" className="text-title-md" />
                <span>{loading ? 'Generating...' : 'Generate Questions'}</span>
              </button>
            </footer>
          </form>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            <div className="rounded bg-surface-container-low border border-outline-variant p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-xs">
              <span className="font-title text-title-md text-on-surface">{generated.title}</span>
              <span className="font-label text-label-sm text-secondary">
                {generated.questions.length} generated MCQs · {difficulty}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {generated.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded border border-outline-variant bg-surface p-gutter-md flex flex-col gap-gutter-xs"
                >
                  <p className="font-label text-label-md text-on-surface">
                    {idx + 1}. {q.question}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-body-sm">
                    {q.options.map((opt, oi) => (
                      <li
                        key={oi}
                        className={`rounded border px-2 py-1 ${
                          oi === q.correctIndex
                            ? 'border-success bg-success-container/40 text-on-success-container font-medium'
                            : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant'
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}. {opt}
                      </li>
                    ))}
                  </ul>
                  <span className="font-mono text-mono-sm text-primary">Source: {q.source}</span>
                </div>
              ))}
            </div>

            <footer className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setGenerated(null)}
                className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low"
              >
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => handleSave('Draft')}
                className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-surface-container-low"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSave('Published')}
                className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
              >
                Publish Quiz
              </button>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}
