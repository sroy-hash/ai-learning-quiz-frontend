import { useMemo, useState } from 'react';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import type { QuizItem } from '../types';

function TrainerStatusBadge({ status }: { status: QuizItem['status'] }) {
  if (status === 'Published') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-success-container text-success px-gutter-xs py-[3px] font-label text-label-sm whitespace-nowrap shrink-0">
        <span className="material-symbols-outlined text-[14px]">check_circle</span>
        Published
      </span>
    );
  }
  if (status === 'Draft') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-warning-container text-warning px-gutter-xs py-[3px] font-label text-label-sm whitespace-nowrap shrink-0">
        <span className="material-symbols-outlined text-[14px]">edit_note</span>
        Draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm bg-surface-container-low text-on-surface-variant px-gutter-xs py-[3px] font-label text-label-sm whitespace-nowrap shrink-0">
      <span className="material-symbols-outlined text-[14px]">lock</span>
      Closed
    </span>
  );
}

function LearnerStatusBadge({ status }: { status: QuizItem['learnerStatus'] }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-success-container text-success px-gutter-xs py-[3px] font-label text-label-sm whitespace-nowrap shrink-0">
        <span className="material-symbols-outlined text-[14px]">task_alt</span>
        Completed
      </span>
    );
  }
  if (status === 'Due soon') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-warning-container text-warning px-gutter-xs py-[3px] font-label text-label-sm whitespace-nowrap shrink-0">
        <span className="material-symbols-outlined text-[14px]">schedule</span>
        Due soon
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm bg-surface-container-low text-on-surface-variant px-gutter-xs py-[3px] font-label text-label-sm whitespace-nowrap shrink-0">
      <span className="material-symbols-outlined text-[14px]">radio_button_unchecked</span>
      Not started
    </span>
  );
}

