import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Clock,
  FileQuestion,
  Search,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  INITIAL_PENDING_TASKS,
  RECENT_ACTIVITIES,
  UPCOMING_DEADLINES,
  WEAK_TOPICS,
} from '../data/seed';
import type { Course, NavRoute, ProfileData } from '../types';

interface TrainerDashboardProps {
  profile: ProfileData;
  courses: Course[];
  selectedCourseId: string;
  totalQuizzes: number;
  pendingGradingCount: number;
  onSelectCourse: (courseId: string) => void;
  onNavigate: (route: NavRoute, options?: { assignmentId?: string }) => void;
}

export const TrainerDashboard: React.FC<TrainerDashboardProps> = ({
  profile,
  courses,
  selectedCourseId,
  totalQuizzes,
  pendingGradingCount,
  onSelectCourse,
  onNavigate,
}) => {
  const [courseSearch, setCourseSearch] = useState('');

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) => c.title.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
  }, [courses, courseSearch]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const totalLearners = courses.reduce((s, c) => s + c.learnersCount, 0);
  const avgScore = courses.length
    ? (courses.reduce((s, c) => s + c.avgScore, 0) / courses.length).toFixed(1)
    : '0.0';

  const getDeadlineTone = (tone: 'warning' | 'secondary' | 'primary') => {
    if (tone === 'warning') return 'bg-warning-container text-on-warning-container';
    if (tone === 'secondary') return 'bg-secondary-container text-on-secondary-container';
    return 'bg-primary-container text-on-primary-container';
  };

  const getActivityIcon = (kind: (typeof RECENT_ACTIVITIES)[number]['kind']) => {
    switch (kind) {
      case 'submission':
        return { Icon: ClipboardCheck, cls: 'text-secondary' };
      case 'quiz':
        return { Icon: FileQuestion, cls: 'text-primary' };
      case 'enrollment':
        return { Icon: UserPlus, cls: 'text-success' };
      case 'upload':
        return { Icon: Upload, cls: 'text-on-surface-variant' };
    }
  };

  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* 1. Welcome Section */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
            Welcome back, {profile.name}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            Here&apos;s your teaching overview across your active cohorts.
          </p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs rounded-full bg-secondary-container text-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-sm">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{profile.role} Role · Applied AI Academy</span>
        </span>
      </section>

      {/* 2. Overview Metric Cards */}
      <section
        aria-label="Trainer overview metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md items-stretch"
      >
        <article className="meridian-card-hover h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">My Courses</h2>
            <BookOpen className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-headline-lg text-on-surface tabular-nums">
              {courses.length}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Assigned active cohorts
            </p>
          </div>
        </article>

        <article className="meridian-card-hover h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Total Learners</h2>
            <Users className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-headline-lg text-on-surface tabular-nums">
              {totalLearners}
            </p>
            <p className="font-body text-body-sm text-success">+4 enrolled this week</p>
          </div>
        </article>

        <article className="meridian-card-hover h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Active Quizzes</h2>
            <FileQuestion className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-headline-lg text-on-surface tabular-nums">
              {totalQuizzes}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Published &amp; open for attempts
            </p>
          </div>
        </article>

        <article className="meridian-card-hover h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Pending Grading</h2>
            <Clock className="w-5 h-5 text-warning shrink-0" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-headline-lg text-on-surface tabular-nums">
              {pendingGradingCount}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Submissions awaiting review
            </p>
          </div>
        </article>
      </section>

      {/* 3. My Courses Grid */}
      <section id="courses" aria-label="My Courses" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">My Courses</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Select a course to inspect enrolled learners, unique UIDs, and progress.
            </p>
          </div>
          <div className="relative min-w-[240px] w-full sm:w-auto">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Filter courses by title or ID…"
              aria-label="Filter courses"
              className="w-full pl-9 pr-gutter-md py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((c) => {
              const isActive = c.id === activeCourse.id;
              return (
                <article
                  key={c.id}
                  onClick={() => onSelectCourse(c.id)}
                  className={`meridian-card-hover h-full bg-surface-container-lowest border rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md cursor-pointer ${
                    isActive ? 'border-primary ring-1 ring-primary/15' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-primary">{c.id}</span>
                      <span className="rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                        {c.status}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-on-surface">{c.title}</h3>
                    <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                      {c.desc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {c.learnersCount} learners · {c.topics} topics
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCourse(c.id);
                      }}
                      className={`rounded px-gutter-sm py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant text-primary hover:bg-surface-container-low'
                      }`}
                    >
                      {isActive ? 'Selected' : 'View Course'}
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="md:col-span-3 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                No courses match &ldquo;{courseSearch}&rdquo;.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Course Details & Learner Roster */}
      <section
        id="learners"
        aria-label="Course details and learner progress"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center rounded bg-primary-container text-on-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm">
                {activeCourse.id}
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface">
                {activeCourse.title}
              </h2>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {activeCourse.learnersCount} enrolled learners · {activeCourse.topics} topics ·{' '}
              {activeCourse.materialsIndexed} materials indexed
            </p>
          </div>
          <span className="font-label text-label-sm text-secondary">
            Showing learner roster &amp; UIDs
          </span>
        </div>

        <div className="border border-outline-variant rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                  Unique UID
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                  Learner
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                  Course ID
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                  Progress
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {activeCourse.learners.map((l) => (
                <tr key={l.uid} className="hover:bg-primary/[0.03] transition-colors">
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                    {l.uid}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface whitespace-nowrap">
                    {l.name}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant whitespace-nowrap">
                    {activeCourse.id}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-28 h-2 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full bg-secondary rounded-full transition-[width] duration-300"
                          style={{ width: `${l.progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-mono-sm tabular-nums">{l.progress}%</span>
                    </div>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                    {l.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Upcoming Deadlines */}
      <section
        aria-label="Upcoming Deadlines"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Upcoming Deadlines</h2>
          <span className="font-label text-label-sm text-on-surface-variant">Next 7 days</span>
        </div>
        <div className="flex flex-col gap-gutter-sm">
          {UPCOMING_DEADLINES.map((d) => (
            <article
              key={d.id}
              className="meridian-card-hover rounded border border-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span className="font-title text-title-md text-on-surface">{d.title}</span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {d.courseLabel} · {d.dueDate}
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <span
                  className={`rounded-full px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums ${getDeadlineTone(
                    d.tone
                  )}`}
                >
                  {d.daysLeft}d left
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(d.targetRoute, { assignmentId: d.assignmentId })}
                  className="rounded border border-outline-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-primary hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
                >
                  Open
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Pending Tasks */}
      <section
        aria-label="Pending Tasks"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Pending Tasks</h2>
          <span className="rounded-full bg-warning-container text-on-warning-container px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums">
            {INITIAL_PENDING_TASKS.length} items
          </span>
        </div>
        <div className="flex flex-col gap-gutter-sm">
          {INITIAL_PENDING_TASKS.map((t) => (
            <div
              key={t.id}
              className="rounded border border-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span
                  className={`font-label text-label-md ${
                    t.isError ? 'text-error' : 'text-on-surface'
                  }`}
                >
                  {t.title}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">{t.subtitle}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(t.targetRoute, { assignmentId: t.assignmentId })}
                className={`rounded px-gutter-sm py-gutter-xs font-label text-label-sm shrink-0 cursor-pointer whitespace-nowrap transition-colors ${
                  t.variant === 'primary'
                    ? 'bg-primary text-on-primary hover:bg-on-primary-container'
                    : 'border border-outline-variant text-primary hover:bg-surface-container-low'
                }`}
              >
                {t.ctaLabel}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Learner Performance & Analytics */}
      <section
        id="analytics"
        aria-label="Learner Performance and Analytics"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Learner Performance &amp; Analytics
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Average quiz scores, course comparison &amp; weak-topic overview
            </p>
          </div>
          <span className="rounded-full bg-surface-container-low text-on-surface-variant px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums">
            Avg {avgScore}%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="rounded border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">
              Course-wise Average Score
            </span>
            <div className="flex flex-col gap-gutter-sm">
              {courses.map((c, idx) => (
                <div key={c.id} className="flex flex-col gap-1">
                  <div className="flex justify-between font-body text-body-sm gap-2">
                    <span className="truncate">
                      {c.id} {c.title.split(' ').slice(0, 2).join(' ')}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">{c.avgScore}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        idx === 1 ? 'bg-secondary' : 'bg-primary'
                      }`}
                      style={{ width: `${c.avgScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">
              Weak Topics Requiring Review
            </span>
            <div className="flex flex-col gap-gutter-sm">
              {WEAK_TOPICS.map((w) => (
                <div
                  key={w.topic}
                  className="flex items-center justify-between font-body text-body-sm gap-2"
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
          </div>
        </div>
      </section>

      {/* 8. Recent Activity */}
      <section
        aria-label="Recent Activity"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-headline-md text-on-surface">Recent Activity</h2>
        <ul className="flex flex-col gap-gutter-sm">
          {RECENT_ACTIVITIES.map((act, index) => {
            const { Icon, cls } = getActivityIcon(act.kind);
            const isLast = index === RECENT_ACTIVITIES.length - 1;
            return (
              <li
                key={act.id}
                className={`flex items-start gap-gutter-sm ${
                  isLast ? '' : 'pb-gutter-sm border-b border-outline-variant'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 mt-0.5 ${cls}`} aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-on-surface">
                    {act.actor ? <strong>{act.actor}</strong> : null}{' '}
                    {act.action}{' '}
                    <strong>{act.target}</strong>
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {act.meta}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
