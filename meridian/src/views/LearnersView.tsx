import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import { ELIGIBLE_LEARNERS } from '../data/seedData';
import type { LearnerProfile } from '../types';

type DrawerTab = 'personal' | 'quizzes' | 'assignments' | 'analytics';

function statusBadge(st: string) {
  if (st === 'Completed') return 'bg-success-container text-on-success-container';
  if (st === 'On track') return 'bg-primary-container text-on-primary-container';
  return 'bg-warning-container text-on-warning-container';
}

export function LearnersView() {
  const { learners, setLearners } = useApp();

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [enrolFilter, setEnrolFilter] = useState('all');
  const [activityFilter, setActivityFilter] = useState('all');
  const [progressFilter, setProgressFilter] = useState('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [activeLearner, setActiveLearner] = useState<LearnerProfile | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('personal');
  const [drawerCourse, setDrawerCourse] = useState('all');

  const [addOpen, setAddOpen] = useState(false);
  const [eligibleSearch, setEligibleSearch] = useState('');
  const [selectedEligibleId, setSelectedEligibleId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const filtered = learners.filter((l) => {
    if (q && !l.name.toLowerCase().includes(q) && !l.email.toLowerCase().includes(q)) return false;
    if (courseFilter !== 'all' && !l.enrolments.some((e) => e.courseId === courseFilter))
      return false;
    if (enrolFilter !== 'all' && !l.enrolments.some((e) => e.status === enrolFilter)) return false;
    if (activityFilter !== 'all' && l.activityStatus !== activityFilter) return false;
    if (progressFilter === 'high' && l.overallProgress < 80) return false;
    if (progressFilter === 'mid' && (l.overallProgress < 50 || l.overallProgress >= 80))
      return false;
    if (progressFilter === 'low' && l.overallProgress >= 50) return false;
    return true;
  });

  const totalEnrolments = learners.reduce((s, l) => s + l.enrolments.length, 0);
  const activeCount = learners.filter((l) => l.activityStatus !== 'Needs attention').length;
  const attentionCount = learners.filter((l) => l.activityStatus === 'Needs attention').length;

  const enrolledEmails = new Set(learners.map((l) => l.email));
  const eq = eligibleSearch.trim().toLowerCase();
  const availableEligible = ELIGIBLE_LEARNERS.filter(
    (e) =>
      !enrolledEmails.has(e.email) &&
      (!eq || e.name.toLowerCase().includes(eq) || e.email.toLowerCase().includes(eq))
  );

  const openDrawer = (learner: LearnerProfile) => {
    setActiveLearner(learner);
    setDrawerTab('personal');
    setDrawerCourse('all');
  };

  const confirmEnrol = () => {
    const picked = ELIGIBLE_LEARNERS.find((e) => e.id === selectedEligibleId);
    if (!picked) return;
    const newLearner: LearnerProfile = {
      id: `l-${Date.now()}`,
      initials: picked.initials,
      name: picked.name,
      email: picked.email,
      phone: 'Not Available',
      accountStatus: 'Active',
      joined: 'Dec 16, 2026',
      activityStatus: 'On track',
      overallProgress: 0,
      enrolments: [
        {
          courseId: 'CRS-101',
          courseName: 'GenAI Engineering Foundations',
          date: 'Dec 16, 2026',
          progress: 0,
          status: 'Pending',
          completedTopics: '0 / 8 topics',
        },
      ],
      quizzes: [],
      assignments: [],
      weakTopics: [],
      activity: [
        {
          icon: 'person_add',
          text: 'Enrolled in CRS-101 GenAI Engineering Foundations',
          time: 'Dec 16, 2026 · Just now',
        },
      ],
    };
    setLearners((prev) => [newLearner, ...prev]);
    setAddOpen(false);
    setSelectedEligibleId(null);
    setEligibleSearch('');
    setFeedback(`Enrolled ${picked.name} (${picked.email}) into CRS-101.`);
  };

  const clearFilters = () => {
    setSearch('');
    setCourseFilter('all');
    setEnrolFilter('all');
    setActivityFilter('all');
    setProgressFilter('all');
  };

  const drawerEnrols = activeLearner
    ? drawerCourse === 'all'
      ? activeLearner.enrolments
      : activeLearner.enrolments.filter((e) => e.courseId === drawerCourse)
    : [];
  const drawerQuizzes = activeLearner
    ? drawerCourse === 'all'
      ? activeLearner.quizzes
      : activeLearner.quizzes.filter((qz) => qz.courseId === drawerCourse)
    : [];
  const drawerAssigns = activeLearner
    ? drawerCourse === 'all'
      ? activeLearner.assignments
      : activeLearner.assignments.filter((a) => a.courseId === drawerCourse)
    : [];

  return (
    <AppShell
      activeNav="learners"
      breadcrumbs={[
        { label: 'Dashboard', route: 'dashboard' },
        { label: 'Learners & Enrolment' },
      ]}
      headerRight={
        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums hidden md:inline">
          Wed, Dec 16, 2026
        </span>
      }
    >
      {/* Header & Tabs */}
      <section className="flex flex-col gap-gutter-md meridian-enter">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-secondary">
              Trainer Scope · Authorised Courses (CRS-101, CRS-102, CRS-103)
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Learner Directory &amp; Enrolment
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              Search and inspect unique learners across your authorised courses, quiz outcomes,
              assignment submissions, and learning analytics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedEligibleId(null);
              setEligibleSearch('');
              setAddOpen(true);
            }}
            className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person_add
            </span>
            <span>Enrol Learner</span>
          </button>
        </div>

        <CourseTabs variant="pill" active="learners" />
      </section>

      {feedback && (
        <div
          role="status"
          className="rounded-md border border-success bg-success-container text-on-success-container px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md meridian-enter"
        >
          <span className="font-body text-body-md">{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss"
            className="text-on-success-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <section aria-label="Learner directory summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">
              Total Unique Learners
            </span>
            <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
              group
            </span>
          </div>
          <span className="font-mono text-headline-lg text-on-surface tabular-nums">
            {learners.length}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Distinct individuals across courses
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">
              Total Course Enrolments
            </span>
            <span className="material-symbols-outlined text-secondary text-title-md" aria-hidden="true">
              library_books
            </span>
          </div>
          <span className="font-mono text-headline-lg text-primary tabular-nums">
            {totalEnrolments}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Sum of active &amp; completed seats
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">
              Active Learners
            </span>
            <span className="material-symbols-outlined text-success text-title-md" aria-hidden="true">
              trending_up
            </span>
          </div>
          <span className="font-mono text-headline-lg text-success tabular-nums">
            {activeCount}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Engaged in last 7 days
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">
              Requiring Attention
            </span>
            <span className="material-symbols-outlined text-warning text-title-md" aria-hidden="true">
              warning
            </span>
          </div>
          <span className="font-mono text-headline-lg text-warning tabular-nums">
            {attentionCount}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Failed quizzes or overdue tasks
          </span>
        </article>
      </section>

      {/* Search & Multi-Filter Toolbar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-wrap items-center gap-gutter-sm">
        <div className="relative flex-1 min-w-[220px]">
          <span
            className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by learner name or email…"
            aria-label="Search by learner name or email"
            className="w-full pl-10 pr-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          aria-label="Filter by course"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md px-gutter-md py-gutter-sm focus:border-primary focus:outline-none"
        >
          <option value="all">All My Courses (3)</option>
          <option value="CRS-101">CRS-101 · GenAI Engineering</option>
          <option value="CRS-102">CRS-102 · Applied LLM Systems</option>
          <option value="CRS-103">CRS-103 · Production Python</option>
        </select>
        <select
          aria-label="Filter by enrolment status"
          value={enrolFilter}
          onChange={(e) => setEnrolFilter(e.target.value)}
          className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md px-gutter-md py-gutter-sm focus:border-primary focus:outline-none"
        >
          <option value="all">Enrolment: All</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
        </select>
        <select
          aria-label="Filter by activity status"
          value={activityFilter}
          onChange={(e) => setActivityFilter(e.target.value)}
          className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md px-gutter-md py-gutter-sm focus:border-primary focus:outline-none"
        >
          <option value="all">Activity: All</option>
          <option value="On track">On track</option>
          <option value="Needs attention">Needs attention</option>
          <option value="Completed">Completed</option>
        </select>
        <select
          aria-label="Filter by learning progress"
          value={progressFilter}
          onChange={(e) => setProgressFilter(e.target.value)}
          className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md px-gutter-md py-gutter-sm focus:border-primary focus:outline-none"
        >
          <option value="all">Progress: All</option>
          <option value="high">80% – 100%</option>
          <option value="mid">50% – 79%</option>
          <option value="low">Below 50%</option>
        </select>
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-surface-container-low cursor-pointer"
        >
          Clear
        </button>
      </section>

      {/* Learner Directory Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Learner Directory (<span className="tabular-nums">{filtered.length}</span>)
          </h2>
          <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">
            Click any learner row or View Details to inspect full profile
          </span>
        </header>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                  Learner
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                  Courses
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                  Quizzes (C / P / F / Pend)
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                  Assignments (Sub / Pend)
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                  Overall Progress
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((l) => {
                const qDone = l.quizzes.filter((qz) => qz.status !== 'Pending').length;
                const qPass = l.quizzes.filter((qz) => qz.status === 'Passed').length;
                const qFail = l.quizzes.filter((qz) => qz.status === 'Failed').length;
                const qPend = l.quizzes.filter((qz) => qz.status === 'Pending').length;
                const aSub = l.assignments.filter((a) => a.grading !== 'Not Submitted').length;
                const aPend = l.assignments.filter((a) => a.grading === 'Not Submitted').length;
                return (
                  <tr
                    key={l.id}
                    onClick={() => openDrawer(l)}
                    className="hover:bg-surface-container-low cursor-pointer transition-colors"
                  >
                    <td className="px-gutter-md py-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center font-label text-label-sm shrink-0">
                          {l.initials}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-label-md text-on-surface">{l.name}</span>
                          <span className="font-mono text-[11px] text-on-surface-variant">
                            {l.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                          {l.enrolments.length} course{l.enrolments.length > 1 ? 's' : ''}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {l.enrolments.map((e) => (
                            <span
                              key={e.courseId}
                              className="rounded bg-surface-container-high px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant"
                            >
                              {e.courseId}
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {qDone} / {qPass} /{' '}
                      <span className={qFail ? 'text-error font-semibold' : ''}>{qFail}</span> /{' '}
                      {qPend}
                    </td>
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                      {aSub} / {aPend}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="flex items-center gap-gutter-xs">
                        <div className="w-20 h-2 rounded-full bg-surface-container-high overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full transition-all duration-200"
                            style={{ width: `${l.overallProgress}%` }}
                          />
                        </div>
                        <span className="font-mono text-mono-sm tabular-nums">
                          {l.overallProgress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <span
                        className={`inline-flex items-center rounded-full px-gutter-sm py-0.5 font-label text-label-sm whitespace-nowrap ${statusBadge(
                          l.activityStatus
                        )}`}
                      >
                        {l.activityStatus}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-md text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDrawer(l);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-primary-container/30 cursor-pointer whitespace-nowrap"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-outline-variant">
          {filtered.map((l) => (
            <div key={l.id} className="p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center font-label text-label-sm shrink-0">
                    {l.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">{l.name}</p>
                    <p className="font-mono text-[11px] text-on-surface-variant truncate">
                      {l.email}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-gutter-sm py-0.5 font-label text-label-sm shrink-0 ${statusBadge(
                    l.activityStatus
                  )}`}
                >
                  {l.activityStatus}
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <div className="flex-1 h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full"
                    style={{ width: `${l.overallProgress}%` }}
                  />
                </div>
                <span className="font-mono text-mono-sm tabular-nums">{l.overallProgress}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant">
                  {l.enrolments.map((e) => e.courseId).join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => openDrawer(l)}
                  className="rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-sm"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">
            No learners match your search or filter criteria.
          </div>
        )}
      </section>

      {/* Large Right-Side Learner Profile Drawer */}
      {activeLearner && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-on-surface/40"
            onClick={() => setActiveLearner(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-learner-name"
            className="relative z-10 w-full max-w-4xl bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col meridian-surface-in"
          >
            <header className="px-gutter-md sm:px-gutter-xl py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container-low">
              <div className="flex items-center gap-gutter-md">
                <span className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center font-headline text-headline-sm shrink-0">
                  {activeLearner.initials}
                </span>
                <div className="flex flex-col">
                  <div className="flex items-center gap-gutter-sm flex-wrap">
                    <h2 id="drawer-learner-name" className="font-headline text-headline-md text-on-surface">
                      {activeLearner.name}
                    </h2>
                    <span
                      className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${statusBadge(
                        activeLearner.activityStatus
                      )}`}
                    >
                      {activeLearner.activityStatus}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    {activeLearner.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <select
                  aria-label="Filter learner records by course"
                  value={drawerCourse}
                  onChange={(e) => setDrawerCourse(e.target.value)}
                  className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-sm px-gutter-sm py-gutter-xs"
                >
                  <option value="all">
                    All Enrolled Courses ({activeLearner.enrolments.length})
                  </option>
                  {activeLearner.enrolments.map((e) => (
                    <option key={e.courseId} value={e.courseId}>
                      {e.courseId} · {e.courseName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setActiveLearner(null)}
                  aria-label="Close learner details"
                  className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </header>

            <div
              className="px-gutter-md sm:px-gutter-xl py-gutter-xs border-b border-outline-variant flex items-center gap-gutter-xs overflow-x-auto bg-surface-container-lowest"
              role="tablist"
              aria-label="Learner profile sections"
            >
              {(
                [
                  ['personal', 'Personal & Courses'],
                  ['quizzes', 'Quiz Performance'],
                  ['assignments', 'Assignment Performance'],
                  ['analytics', 'Analytics & Activity'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === key}
                  onClick={() => setDrawerTab(key)}
                  className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md whitespace-nowrap cursor-pointer ${
                    drawerTab === key
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-lg bg-surface">
              {drawerTab === 'personal' && (
                <>
                  <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      Personal Information
                    </h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                      <div>
                        <dt className="font-label text-label-sm text-on-surface-variant">Full name</dt>
                        <dd className="font-body text-body-md text-on-surface font-semibold">
                          {activeLearner.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-label text-label-sm text-on-surface-variant">Email</dt>
                        <dd className="font-mono text-mono-sm text-on-surface">
                          {activeLearner.email}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-label text-label-sm text-on-surface-variant">
                          Contact information
                        </dt>
                        <dd className="font-mono text-mono-sm text-on-surface">
                          {activeLearner.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-label text-label-sm text-on-surface-variant">
                          Account status
                        </dt>
                        <dd>
                          <span className="rounded-full bg-success-container text-on-success-container px-2 py-0.5 font-label text-label-sm">
                            {activeLearner.accountStatus}
                          </span>
                        </dd>
                      </div>
                      <div>
                        <dt className="font-label text-label-sm text-on-surface-variant">
                          Date joined
                        </dt>
                        <dd className="font-mono text-mono-sm text-on-surface">
                          {activeLearner.joined}
                        </dd>
                      </div>
                    </dl>
                  </section>

                  <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      Course Enrolment (Authorised Scope)
                    </h3>
                    <div className="flex flex-col gap-gutter-sm">
                      {drawerEnrols.map((e) => (
                        <div
                          key={e.courseId}
                          className="rounded border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                            <span className="font-title text-title-md text-on-surface">
                              {e.courseId} · {e.courseName}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-label text-label-sm ${
                                e.status === 'Completed'
                                  ? 'bg-success-container text-on-success-container'
                                  : 'bg-primary-container text-on-primary-container'
                              }`}
                            >
                              {e.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm text-on-surface-variant">
                            <span>
                              Enrolled: {e.date} · Completed topics: {e.completedTopics}
                            </span>
                            <span className="font-mono text-primary tabular-nums">
                              {e.progress}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                            <div
                              className="h-full bg-secondary rounded-full"
                              style={{ width: `${e.progress}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {drawerTab === 'quizzes' && (() => {
                const attempted = drawerQuizzes.filter((qz) => qz.attempts > 0).length;
                const completed = drawerQuizzes.filter((qz) => qz.status !== 'Pending').length;
                const passed = drawerQuizzes.filter((qz) => qz.status === 'Passed').length;
                const failed = drawerQuizzes.filter((qz) => qz.status === 'Failed').length;
                const pending = drawerQuizzes.filter((qz) => qz.status === 'Pending').length;
                const scored = drawerQuizzes.filter((qz) => qz.pct !== null);
                const avg = scored.length
                  ? `${Math.round(scored.reduce((s, qz) => s + (qz.pct || 0), 0) / scored.length)}%`
                  : 'N/A';

                return (
                  <>
                    <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-sm">
                      {[
                        ['Assigned', drawerQuizzes.length],
                        ['Attempted', attempted],
                        ['Completed', completed],
                        ['Passed', passed],
                        ['Failed', failed],
                        ['Pending', pending],
                        ['Avg Score', avg],
                      ].map(([k, v]) => (
                        <div
                          key={String(k)}
                          className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-sm"
                        >
                          <p className="font-label text-label-sm text-on-surface-variant">{k}</p>
                          <p className="font-mono text-headline-sm text-on-surface tabular-nums">
                            {v}
                          </p>
                        </div>
                      ))}
                    </section>
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
                      <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
                        <h3 className="font-headline text-headline-sm text-on-surface">
                          Quiz Performance Table
                        </h3>
                      </header>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-surface-container-low border-b border-outline-variant">
                            <tr>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Quiz
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Course &amp; Topic
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Score
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Status
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Date · Attempts
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant">
                            {drawerQuizzes.map((qz, i) => (
                              <tr key={`${qz.name}-${i}`}>
                                <td className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                                  {qz.name}
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant">
                                  {qz.courseId} · {qz.topic}
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">
                                  {qz.score} {qz.pct !== null ? `(${qz.pct}%)` : ''}
                                </td>
                                <td className="px-gutter-md py-gutter-sm">
                                  <span
                                    className={`rounded-full px-2 py-0.5 font-label text-label-sm ${
                                      qz.status === 'Passed'
                                        ? 'bg-success-container text-on-success-container'
                                        : qz.status === 'Failed'
                                        ? 'bg-error-container text-on-error-container'
                                        : 'bg-warning-container text-on-warning-container'
                                    }`}
                                  >
                                    {qz.status}
                                  </span>
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                                  {qz.date} · {qz.attempts}
                                </td>
                              </tr>
                            ))}
                            {drawerQuizzes.length === 0 && (
                              <tr>
                                <td colSpan={5} className="p-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
                                  No quiz records in this course scope.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </>
                );
              })()}

              {drawerTab === 'assignments' && (() => {
                const sub = drawerAssigns.filter((a) => a.grading !== 'Not Submitted').length;
                const notSub = drawerAssigns.filter((a) => a.grading === 'Not Submitted').length;
                const awaitG = drawerAssigns.filter((a) => a.grading === 'Awaiting Grading').length;
                const graded = drawerAssigns.filter((a) => a.grading === 'Graded').length;
                return (
                  <>
                    <section className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
                      {[
                        ['Total', drawerAssigns.length],
                        ['Submitted', sub],
                        ['Not Submitted', notSub],
                        ['Awaiting Grading', awaitG],
                        ['Graded', graded],
                      ].map(([k, v]) => (
                        <div
                          key={String(k)}
                          className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-sm"
                        >
                          <p className="font-label text-label-sm text-on-surface-variant">{k}</p>
                          <p className="font-mono text-headline-sm text-on-surface tabular-nums">
                            {v}
                          </p>
                        </div>
                      ))}
                    </section>
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
                      <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
                        <h3 className="font-headline text-headline-sm text-on-surface">
                          Assignment Performance
                        </h3>
                      </header>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-surface-container-low border-b border-outline-variant">
                            <tr>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Assignment
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Course
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Due / Submitted
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Marks
                              </th>
                              <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                                Status &amp; Feedback
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant">
                            {drawerAssigns.map((a, i) => (
                              <tr key={`${a.title}-${i}`}>
                                <td className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
                                  {a.title}
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                                  {a.courseId}
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                                  {a.due} / {a.submitted}
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">
                                  {a.marks !== null ? `${a.marks} / ${a.total}` : `— / ${a.total}`}
                                </td>
                                <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant">
                                  {a.grading} · Feedback: {a.feedback}
                                </td>
                              </tr>
                            ))}
                            {drawerAssigns.length === 0 && (
                              <tr>
                                <td colSpan={5} className="p-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
                                  No assignment records in this course scope.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </>
                );
              })()}

              {drawerTab === 'analytics' && (() => {
                const scoredQuizzes = drawerQuizzes.filter((qz) => qz.pct !== null);
                return (
                  <>
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                      <h3 className="font-headline text-headline-sm text-on-surface">
                        Learning Analytics
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                        <div className="flex flex-col gap-gutter-sm">
                          <span className="font-label text-label-md text-on-surface">
                            Course-wise Progress
                          </span>
                          {drawerEnrols.map((e) => (
                            <div key={e.courseId} className="flex flex-col gap-1">
                              <div className="flex justify-between font-body text-body-sm">
                                <span>
                                  {e.courseId} {e.courseName}
                                </span>
                                <span className="font-mono tabular-nums">{e.progress}%</span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                                <div
                                  className="h-full bg-primary rounded-full"
                                  style={{ width: `${e.progress}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-col gap-gutter-sm">
                          <span className="font-label text-label-md text-on-surface">
                            Quiz Score Trend
                          </span>
                          <div className="flex items-end gap-gutter-sm h-28 pt-2 border-b border-outline-variant pb-2">
                            {scoredQuizzes.length ? (
                              scoredQuizzes.map((qz, idx) => (
                                <div
                                  key={`${qz.name}-${idx}`}
                                  className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                                >
                                  <span className="font-mono text-[11px] tabular-nums">
                                    {qz.pct}%
                                  </span>
                                  <div
                                    className={`w-full max-w-[40px] rounded-t meridian-bar-in ${
                                      (qz.pct || 0) >= 70 ? 'bg-secondary' : 'bg-warning'
                                    }`}
                                    style={{ height: `${Math.max(20, qz.pct || 0)}%` }}
                                  />
                                </div>
                              ))
                            ) : (
                              <p className="font-body text-body-sm text-on-surface-variant">
                                No scored quizzes yet.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="pt-gutter-sm border-t border-outline-variant">
                        <span className="font-label text-label-md text-on-surface">
                          Weak Topics &amp; Areas Needing Improvement
                        </span>
                        <div className="flex flex-wrap gap-gutter-xs mt-2">
                          {activeLearner.weakTopics.length ? (
                            activeLearner.weakTopics.map((wt) => (
                              <span
                                key={wt}
                                className="rounded-full bg-warning-container text-on-warning-container px-gutter-sm py-1 font-body text-body-sm"
                              >
                                {wt}
                              </span>
                            ))
                          ) : (
                            <span className="font-body text-body-sm text-success">
                              No weak topics flagged.
                            </span>
                          )}
                        </div>
                      </div>
                    </section>

                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                      <h3 className="font-headline text-headline-sm text-on-surface">
                        Recent Activity Timeline
                      </h3>
                      <ul className="flex flex-col gap-gutter-sm">
                        {activeLearner.activity.map((ev, i) => (
                          <li
                            key={`${ev.text}-${i}`}
                            className="flex items-start gap-gutter-sm p-gutter-sm rounded border border-outline-variant"
                          >
                            <span
                              className="material-symbols-outlined text-title-md text-primary shrink-0 mt-0.5"
                              aria-hidden="true"
                            >
                              {ev.icon}
                            </span>
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-on-surface">
                                {ev.text}
                              </span>
                              <span className="font-mono text-[11px] text-on-surface-variant">
                                {ev.time}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </>
                );
              })()}
            </div>
          </aside>
        </div>
      )}

      {/* Enrol Learner Modal */}
      {addOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-learner-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-lg flex flex-col overflow-hidden meridian-surface-in">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
              <h2 id="add-learner-title" className="font-headline text-headline-sm text-on-surface">
                Enrol Learner into Course
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close"
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="eligible-search" className="font-label text-label-md text-on-surface">
                  Search eligible learners
                </label>
                <input
                  id="eligible-search"
                  type="search"
                  value={eligibleSearch}
                  onChange={(e) => setEligibleSearch(e.target.value)}
                  placeholder="Filter by name or email…"
                  className="rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs max-h-56 overflow-y-auto">
                {availableEligible.length ? (
                  availableEligible.map((e) => (
                    <label
                      key={e.id}
                      className={`flex items-center justify-between gap-gutter-sm p-gutter-sm rounded border cursor-pointer ${
                        selectedEligibleId === e.id
                          ? 'border-primary bg-primary-container/30'
                          : 'border-outline-variant hover:border-outline'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm">
                        <input
                          type="radio"
                          name="eligible-pick"
                          checked={selectedEligibleId === e.id}
                          onChange={() => setSelectedEligibleId(e.id)}
                          className="text-primary focus:ring-primary"
                        />
                        <span className="font-label text-label-md text-on-surface">{e.name}</span>
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        {e.email}
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="font-body text-body-sm text-on-surface-variant p-gutter-sm">
                    No eligible learners found.
                  </p>
                )}
              </div>
            </div>
            <footer className="px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedEligibleId}
                onClick={confirmEnrol}
                className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Confirm enrolment
              </button>
            </footer>
          </div>
        </div>
      )}
    </AppShell>
  );
}
