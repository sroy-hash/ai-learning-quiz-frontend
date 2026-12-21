import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { WEAK_TOPICS } from '../data/seed';
import type {
  Assignment,
  Course,
  MaterialItem,
  NavRoute,
  QuizItem,
  TutorMessage,
} from '../types';

export const CoursesView: React.FC<{
  courses: Course[];
  onOpenCourse: (courseId: string) => void;
}> = ({ courses, onOpenCourse }) => (
  <div className="meridian-enter flex flex-col gap-gutter-lg">
    <div className="flex flex-col gap-gutter-xs">
      <h1 className="font-headline text-headline-lg text-on-surface">My Courses</h1>
      <p className="font-body text-body-md text-on-surface-variant">
        Active cohorts assigned to your trainer workspace.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
      {courses.map((c) => (
        <article
          key={c.id}
          className="meridian-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-primary">{c.id}</span>
              <span className="rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                {c.status}
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-on-surface">{c.title}</h2>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">{c.desc}</p>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant font-mono text-mono-sm tabular-nums">
              <div>
                <div className="text-on-surface-variant text-[11px]">Learners</div>
                <div className="text-on-surface font-semibold">{c.learnersCount}</div>
              </div>
              <div>
                <div className="text-on-surface-variant text-[11px]">Topics</div>
                <div className="text-on-surface font-semibold">{c.topics}</div>
              </div>
              <div>
                <div className="text-on-surface-variant text-[11px]">Avg score</div>
                <div className="text-primary font-semibold">{c.avgScore}%</div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenCourse(c.id)}
            className="w-full rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer transition-colors"
          >
            Inspect Roster
          </button>
        </article>
      ))}
    </div>
  </div>
);

