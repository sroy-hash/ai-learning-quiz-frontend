import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, RefreshCw, Save, Trash2 } from 'lucide-react';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import { mockRegenerateQuestion } from '@/services/mockAiService';

export function QuizReviewEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateQuiz, updateQuizQuestions, publishQuiz } = useAppData();
  const { showToast } = useToast();

  const quiz = data.quizzes.find((q) => q.id === id);
  const [title, setTitle] = useState(quiz?.title ?? '');
  const [regenId, setRegenId] = useState<string | null>(null);

  if (!quiz) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-on-surface">Quiz not found</h1>
        <Link to="/quizzes" className="font-label text-primary hover:underline">Back to Quizzes</Link>
      </div>
    );
  }

  const handlePromptChange = (qId: string, prompt: string) => {
    updateQuizQuestions(
      quiz.id,
      quiz.questions.map((q) => (q.id === qId ? { ...q, prompt } : q))
    );
  };

  const handleOptionChange = (qId: string, optIdx: number, value: string) => {
    updateQuizQuestions(
      quiz.id,
      quiz.questions.map((q) =>
        q.id === qId
          ? { ...q, options: q.options.map((o, i) => (i === optIdx ? value : o)) }
          : q
      )
    );
  };

  const handleRegenerate = async (qId: string, topic: string) => {
    setRegenId(qId);
    try {
      const fresh = await mockRegenerateQuestion(topic, quiz.difficulty, quiz.sourceDocs?.[0]);
      updateQuizQuestions(
        quiz.id,
        quiz.questions.map((q) => (q.id === qId ? { ...fresh, id: qId } : q))
      );
      showToast('Question regenerated with updated rationale.', 'success');
    } finally {
      setRegenId(null);
    }
  };

  const handleDelete = (qId: string) => {
    updateQuizQuestions(
      quiz.id,
      quiz.questions.filter((q) => q.id !== qId)
    );
  };

  return (
    <div className="meridian-enter max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-surface-container-lowest border border-outline-variant rounded-md p-5">
        <div className="flex-1 min-w-[240px]">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`px-2 py-0.5 rounded-full font-label text-[11px] ${
                quiz.status === 'Published'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {quiz.status}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {quiz.questions.length} questions · {quiz.difficulty} · {quiz.timeLimitMin} min
            </span>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => updateQuiz(quiz.id, { title })}
            aria-label="Quiz title"
            className="w-full font-headline text-headline-sm text-on-surface bg-transparent border-b border-transparent focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              updateQuiz(quiz.id, { title });
              showToast('Quiz changes saved.', 'success');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:border-primary cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => {
              updateQuiz(quiz.id, { title });
              publishQuiz(quiz.id);
              navigate(`/courses/${quiz.courseId}/quizzes`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {quiz.status === 'Published' ? 'Update Published Quiz' : 'Publish to Learners'}
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-4">
        {quiz.questions.map((q, idx) => (
          <article
            key={q.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-mono text-[11px]">
                  Q{idx + 1}
                </span>
                <span className="font-label text-label-sm text-secondary">{q.topic}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={regenId === q.id}
                  onClick={() => handleRegenerate(q.id, q.topic)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${regenId === q.id ? 'animate-spin' : ''}`} />
                  Regenerate
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(q.id)}
                  aria-label="Delete question"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-error/40 text-error font-label text-label-sm hover:bg-error-container cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <textarea
              rows={2}
              value={q.prompt}
              onChange={(e) => handlePromptChange(q.id, e.target.value)}
              className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {q.options.map((opt, optIdx) => (
                <div
                  key={optIdx}
                  className={`flex items-center gap-2 rounded border px-3 py-2 ${
                    optIdx === q.correctIndex
                      ? 'border-success bg-success-container/30'
                      : 'border-outline-variant bg-surface'
                  }`}
                >
                  <input
                    type="radio"
                    name={`correct-${q.id}`}
                    checked={optIdx === q.correctIndex}
                    onChange={() =>
                      updateQuizQuestions(
                        quiz.id,
                        quiz.questions.map((item) =>
                          item.id === q.id ? { ...item, correctIndex: optIdx } : item
                        )
                      )
                    }
                    aria-label={`Mark option ${optIdx + 1} as correct`}
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(q.id, optIdx, e.target.value)}
                    className="flex-1 bg-transparent font-body text-body-sm text-on-surface focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="rounded bg-surface-container-low/70 p-3 flex flex-col gap-1">
              <p className="font-label text-label-sm text-on-surface-variant">Explanation &amp; Citation</p>
              <p className="font-body text-body-sm text-on-surface">{q.explanation}</p>
              <p className="font-mono text-[11px] text-secondary">{q.sourceCitation}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
