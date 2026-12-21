import { useMemo, useState } from 'react';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import type { QuizLearnerRow } from '../types';

const SCORE_BUCKETS = [
  { label: '0–49%', count: 1, tone: 'bg-error/70' },
  { label: '50–59%', count: 2, tone: 'bg-warning/80' },
  { label: '60–69%', count: 3, tone: 'bg-secondary/50' },
  { label: '70–79%', count: 6, tone: 'bg-secondary/80' },
  { label: '80–89%', count: 8, tone: 'bg-primary/85' },
  { label: '90–100%', count: 4, tone: 'bg-success/85' },
];

const HARDEST_QUESTIONS = [
  {
    code: 'Q1',
    title: 'asyncio.gather() exception propagation when return_exceptions=False',
    pct: 38,
    topic: 'AsyncIO Event Loops',
    note: 'Most learners expected sibling tasks to finish before raising.',
  },
  {
    code: 'Q3',
    title: 'Offloading blocking synchronous I/O inside an async endpoint',
    pct: 46,
    topic: 'Non-blocking I/O',
    note: 'Common confusion between asyncio.sleep(0) and asyncio.to_thread().',
  },
  {
    code: 'Q14',
    title: 'Structured cancellation semantics in asyncio.TaskGroup',
    pct: 54,
    topic: 'Structured Concurrency',
    note: 'Missed ExceptionGroup wrapping for multiple concurrent failures.',
  },
];

function avatarToneClass(tone: QuizLearnerRow['avatarTone']) {
  if (tone === 'primary') return 'bg-primary/15 text-primary';
  if (tone === 'secondary') return 'bg-secondary/15 text-secondary';
  if (tone === 'warning') return 'bg-warning-container text-warning';
  return 'bg-surface-container-low text-on-surface-variant';
}

