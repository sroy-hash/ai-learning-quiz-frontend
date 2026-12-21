import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEFAULT_WEEK3_QUESTIONS } from '../data/seedData';
import type { LearnerAttemptAnswer } from '../types';

export function TakeQuizView() {
  const { selectedQuiz, setQuizzes, setLearnerResult, navigate, showToast } = useApp();

  const questions = selectedQuiz?.questions?.length
    ? selectedQuiz.questions
    : DEFAULT_WEEK3_QUESTIONS;

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [fibAnswers, setFibAnswers] = useState<Record<string, string>>({});
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setMcqAnswers({});
    setFibAnswers({});
    setElapsedSec(0);
  }, [selectedQuiz?.id]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const answeredCount = questions.reduce((acc, q) => {
    if (q.type === 'mcq' && typeof mcqAnswers[q.id] === 'number') return acc + 1;
    if (q.type === 'fib' && (fibAnswers[q.id] || '').trim().length > 0) return acc + 1;
    return acc;
  }, 0);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let correctCount = 0;
    const answers: LearnerAttemptAnswer[] = questions.map((q) => {
      if (q.type === 'mcq') {
        const pickedIdx = mcqAnswers[q.id];
        const correctIdx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
        const isCorrect = pickedIdx === correctIdx;
        if (isCorrect) correctCount += 1;
        return {
          questionId: q.id,
          topic: q.topic,
          prompt: q.prompt,
          userAnswer:
            typeof pickedIdx === 'number' && q.options?.[pickedIdx]
              ? q.options[pickedIdx]
              : 'No answer selected',
          correctAnswer: q.options?.[correctIdx] || 'Correct option',
          isCorrect,
          explanation: q.explanation,
        };
      }

      const rawInput = (fibAnswers[q.id] || '').trim();
      const accepted = q.acceptedAnswers || [];
      const isCorrect = accepted.some(
        (ans) => ans.trim().toLowerCase() === rawInput.toLowerCase()
      );
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        topic: q.topic,
        prompt: q.prompt,
        userAnswer: rawInput || 'No answer entered',
        correctAnswer: accepted[0] || 'Expected term',
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalCount = questions.length;
    const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const completedDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    setLearnerResult({
      quizId: selectedQuiz.id,
      quizTitle: selectedQuiz.title,
      learnerName: 'Maya Patel',
      completedDate,
      duration: formatDuration(elapsedSec),
      scorePct,
      correctCount,
      totalCount,
      answers,
    });

    setQuizzes((prev) =>
      prev.map((quiz) =>
        quiz.id === selectedQuiz.id
          ? {
              ...quiz,
              learnerStatus: 'Completed',
              learnerScore: `${scorePct}%`,
            }
          : quiz
      )
    );

    showToast(`Quiz submitted — you scored ${scorePct}%!`, 'success');
    navigate('quiz-result');
  };

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Sticky header with progress */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md sticky top-0 z-20">
        <div className="max-w-3xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <button
              type="button"
              onClick={() => navigate('quizzes')}
              className="inline-flex items-center gap-1 font-label text-label-sm text-secondary hover:text-primary mb-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">arrow_back</span>
              Exit to Quizzes
            </button>
            <h1 className="font-heading text-heading-lg text-on-surface">{selectedQuiz.title}</h1>
          </div>
          <div className="flex items-center gap-gutter-md font-mono text-mono-sm text-on-surface">
            <span className="inline-flex items-center gap-1 bg-surface-container-low px-2.5 py-1 rounded-sm">
              <span className="material-symbols-outlined text-[16px] text-secondary">timer</span>
              {formatDuration(elapsedSec)} / {selectedQuiz.timeLimit}m
            </span>
            <span className="text-on-surface-variant tabular-nums">
              {answeredCount}/{questions.length} answered
            </span>
          </div>
        </div>
        <div className="max-w-3xl mt-2 h-1.5 w-full rounded-full bg-surface-container-low overflow-hidden">
          <div
            className="h-full bg-secondary transition-all duration-200"
            style={{
              width: `${questions.length ? Math.round((answeredCount / questions.length) * 100) : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-3xl w-full space-y-gutter-md"
      >
        {questions.map((q, idx) => (
          <section
            key={q.id}
            className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono-sm bg-primary/10 text-primary px-2 py-0.5 rounded-sm">
                Q{idx + 1}
              </span>
              <span className="font-body text-body-sm text-secondary">{q.topic}</span>
            </div>

            <h2 className="font-heading text-heading-md text-on-surface">{q.prompt}</h2>

            {q.type === 'mcq' && q.options && (
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const selected = mcqAnswers[q.id] === optIdx;
                  return (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-gutter-sm rounded-md border px-gutter-md py-3 cursor-pointer transition-colors ${
                        selected
                          ? 'border-primary bg-primary/[0.06] text-on-surface'
                          : 'border-outline-variant bg-surface hover:bg-surface-container-low/60 text-on-surface'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`take-${q.id}`}
                        checked={selected}
                        onChange={() =>
                          setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className="h-4 w-4 accent-primary shrink-0"
                      />
                      <span className="font-body text-body-md">{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {q.type === 'fib' && (
              <div>
                <label
                  htmlFor={`fib-${q.id}`}
                  className="block font-label text-label-sm text-on-surface-variant mb-1.5"
                >
                  Type your answer
                </label>
                <input
                  id={`fib-${q.id}`}
                  type="text"
                  value={fibAnswers[q.id] || ''}
                  onChange={(e) =>
                    setFibAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Enter exact function or keyword…"
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2.5 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            )}
          </section>
        ))}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => navigate('quizzes')}
            className="rounded-md border border-outline-variant px-gutter-md py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-md hover:bg-primary-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            Submit quiz
          </button>
        </div>
      </form>
    </div>
  );
}
