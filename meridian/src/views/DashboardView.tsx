import { useApp } from '../context/AppContext';

export function DashboardView() {
  const { docs, topics, quizzes, assignments, learners, navigate, setSelectedQuizId } = useApp();

  const readyDocs = docs.filter((d) => d.status === 'Ready').length;
  const draftQuizzes = quizzes.filter((q) => q.status === 'Draft');
  const pendingGrading = assignments.reduce((acc, a) => acc + a.pending, 0);

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-lg">
        <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-mono-sm text-secondary uppercase tracking-wider">
              Meridian Learn · Trainer Workspace
            </span>
            <h1 className="font-display text-display-md text-on-surface tracking-tight mt-1">
              Dashboard
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Overview of CS-204 GenAI Engineering Foundations materials, assessments, and cohort progress.
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('material')}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
              Upload material
            </button>
            <button
              type="button"
              onClick={() => navigate('generate-quiz')}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              Generate quiz
            </button>
          </div>
        </div>
      </div>

      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] w-full space-y-gutter-lg">
        {/* Live KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('material')}
            className="text-left rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md hover:border-primary/50 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label text-label-sm uppercase tracking-wider">Materials</span>
              <span className="material-symbols-outlined text-[18px] text-primary">menu_book</span>
            </div>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              {docs.length}
            </div>
            <span className="font-body text-body-sm text-success">{readyDocs} ready for AI</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('topics')}
            className="text-left rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md hover:border-primary/50 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label text-label-sm uppercase tracking-wider">Topics</span>
              <span className="material-symbols-outlined text-[18px] text-secondary">category</span>
            </div>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              {topics.length}
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">Ordered sequence</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('quizzes')}
            className="text-left rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md hover:border-primary/50 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label text-label-sm uppercase tracking-wider">Quizzes</span>
              <span className="material-symbols-outlined text-[18px] text-warning">quiz</span>
            </div>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              {quizzes.length}
            </div>
            <span className="font-body text-body-sm text-warning">
              {draftQuizzes.length} awaiting review
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('learners')}
            className="text-left rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md hover:border-primary/50 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label text-label-sm uppercase tracking-wider">Learners</span>
              <span className="material-symbols-outlined text-[18px] text-primary">groups</span>
            </div>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              {learners.length}
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              {pendingGrading} submissions pending
            </span>
          </button>
        </div>

        {/* Two-column workspace summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-7 rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-heading text-heading-md text-on-surface">Recent quizzes</h2>
              <button
                type="button"
                onClick={() => navigate('quizzes')}
                className="font-label text-label-sm text-secondary hover:text-primary cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-outline-variant">
              {quizzes.slice(0, 4).map((q) => (
                <div
                  key={q.id}
                  className="py-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <div className="font-heading text-heading-sm text-on-surface truncate">
                      {q.title}
                    </div>
                    <div className="font-body text-body-sm text-on-surface-variant">
                      {q.topic} · {q.questionsCount} Qs · Due {q.dueLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedQuizId(q.id);
                      navigate(q.status === 'Draft' ? 'quiz-review-edit' : 'quiz-results-trainer');
                    }}
                    className="rounded-md border border-outline-variant px-3 py-1.5 font-label text-label-sm text-primary hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
                  >
                    {q.status === 'Draft' ? 'Review' : 'Results'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-heading text-heading-md text-on-surface">Quick actions</h2>
            </div>
            <div className="space-y-gutter-xs">
              {[
                {
                  icon: 'auto_awesome',
                  title: 'Generate new AI quiz',
                  desc: 'Create cited MCQs & fill-in-the-blanks from ready PDFs.',
                  target: 'generate-quiz' as const,
                },
                {
                  icon: 'assignment',
                  title: 'Draft hands-on assignment',
                  desc: 'Use AI Draft Generator with rubrics & instructions.',
                  target: 'assignments' as const,
                },
                {
                  icon: 'chat',
                  title: 'Open AI Tutor',
                  desc: 'Ask technical questions grounded in course concepts.',
                  target: 'ai-tutor' as const,
                },
                {
                  icon: 'verified',
                  title: 'Check AI Quality',
                  desc: 'Audit citation coverage and grounding metrics.',
                  target: 'ai-quality' as const,
                },
              ].map((action) => (
                <button
                  key={action.target}
                  type="button"
                  onClick={() => navigate(action.target)}
                  className="w-full text-left flex items-start gap-gutter-sm rounded-md border border-outline-variant p-gutter-sm hover:border-primary/50 hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px] text-secondary mt-0.5">
                    {action.icon}
                  </span>
                  <div>
                    <div className="font-heading text-heading-sm text-on-surface">{action.title}</div>
                    <div className="font-body text-body-sm text-on-surface-variant">{action.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