export function QuizResultsTrainerView() {
  const { selectedQuiz, trainerResultRows, setTrainerResultRows, navigate, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'submitted' | 'pending'>('all');
  const [sortOrder, setSortOrder] = useState<'score-desc' | 'score-asc' | 'name-asc'>('score-desc');

  const maxBucket = Math.max(...SCORE_BUCKETS.map((b) => b.count), 1);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = trainerResultRows.filter((row) => {
      if (tab !== 'all' && row.status !== tab) return false;
      if (q && !row.name.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'name-asc') return a.name.localeCompare(b.name);
      const aScore = a.scorePct ?? -1;
      const bScore = b.scorePct ?? -1;
      return sortOrder === 'score-asc' ? aScore - bScore : bScore - aScore;
    });
  }, [trainerResultRows, search, tab, sortOrder]);

  const handleSendReminder = (id: string, name: string) => {
    setTrainerResultRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, reminded: true } : row))
    );
    showToast(`Reminder sent to ${name}.`, 'success');
  };

  const submittedCount = trainerResultRows.filter((r) => r.status === 'submitted').length;
  const pendingCount = trainerResultRows.filter((r) => r.status === 'pending').length;

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Header */}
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
                {selectedQuiz.title} — Results
              </h1>
              <span className="inline-flex items-center gap-1 rounded-sm bg-success-container text-success px-2 py-[3px] font-label text-label-sm">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                {selectedQuiz.status}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {selectedQuiz.topic} · {selectedQuiz.questionsCount} questions · Due{' '}
              {selectedQuiz.dueLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('quiz-review-edit')}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              Review questions
            </button>
            <button
              type="button"
              onClick={() => navigate('generate-quiz')}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              New quiz
            </button>
          </div>
        </div>
      </div>

      <CourseTabs variant="underline" active="quizzes" includeGenerate />

      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] w-full space-y-gutter-lg">
        {/* 4 KPI cards matching Stitch Quiz_Results__Trainer_.html */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Cohort average
            </span>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              79%
            </div>
            <span className="font-body text-body-sm text-success">+4% vs Week 2</span>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Highest score
            </span>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              95%
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">19 / 20 correct</span>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Lowest score
            </span>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              55%
            </div>
            <span className="font-body text-body-sm text-warning">2 learners below 60%</span>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Completion rate
            </span>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              92%
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              24 of 26 submitted
            </span>
          </div>
        </div>

        {/* Distribution + Hardest questions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          {/* Score distribution bar chart */}
          <section className="lg:col-span-7 rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg">
            <div className="flex items-center justify-between mb-gutter-md">
              <div>
                <h2 className="font-heading text-heading-md text-on-surface">Score distribution</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  24 graded submissions across 6 score bands
                </p>
              </div>
              <span className="font-mono text-mono-sm text-secondary">Median: 82%</span>
            </div>

            <div className="h-52 flex items-end justify-between gap-gutter-sm pt-6 border-b border-outline-variant">
              {SCORE_BUCKETS.map((bucket) => {
                const heightPct = Math.round((bucket.count / maxBucket) * 100);
                return (
                  <div key={bucket.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {bucket.count}
                    </span>
                    <div
                      className={`w-full max-w-[52px] rounded-t-sm ${bucket.tone} meridian-bar-in`}
                      style={{ height: `${Math.max(heightPct, 10)}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between gap-gutter-sm mt-2">
              {SCORE_BUCKETS.map((bucket) => (
                <div
                  key={bucket.label}
                  className="flex-1 text-center font-mono text-[11px] text-on-surface-variant"
                >
                  {bucket.label}
                </div>
              ))}
            </div>
          </section>

          {/* Hardest questions */}
          <section className="lg:col-span-5 rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-heading-md text-on-surface">Hardest questions</h2>
              <span className="font-label text-label-sm text-error">Needs review</span>
            </div>

            <div className="space-y-gutter-sm">
              {HARDEST_QUESTIONS.map((item) => (
                <div
                  key={item.code}
                  className="rounded-md border border-outline-variant bg-surface p-gutter-sm space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-mono-sm font-medium bg-error-container text-error px-1.5 py-0.5 rounded-sm shrink-0">
                        {item.code}
                      </span>
                      <span className="font-heading text-heading-sm text-on-surface truncate">
                        {item.topic}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm font-medium text-error tabular-nums shrink-0">
                      {item.pct}% correct
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">{item.title}</p>
                  <div className="h-1.5 w-full rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.pct < 45 ? 'bg-error' : 'bg-warning'
                      }`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                  <p className="font-body text-[12px] text-on-surface-variant">{item.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Per-learner results table */}
        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div className="p-gutter-md border-b border-outline-variant flex flex-col gap-gutter-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-low p-1 self-start">
              {(
                [
                  { id: 'all', label: `All (${trainerResultRows.length})` },
                  { id: 'submitted', label: `Submitted (${submittedCount})` },
                  { id: 'pending', label: `Pending (${pendingCount})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-sm px-3 py-1 font-label text-label-sm cursor-pointer transition-colors ${
                    tab === t.id
                      ? 'bg-surface-container-lowest text-primary shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-sm">
              <div className="relative">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search learner…"
                  aria-label="Search learner results"
                  className="rounded-md border border-outline-variant bg-surface pl-9 pr-3 py-1.5 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as 'score-desc' | 'score-asc' | 'name-asc')
                }
                aria-label="Sort learners"
                className="rounded-md border border-outline-variant bg-surface px-3 py-1.5 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="score-desc">Score: High to low</option>
                <option value="score-asc">Score: Low to high</option>
                <option value="name-asc">Name: A–Z</option>
              </select>
            </div>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Learner
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Score
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Submitted
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-surface-container-low/50">
                    <td className="py-gutter-sm px-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={`h-8 w-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${avatarToneClass(
                            row.avatarTone
                          )}`}
                        >
                          {row.initials}
                        </span>
                        <span className="font-heading text-heading-sm text-on-surface">
                          {row.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <span
                        className={`inline-flex items-center rounded-sm px-2 py-[2px] font-label text-label-sm ${
                          row.status === 'submitted'
                            ? 'bg-success-container text-success'
                            : 'bg-warning-container text-warning'
                        }`}
                      >
                        {row.statusLabel}
                      </span>
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {row.scoreText}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {row.duration}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-sm text-on-surface-variant">
                      {row.submittedLabel}
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-right whitespace-nowrap">
                      {row.status === 'submitted' ? (
                        <button
                          type="button"
                          onClick={() => navigate('quiz-result')}
                          className="inline-flex items-center gap-1 rounded-md border border-outline-variant px-3 py-1.5 font-label text-label-sm text-primary hover:bg-surface-container-low cursor-pointer"
                        >
                          View attempt
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={row.reminded}
                          onClick={() => handleSendReminder(row.id, row.name)}
                          className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 font-label text-label-sm cursor-pointer ${
                            row.reminded
                              ? 'bg-surface-container-low text-on-surface-variant cursor-default'
                              : 'bg-primary text-on-primary hover:bg-primary-container'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            {row.reminded ? 'check' : 'mail'}
                          </span>
                          {row.reminded ? 'Reminded' : 'Send reminder'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile rows */}
          <div className="md:hidden divide-y divide-outline-variant">
            {filteredRows.map((row) => (
              <div key={row.id} className="p-gutter-md space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${avatarToneClass(
                        row.avatarTone
                      )}`}
                    >
                      {row.initials}
                    </span>
                    <div>
                      <div className="font-heading text-heading-sm text-on-surface">{row.name}</div>
                      <div className="font-body text-[12px] text-on-surface-variant">
                        {row.submittedLabel} · {row.duration}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {row.scoreText}
                  </span>
                </div>
                {row.status === 'submitted' ? (
                  <button
                    type="button"
                    onClick={() => navigate('quiz-result')}
                    className="w-full rounded-md border border-outline-variant py-1.5 font-label text-label-sm text-primary cursor-pointer"
                  >
                    View attempt
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={row.reminded}
                    onClick={() => handleSendReminder(row.id, row.name)}
                    className={`w-full rounded-md py-1.5 font-label text-label-sm cursor-pointer ${
                      row.reminded
                        ? 'bg-surface-container-low text-on-surface-variant'
                        : 'bg-primary text-on-primary'
                    }`}
                  >
                    {row.reminded ? 'Reminded' : 'Send reminder'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