export function QuizListView() {
  const { quizzes, topics, role, setRole, setSelectedQuizId, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'due-asc' | 'due-desc' | 'title-asc'>('due-asc');

  const topicOptions = useMemo(() => {
    const names = new Set<string>();
    topics.forEach((t) => names.add(t.name));
    quizzes.forEach((q) => names.add(q.topic));
    return Array.from(names);
  }, [topics, quizzes]);

  const filteredQuizzes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = quizzes.filter((q) => {
      if (role === 'learner' && q.status === 'Draft') return false;
      const matchesSearch =
        !query ||
        q.title.toLowerCase().includes(query) ||
        q.topic.toLowerCase().includes(query);
      const matchesTopic = topicFilter === 'all' || q.topic === topicFilter;
      const currentStatus = role === 'trainer' ? q.status : q.learnerStatus;
      const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter;
      return matchesSearch && matchesTopic && matchesStatus;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'title-asc') return a.title.localeCompare(b.title);
      if (sortOrder === 'due-desc') return b.dueIso.localeCompare(a.dueIso);
      return a.dueIso.localeCompare(b.dueIso);
    });
  }, [quizzes, role, search, statusFilter, topicFilter, sortOrder]);

  const visibleCount = role === 'trainer' ? quizzes.length : quizzes.filter((q) => q.status !== 'Draft').length;
  const draftCount = quizzes.filter((q) => q.status === 'Draft').length;
  const publishedCount = quizzes.filter((q) => q.status === 'Published').length;
  const completedCount = quizzes.filter((q) => q.status !== 'Draft' && q.learnerStatus === 'Completed').length;

  const hasFilters = search.trim() !== '' || statusFilter !== 'all' || topicFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTopicFilter('all');
    setSortOrder('due-asc');
  };

  const handleAction = (quiz: QuizItem) => {
    setSelectedQuizId(quiz.id);
    if (role === 'trainer') {
      navigate(quiz.status === 'Draft' ? 'quiz-review-edit' : 'quiz-results-trainer');
    } else {
      navigate(quiz.learnerStatus === 'Completed' ? 'quiz-result' : 'take-quiz');
    }
  };

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Header band */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-gutter-md">
        <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-gutter-xs mb-1">
              <span className="font-mono text-mono-sm text-secondary uppercase tracking-wider">
                CS-204 · GenAI Engineering Foundations
              </span>
              <span className="text-outline-variant">·</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Cohort Fall 2026
              </span>
            </div>
            <h1 className="font-display text-display-md text-on-surface tracking-tight">
              Quizzes
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {role === 'trainer'
                ? 'Manage AI-generated drafts, published assessments, and cohort results.'
                : 'Complete assigned quizzes, review detailed explanations, and track your mastery.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Role switcher */}
            <div
              role="tablist"
              aria-label="View role"
              className="inline-flex items-center rounded-md border border-outline-variant bg-surface-container-low p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'learner'}
                onClick={() => {
                  setRole('learner');
                  setStatusFilter('all');
                }}
                className={`inline-flex items-center gap-1.5 rounded-sm px-gutter-sm py-1.5 font-label text-label-md whitespace-nowrap cursor-pointer transition-colors ${
                  role === 'learner'
                    ? 'bg-surface-container-lowest text-primary shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">school</span>
                Learner
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'trainer'}
                onClick={() => {
                  setRole('trainer');
                  setStatusFilter('all');
                }}
                className={`inline-flex items-center gap-1.5 rounded-sm px-gutter-sm py-1.5 font-label text-label-md whitespace-nowrap cursor-pointer transition-colors ${
                  role === 'trainer'
                    ? 'bg-surface-container-lowest text-primary shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">co_present</span>
                Trainer
              </button>
            </div>

            {role === 'trainer' && (
              <button
                type="button"
                onClick={() => navigate('generate-quiz')}
                className="inline-flex items-center gap-gutter-xs rounded-md bg-primary text-on-primary px-gutter-md py-2.5 font-label text-label-md hover:bg-primary-container cursor-pointer transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                Generate quiz
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Underline course tabs */}
      <CourseTabs variant="underline" active="quizzes" includeGenerate />

      {/* Main content */}
      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg space-y-gutter-lg max-w-[1440px] w-full">
        {/* Compact summary strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <div className="flex items-center justify-between text-on-surface-variant mb-1">
              <span className="font-label text-label-sm uppercase tracking-wider">
                {role === 'trainer' ? 'Total quizzes' : 'Assigned quizzes'}
              </span>
              <span className="material-symbols-outlined text-[18px] text-primary">quiz</span>
            </div>
            <div className="font-display text-display-md text-on-surface tabular-nums">
              {visibleCount}
            </div>
          </div>

          {role === 'trainer' ? (
            <>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label text-label-sm uppercase tracking-wider">Published</span>
                  <span className="material-symbols-outlined text-[18px] text-success">check_circle</span>
                </div>
                <div className="font-display text-display-md text-on-surface tabular-nums">
                  {publishedCount}
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label text-label-sm uppercase tracking-wider">Draft review</span>
                  <span className="material-symbols-outlined text-[18px] text-warning">edit_note</span>
                </div>
                <div className="font-display text-display-md text-on-surface tabular-nums">
                  {draftCount}
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label text-label-sm uppercase tracking-wider">Cohort avg</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">analytics</span>
                </div>
                <div className="font-display text-display-md text-on-surface tabular-nums">
                  79%
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label text-label-sm uppercase tracking-wider">Completed</span>
                  <span className="material-symbols-outlined text-[18px] text-success">task_alt</span>
                </div>
                <div className="font-display text-display-md text-on-surface tabular-nums">
                  {completedCount}
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label text-label-sm uppercase tracking-wider">Due soon</span>
                  <span className="material-symbols-outlined text-[18px] text-warning">schedule</span>
                </div>
                <div className="font-display text-display-md text-on-surface tabular-nums">
                  {quizzes.filter((q) => q.status !== 'Draft' && q.learnerStatus === 'Due soon').length}
                </div>
              </div>
              <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label text-label-sm uppercase tracking-wider">Latest score</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">grade</span>
                </div>
                <div className="font-display text-display-md text-on-surface tabular-nums">
                  85%
                </div>
              </div>
            </>
          )}
        </div>

        {/* Filter bar */}
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-sm flex-1">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quizzes or topics…"
                aria-label="Search quizzes"
                className="w-full rounded-md border border-outline-variant bg-surface pl-10 pr-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="all">All statuses</option>
              {role === 'trainer' ? (
                <>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Closed">Closed</option>
                </>
              ) : (
                <>
                  <option value="Due soon">Due soon</option>
                  <option value="Completed">Completed</option>
                  <option value="Not started">Not started</option>
                </>
              )}
            </select>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              aria-label="Filter by topic"
              className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="all">All topics</option>
              {topicOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'due-asc' | 'due-desc' | 'title-asc')}
              aria-label="Sort quizzes"
              className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="due-asc">Due date: Soonest</option>
              <option value="due-desc">Due date: Latest</option>
              <option value="title-asc">Title: A–Z</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-md border border-outline-variant px-gutter-sm py-2 font-label text-label-md text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Quiz
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Topic
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Length
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Due
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    {role === 'trainer' ? 'Cohort avg' : 'Your score'}
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredQuizzes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-gutter-2xl px-gutter-md text-center">
                      <span className="material-symbols-outlined text-[36px] text-on-surface-variant/60 mb-2 block">
                        search_off
                      </span>
                      <p className="font-heading text-heading-sm text-on-surface">
                        No quizzes match your filters
                      </p>
                      <p className="font-body text-body-md text-on-surface-variant mt-1">
                        Try clearing your search or status filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredQuizzes.map((quiz) => (
                    <tr
                      key={quiz.id}
                      className="hover:bg-surface-container-low/50 transition-colors"
                    >
                      <td className="py-gutter-md px-gutter-md">
                        <div className="font-heading text-heading-sm text-on-surface">
                          {quiz.title}
                        </div>
                        <div className="font-body text-body-sm text-on-surface-variant mt-0.5 flex items-center gap-2">
                          <span>{quiz.difficulty}</span>
                          <span>·</span>
                          <span>{quiz.timeLimit} min</span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface-variant">
                        {quiz.topic}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                        {quiz.questionsCount} Qs
                      </td>
                      <td className="py-gutter-md px-gutter-md">
                        {role === 'trainer' ? (
                          <TrainerStatusBadge status={quiz.status} />
                        ) : (
                          <LearnerStatusBadge status={quiz.learnerStatus} />
                        )}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface-variant whitespace-nowrap">
                        {quiz.dueLabel}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                        {role === 'trainer' ? quiz.cohortAvg : quiz.learnerScore}
                      </td>
                      <td className="py-gutter-md px-gutter-md text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleAction(quiz)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-gutter-sm py-1.5 font-label text-label-md cursor-pointer transition-colors ${
                            role === 'trainer' && quiz.status === 'Draft'
                              ? 'bg-primary text-on-primary hover:bg-primary-container'
                              : role === 'learner' && quiz.learnerStatus !== 'Completed'
                              ? 'bg-primary text-on-primary hover:bg-primary-container'
                              : 'border border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container-low'
                          }`}
                        >
                          {role === 'trainer' ? (
                            quiz.status === 'Draft' ? (
                              <>
                                <span className="material-symbols-outlined text-[16px]">edit</span>
                                Review & edit
                              </>
                            ) : (
                              <>
                                <span className="material-symbols-outlined text-[16px]">analytics</span>
                                View results
                              </>
                            )
                          ) : quiz.learnerStatus === 'Completed' ? (
                            <>
                              <span className="material-symbols-outlined text-[16px]">visibility</span>
                              View result
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                              Start quiz
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-gutter-md py-gutter-sm bg-surface-container-low/60 border-t border-outline-variant flex items-center justify-between text-on-surface-variant font-body text-body-sm">
            <span>
              Showing {filteredQuizzes.length} of {visibleCount} quizzes
            </span>
            <span>{role === 'trainer' ? 'Trainer view' : 'Learner view'}</span>
          </div>
        </div>

        {/* Mobile Cards (faithful to Quiz_List__Mobile_.html) */}
        <div className="md:hidden space-y-gutter-sm">
          {filteredQuizzes.length === 0 ? (
            <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-xl text-center">
              <span className="material-symbols-outlined text-[32px] text-on-surface-variant/60 mb-1 block">
                search_off
              </span>
              <p className="font-heading text-heading-sm text-on-surface">
                No quizzes match your filters
              </p>
            </div>
          ) : (
            filteredQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md space-y-gutter-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-heading-sm text-on-surface">
                      {quiz.title}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {quiz.topic}
                    </p>
                  </div>
                  {role === 'trainer' ? (
                    <TrainerStatusBadge status={quiz.status} />
                  ) : (
                    <LearnerStatusBadge status={quiz.learnerStatus} />
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 py-2 border-y border-outline-variant/60">
                  <div>
                    <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                      Length
                    </div>
                    <div className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {quiz.questionsCount} Qs · {quiz.timeLimit}m
                    </div>
                  </div>
                  <div>
                    <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                      Due
                    </div>
                    <div className="font-body text-body-sm text-on-surface">{quiz.dueLabel}</div>
                  </div>
                  <div>
                    <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                      {role === 'trainer' ? 'Avg' : 'Score'}
                    </div>
                    <div className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {role === 'trainer' ? quiz.cohortAvg : quiz.learnerScore}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAction(quiz)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 rounded-md px-gutter-md py-2 font-label text-label-md cursor-pointer transition-colors ${
                    (role === 'trainer' && quiz.status === 'Draft') ||
                    (role === 'learner' && quiz.learnerStatus !== 'Completed')
                      ? 'bg-primary text-on-primary hover:bg-primary-container'
                      : 'border border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container-low'
                  }`}
                >
                  {role === 'trainer'
                    ? quiz.status === 'Draft'
                      ? 'Review & edit'
                      : 'View results'
                    : quiz.learnerStatus === 'Completed'
                    ? 'View result'
                    : 'Start quiz'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