export const MaterialsView: React.FC<{
  materials: MaterialItem[];
  onRetry: (id: string) => void;
}> = ({ materials, onRetry }) => (
  <div className="meridian-enter flex flex-col gap-gutter-lg">
    <div className="flex flex-col gap-gutter-xs">
      <h1 className="font-headline text-headline-lg text-on-surface">Materials &amp; Topics</h1>
      <p className="font-body text-body-md text-on-surface-variant">
        Indexed course documents used for quiz generation and citation grounding.
      </p>
    </div>

    <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead className="bg-surface-container-low border-b border-outline-variant">
          <tr>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
              Document
            </th>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
              Course
            </th>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
              Size
            </th>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
              Topics
            </th>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
              Status
            </th>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface text-right">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {materials.map((m) => (
            <tr key={m.id} className="hover:bg-primary/[0.03] transition-colors">
              <td className="px-gutter-md py-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-on-surface">{m.name}</span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {m.type} · {m.uploadedAt}
                    </span>
                  </div>
                </div>
              </td>
              <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-primary">
                {m.courseId}
              </td>
              <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {m.size}
              </td>
              <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">
                {m.topics}
              </td>
              <td className="px-gutter-md py-gutter-sm">
                {m.status === 'Ready' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Ready
                  </span>
                )}
                {m.status === 'Processing' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm">
                    <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                    Processing
                  </span>
                )}
                {m.status === 'Timeout' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-error-container text-on-error-container px-gutter-sm py-0.5 font-label text-label-sm">
                    <AlertCircle className="w-3 h-3" aria-hidden="true" />
                    Timeout
                  </span>
                )}
              </td>
              <td className="px-gutter-md py-gutter-sm text-right">
                {m.status === 'Timeout' ? (
                  <button
                    type="button"
                    onClick={() => onRetry(m.id)}
                    className="inline-flex items-center gap-1 rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-surface-container-low cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    Retry Upload
                  </button>
                ) : (
                  <span className="font-body text-body-sm text-on-surface-variant">Indexed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const LearnersView: React.FC<{ courses: Course[] }> = ({ courses }) => {
  const [query, setQuery] = useState('');
  const allLearners = useMemo(
    () =>
      courses.flatMap((c) =>
        c.learners.map((l) => ({ ...l, courseId: c.id, courseTitle: c.title }))
      ),
    [courses]
  );
  const filtered = allLearners.filter((l) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.uid.toLowerCase().includes(q) ||
      l.courseId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Learners</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Enrolled learner directory across all assigned courses.
          </p>
        </div>
        <div className="relative min-w-[240px]">
          <Search
            className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, UID, or course…"
            className="w-full pl-9 pr-gutter-md py-2 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-md focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                Unique UID
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                Learner
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                Course
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                Progress
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                Quiz Avg
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {filtered.map((l) => (
              <tr key={`${l.courseId}-${l.uid}`} className="hover:bg-primary/[0.03]">
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-primary tabular-nums">
                  {l.uid}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <div className="font-label text-label-md text-on-surface">{l.name}</div>
                  <div className="font-body text-body-sm text-on-surface-variant">{l.email}</div>
                </td>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                  {l.courseId}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <div className="w-24 h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${l.progress}%` }}
                      />
                    </div>
                    <span className="font-mono text-mono-sm tabular-nums">{l.progress}%</span>
                  </div>
                </td>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums">
                  {l.quizAvg}%
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant">
                  {l.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const QuizzesView: React.FC<{
  quizzes: QuizItem[];
  onPublish: (quizId: string) => void;
}> = ({ quizzes, onPublish }) => (
  <div className="meridian-enter flex flex-col gap-gutter-lg">
    <div className="flex flex-col gap-gutter-xs">
      <h1 className="font-headline text-headline-lg text-on-surface">Quizzes</h1>
      <p className="font-body text-body-md text-on-surface-variant">
        Review AI-drafted quizzes and monitor published learner attempts.
      </p>
    </div>

    <div className="flex flex-col gap-gutter-sm">
      {quizzes.map((q) => (
        <article
          key={q.id}
          className="meridian-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-primary">{q.courseId}</span>
              <span
                className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                  q.status === 'Published'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {q.status}
              </span>
            </div>
            <h2 className="font-title text-title-md text-on-surface">{q.title}</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {q.questionsCount} questions · {q.attempts} attempts ·{' '}
              {q.avgScore !== null ? `Avg ${q.avgScore}%` : 'No attempts yet'} · {q.dueLabel}
            </span>
          </div>

          {q.status === 'Draft' ? (
            <button
              type="button"
              onClick={() => onPublish(q.id)}
              className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer whitespace-nowrap"
            >
              Publish Quiz
            </button>
          ) : (
            <span className="font-label text-label-sm text-success">Live for learners</span>
          )}
        </article>
      ))}
    </div>
  </div>
);

export const AssignmentsView: React.FC<{
  assignments: Assignment[];
  onGradeAssignment: (assignmentId: string) => void;
}> = ({ assignments, onGradeAssignment }) => (
  <div className="meridian-enter flex flex-col gap-gutter-lg">
    <div className="flex flex-col gap-gutter-xs">
      <h1 className="font-headline text-headline-lg text-on-surface">Assignments</h1>
      <p className="font-body text-body-md text-on-surface-variant">
        Select an assignment to open the submission grading workspace.
      </p>
    </div>

    <div className="flex flex-col gap-gutter-sm">
      {assignments.map((a) => {
        const localGraded = a.submissions.filter((s) => s.status === 'Graded').length;
        const graded = Math.min(a.submittedBase, a.gradedBase + localGraded);
        const awaiting = Math.max(0, a.submittedBase - graded);
        return (
          <article
            key={a.id}
            className="meridian-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
          >
            <div className="flex items-start gap-gutter-md min-w-0">
              <ClipboardList className="w-5 h-5 text-primary shrink-0 mt-1" aria-hidden="true" />
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-primary">{a.courseId}</span>
                  <span
                    className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                      a.status === 'Open'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-on-surface">{a.title}</h2>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  Due {a.dueLabel} · {a.submittedBase}/{a.enrolled} submitted · {awaiting} awaiting
                  grading
                </span>
              </div>
            </div>

            {a.submissions.length > 0 ? (
              <button
                type="button"
                onClick={() => onGradeAssignment(a.id)}
                className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer whitespace-nowrap"
              >
                Grade Submissions
              </button>
            ) : (
              <span className="font-label text-label-sm text-on-surface-variant">
                Not yet published
              </span>
            )}
          </article>
        );
      })}
    </div>
  </div>
);

export const AnalyticsView: React.FC<{
  courses: Course[];
  onNavigate: (route: NavRoute) => void;
}> = ({ courses, onNavigate }) => {
  const avg = courses.length
    ? (courses.reduce((s, c) => s + c.avgScore, 0) / courses.length).toFixed(1)
    : '0.0';
  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Results &amp; Analytics
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Cohort quiz performance and topics requiring additional instruction.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('quality')}
          className="rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
        >
          View AI Quality Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Course-wise Average Score
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              Overall {avg}%
            </span>
          </div>
          <div className="flex flex-col gap-gutter-md">
            {courses.map((c, idx) => (
              <div key={c.id} className="flex flex-col gap-1">
                <div className="flex justify-between font-body text-body-sm">
                  <span>
                    {c.id} · {c.title}
                  </span>
                  <span className="font-mono tabular-nums">{c.avgScore}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full ${idx === 1 ? 'bg-secondary' : 'bg-primary'}`}
                    style={{ width: `${c.avgScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Weak Topics Requiring Review
          </h2>
          <div className="divide-y divide-outline-variant">
            {WEAK_TOPICS.map((w) => (
              <div
                key={w.topic}
                className="py-gutter-sm flex items-center justify-between font-body text-body-md"
              >
                <span>{w.topic}</span>
                <span
                  className={`rounded px-gutter-sm py-0.5 font-mono text-mono-sm tabular-nums ${
                    w.tone === 'warning'
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-secondary-container text-on-secondary-container'
                  }`}
                >
                  {w.score}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export const TutorView: React.FC<{
  messages: TutorMessage[];
  onSendMessage: (prompt: string) => void;
}> = ({ messages, onSendMessage }) => {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft('');
  };

  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-on-surface">AI Tutor</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Citation-grounded Q&amp;A preview based on your indexed course materials.
        </p>
      </div>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col overflow-hidden min-h-[420px]">
        <div className="flex-1 p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col gap-1 max-w-2xl ${
                m.role === 'user' ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <div
                className={`rounded-md p-gutter-md font-body text-body-md ${
                  m.role === 'user'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface border border-outline-variant'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-1 font-label text-label-sm text-secondary mb-1">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Course-grounded response</span>
                  </div>
                )}
                <p className="text-pretty">{m.content}</p>
                {m.citations && m.citations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-outline-variant/60">
                    {m.citations.map((c) => (
                      <span
                        key={c}
                        className="rounded bg-surface-container-lowest border border-outline-variant px-2 py-0.5 font-mono text-[11px] text-on-surface-variant"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                {m.time}
              </span>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-gutter-md border-t border-outline-variant bg-surface-container-low flex items-center gap-gutter-sm"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about RAG chunking, pending grading, or weak topics…"
            className="flex-1 rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-body-md focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-on-primary-container cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
};
