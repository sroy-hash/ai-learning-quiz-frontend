import { useApp } from '../context/AppContext';

export function QuizResultLearnerView() {
  const { learnerResult, role, navigate, openTutorWithContext } = useApp();

  const handleAskTutor = (promptText: string) => {
    openTutorWithContext(promptText);
  };

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Header */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md">
        <button
          type="button"
          onClick={() => navigate(role === 'trainer' ? 'quiz-results-trainer' : 'quizzes')}
          className="inline-flex items-center gap-1 font-label text-label-md text-secondary hover:text-primary mb-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          {role === 'trainer' ? 'Back to Quiz Results' : 'Back to Quizzes'}
        </button>
        <h1 className="font-display text-display-md text-on-surface tracking-tight">
          {learnerResult.quizTitle}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant mt-0.5">
          Attempt by {learnerResult.learnerName}
        </p>
      </div>

      {/* Main stacked container faithful to Quiz_Result__Mobile_.html & clean on desktop */}
      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-3xl w-full space-y-gutter-lg">
        {/* Score summary card */}
        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="h-20 w-20 rounded-full border-4 border-secondary/25 bg-secondary/10 flex flex-col items-center justify-center shrink-0">
              <span className="font-display text-display-sm text-primary tabular-nums leading-none">
                {learnerResult.scorePct}%
              </span>
            </div>
            <div>
              <div className="font-heading text-heading-lg text-on-surface">
                {learnerResult.correctCount} / {learnerResult.totalCount} correct
              </div>
              <div className="font-body text-body-sm text-on-surface-variant mt-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">calendar_today</span>
                  {learnerResult.completedDate}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  {learnerResult.duration}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              handleAskTutor(
                `I scored ${learnerResult.scorePct}% (${learnerResult.correctCount}/${learnerResult.totalCount}) on "${learnerResult.quizTitle}". Can you help me review my missed questions and strengthen the weak concepts?`
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary text-on-primary px-gutter-md py-2.5 font-label text-label-md hover:bg-primary-container cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            Ask the tutor
          </button>
        </section>

        {/* Breakdown header */}
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-heading-md text-on-surface">Question breakdown</h2>
          <span className="font-label text-label-sm text-on-surface-variant">
            {learnerResult.answers.length} reviewed items
          </span>
        </div>

        {/* Question breakdown cards */}
        <div className="space-y-gutter-md">
          {learnerResult.answers.map((ans, idx) => (
            <article
              key={ans.questionId}
              className={`rounded-lg bg-surface-container-lowest border p-gutter-md space-y-gutter-sm ${
                ans.isCorrect ? 'border-outline-variant' : 'border-error/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-sm text-primary bg-primary/10 px-2 py-0.5 rounded-sm">
                    Q{idx + 1}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">{ans.topic}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-sm px-2 py-[2px] font-label text-label-sm ${
                    ans.isCorrect
                      ? 'bg-success-container text-success'
                      : 'bg-error-container text-error'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {ans.isCorrect ? 'check_circle' : 'cancel'}
                  </span>
                  {ans.isCorrect ? 'Correct' : 'Incorrect'}
                </span>
              </div>

              <p className="font-heading text-heading-sm text-on-surface">{ans.prompt}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs">
                <div
                  className={`rounded-md border px-3 py-2 ${
                    ans.isCorrect
                      ? 'border-success/40 bg-success-container/35'
                      : 'border-error/40 bg-error-container/35'
                  }`}
                >
                  <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                    Your answer
                  </div>
                  <div
                    className={`font-body text-body-sm mt-0.5 ${
                      ans.isCorrect ? 'text-success' : 'text-error'
                    }`}
                  >
                    {ans.userAnswer}
                    {ans.isCorrect ? ' (Correct)' : ''}
                  </div>
                </div>

                {!ans.isCorrect && (
                  <div className="rounded-md border border-success/40 bg-success-container/35 px-3 py-2">
                    <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                      Correct answer
                    </div>
                    <div className="font-body text-body-sm text-success mt-0.5">
                      {ans.correctAnswer}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-md bg-surface-container-low p-gutter-sm font-body text-body-sm text-on-surface-variant">
                <span className="font-label text-on-surface mr-1">Explanation:</span>
                {ans.explanation}
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    handleAskTutor(
                      `Quiz question (${ans.topic}): "${ans.prompt}". My answer was "${ans.userAnswer}" and the correct answer is "${ans.correctAnswer}". Can you explain this step by step with a brief example?`
                    )
                  }
                  className="inline-flex items-center gap-1 font-label text-label-sm text-secondary hover:text-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  Ask the tutor about this
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
