import { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';

const CHART_DATA: Record<'7d' | '30d' | '90d', Array<{ label: string; value: number }>> = {
  '7d': [
    { label: 'Mon', value: 24 },
    { label: 'Tue', value: 42 },
    { label: 'Wed', value: 36 },
    { label: 'Thu', value: 58 },
    { label: 'Fri', value: 64 },
    { label: 'Sat', value: 30 },
    { label: 'Sun', value: 48 },
  ],
  '30d': [
    { label: 'Wk 1', value: 44 },
    { label: 'Wk 2', value: 52 },
    { label: 'Wk 3', value: 68 },
    { label: 'Wk 4', value: 74 },
  ],
  '90d': [
    { label: 'Oct', value: 54 },
    { label: 'Nov', value: 66 },
    { label: 'Dec', value: 78 },
  ],
};

export function DashboardScreen() {
  const { data, activeOrg, currentUser, navigate } = useApp();
  const role = currentUser?.role ?? 'admin';
  const isAdmin = role === 'admin';
  const isStaff = role === 'admin' || role === 'trainer';
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  const [range, setRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [hoveredBar, setHoveredBar] = useState<{ label: string; value: number; x: number; y: number } | null>(null);
  const [openCourseMenuId, setOpenCourseMenuId] = useState<string | null>(null);
  const [quickCourseId, setQuickCourseId] = useState<string>(data.courses[0]?.id ?? 'c1');
  const [showAiModule, setShowAiModule] = useState(true);

  const chartItems = CHART_DATA[range];
  const barStep = 536 / chartItems.length;
  const barWidth = Math.min(44, barStep * 0.52);

  // Totals reflecting real dynamic state + baseline org scale
  const totalCourses = data.courses.length;
  const publishedQuizzes = data.quizzes.filter((q) => q.status === 'Published').length;
  const totalLearners = Math.max(128, data.members.filter((m) => m.role === 'learner').length + 125);
  const totalTrainers = Math.max(12, data.members.filter((m) => m.role === 'trainer').length + 10);
  const totalAdmins = Math.max(4, data.members.filter((m) => m.role === 'admin').length + 3);
  const totalMembers = totalLearners + totalTrainers + totalAdmins;

  const estCost = ((data.aiInputTokens / 1000000) * 12 + (data.aiOutputTokens / 1000000) * 20.588).toFixed(2);
  const allMaterials = data.courses.flatMap((c) => c.materials);
  const readyCount = allMaterials.filter((m) => m.status === 'Processed').length + 36;
  const processingCount = allMaterials.filter((m) => m.status === 'Processing').length + 2;
  const failedCount = allMaterials.filter((m) => m.status === 'Failed').length;

  const visibleCourses = data.courses.slice(0, 4);

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Dashboard' }]}>
      {/* Welcome Section */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Welcome back, {role === 'learner' ? currentUser?.name.split(' ')[0] : roleLabel}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            {isStaff
              ? "Here's what's happening across your organisation today."
              : 'Continue your enrolled courses, complete assessments, and ask your AI Tutor.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-gutter-sm w-full sm:w-auto">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('invitations')}
              className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm rounded bg-surface-container-lowest text-primary border border-outline-variant px-gutter-sm sm:px-gutter-md py-gutter-sm font-label text-label-md sm:text-label-lg hover:bg-surface-container-low hover:border-outline"
            >
              <Icon name="person_add" className="text-title-md" />
              <span>Invite Member</span>
            </button>
          )}
          {isStaff ? (
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm rounded bg-primary text-on-primary px-gutter-sm sm:px-gutter-md py-gutter-sm font-label text-label-md sm:text-label-lg hover:bg-on-primary-container"
            >
              <Icon name="add" className="text-title-md" />
              <span>Create Course</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('courses')}
                className="inline-flex items-center justify-center gap-gutter-xs rounded bg-surface-container-lowest text-primary border border-outline-variant px-gutter-md py-gutter-sm font-label text-label-md hover:bg-surface-container-low"
              >
                <Icon name="menu_book" className="text-title-md" />
                <span>My Courses</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('course-detail', { courseId: 'c1', tab: 'tutor' })}
                className="inline-flex items-center justify-center gap-gutter-xs rounded bg-secondary text-on-secondary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-on-secondary-container"
              >
                <Icon name="auto_awesome" className="text-title-md" />
                <span>Ask AI Tutor</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section
        aria-label="Organisation KPI summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-md items-stretch"
      >
        <button
          type="button"
          onClick={() => navigate(isAdmin ? 'team' : 'courses')}
          className="text-left h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm hover:border-primary"
        >
          <div className="flex items-center justify-between gap-gutter-xs w-full">
            <span className="font-label text-label-sm md:text-label-md text-on-surface-variant">
              {isStaff ? 'Total Learners' : 'Enrolled Courses'}
            </span>
            <span className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-primary-container text-primary shrink-0">
              <Icon name={isStaff ? 'groups' : 'menu_book'} className="text-title-md" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-gutter-sm w-full">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {isStaff ? totalLearners : currentUser?.enrolledCourseIds.length ?? 4}
            </p>
            <span className="hidden sm:inline font-label text-label-sm text-primary">
              {isStaff ? 'View learners' : 'Open courses'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate(isAdmin ? 'invitations' : 'quizzes')}
          className="text-left h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm hover:border-secondary"
        >
          <div className="flex items-center justify-between gap-gutter-xs w-full">
            <span className="font-label text-label-sm md:text-label-md text-on-surface-variant">
              {isStaff ? 'Total Trainers' : 'Available Quizzes'}
            </span>
            <span className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-secondary-container text-secondary shrink-0">
              <Icon name={isStaff ? 'school' : 'quiz'} className="text-title-md" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-gutter-sm w-full">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {isStaff ? totalTrainers : publishedQuizzes}
            </p>
            <span className="hidden sm:inline font-label text-label-sm text-secondary">
              {isStaff ? 'Manage trainers' : 'Take quizzes'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate(isStaff ? 'courses' : 'assignments')}
          className="text-left h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm hover:border-primary"
        >
          <div className="flex items-center justify-between gap-gutter-xs w-full">
            <span className="font-label text-label-sm md:text-label-md text-on-surface-variant">
              {isStaff ? 'Total Courses' : 'Assignments'}
            </span>
            <span className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-primary-container text-primary shrink-0">
              <Icon name={isStaff ? 'menu_book' : 'assignment'} className="text-title-md" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-gutter-sm w-full">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {isStaff ? totalCourses : data.assignments.length}
            </p>
            <span className="hidden sm:inline font-label text-label-sm text-primary">
              {isStaff ? 'View courses' : 'View tasks'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('quizzes')}
          className="text-left h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm hover:border-secondary"
        >
          <div className="flex items-center justify-between gap-gutter-xs w-full">
            <span className="font-label text-label-sm md:text-label-md text-on-surface-variant">
              {isStaff ? 'Published Quizzes' : 'Latest Score'}
            </span>
            <span className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-secondary-container text-secondary shrink-0">
              <Icon name={isStaff ? 'quiz' : 'verified'} className="text-title-md" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-gutter-sm w-full">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {isStaff ? publishedQuizzes + 20 : '88%'}
            </p>
            <span className="hidden sm:inline font-label text-label-sm text-secondary">
              {isStaff ? 'View quizzes' : 'Review results'}
            </span>
          </div>
        </button>
      </section>

      {/* Analytics Row */}
      <section
        aria-label="Learning and assessment analytics"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch"
      >
        <article className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Assessment Activity
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Quiz submissions across your organisation
              </p>
            </div>
            <div
              className="inline-flex items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded border border-outline-variant"
              role="group"
              aria-label="Date range selector"
            >
              {[
                { key: '7d' as const, label: 'Last 7 Days' },
                { key: '30d' as const, label: 'Last 30 Days' },
                { key: '90d' as const, label: 'Last 90 Days' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRange(opt.key)}
                  className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm border ${
                    range === opt.key
                      ? 'bg-surface-container-lowest text-primary border-outline-variant'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </header>

          <div className="relative w-full">
            {hoveredBar && (
              <div
                style={{
                  left: `${Math.min(78, (hoveredBar.x / 640) * 100)}%`,
                  top: `${Math.max(0, (hoveredBar.y / 210) * 100 - 14)}%`,
                }}
                className="pointer-events-none absolute z-10 rounded bg-on-surface text-surface px-gutter-sm py-gutter-xs font-label text-label-sm shadow-md whitespace-nowrap"
              >
                {hoveredBar.label}: {hoveredBar.value} submissions
              </div>
            )}
            <svg
              viewBox="0 0 640 210"
              className="w-full h-48 sm:h-52"
              role="img"
              aria-label="Quiz submissions over time bar chart"
            >
              <g stroke="#D9D9D9" strokeDasharray="3 3" strokeWidth="1">
                <line x1="40" y1="20" x2="620" y2="20" />
                <line x1="40" y1="60" x2="620" y2="60" />
                <line x1="40" y1="100" x2="620" y2="100" />
                <line x1="40" y1="140" x2="620" y2="140" />
                <line x1="40" y1="180" x2="620" y2="180" strokeDasharray="none" />
              </g>
              <g
                fill="#5A5F64"
                fontFamily="Instrument Sans, sans-serif"
                fontSize="11"
                textAnchor="end"
              >
                <text x="32" y="24">80</text>
                <text x="32" y="64">60</text>
                <text x="32" y="104">40</text>
                <text x="32" y="144">20</text>
                <text x="32" y="184">0</text>
              </g>
              <g>
                {chartItems.map((item, idx) => {
                  const x = 64 + idx * barStep + (barStep - barWidth) / 2;
                  const barH = Math.max(6, (item.value / 80) * 160);
                  const y = 180 - barH;
                  const isLast = idx === chartItems.length - 1;
                  return (
                    <g key={item.label}>
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barH}
                        rx="4"
                        fill={isLast ? '#3C6E71' : '#284B63'}
                        className="cursor-pointer transition-opacity hover:opacity-85"
                        onMouseEnter={() => setHoveredBar({ label: item.label, value: item.value, x, y })}
                        onMouseLeave={() => setHoveredBar(null)}
                      />
                      <text
                        x={x + barWidth / 2}
                        y="198"
                        textAnchor="middle"
                        fill="#5A5F64"
                        fontFamily="Instrument Sans, sans-serif"
                        fontSize="11"
                      >
                        {item.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </article>

        {/* Member Distribution Donut */}
        <article className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Member Distribution
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Active roles in {activeOrg.name}
            </p>
          </header>

          <div className="flex items-center justify-center py-gutter-xs">
            {(() => {
              const circ = 2 * Math.PI * 68;
              const lArc = (totalLearners / totalMembers) * circ;
              const tArc = (totalTrainers / totalMembers) * circ;
              const aArc = (totalAdmins / totalMembers) * circ;
              return (
                <svg
                  viewBox="0 0 180 180"
                  className="w-36 h-36 sm:w-40 sm:h-40"
                  role="img"
                  aria-label="Member distribution donut chart"
                >
                  <circle cx="90" cy="90" r="68" fill="none" stroke="#ECEFEF" strokeWidth="20" />
                  <circle
                    cx="90"
                    cy="90"
                    r="68"
                    fill="none"
                    stroke="#284B63"
                    strokeWidth="20"
                    strokeDasharray={`${lArc} ${circ}`}
                    strokeDashoffset="0"
                    transform="rotate(-90 90 90)"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="68"
                    fill="none"
                    stroke="#3C6E71"
                    strokeWidth="20"
                    strokeDasharray={`${tArc} ${circ}`}
                    strokeDashoffset={-lArc}
                    transform="rotate(-90 90 90)"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="68"
                    fill="none"
                    stroke="#9B4500"
                    strokeWidth="20"
                    strokeDasharray={`${aArc} ${circ}`}
                    strokeDashoffset={-(lArc + tArc)}
                    transform="rotate(-90 90 90)"
                  />
                  <text
                    x="90"
                    y="86"
                    textAnchor="middle"
                    fill="#353535"
                    fontFamily="Red Hat Text, sans-serif"
                    fontSize="24"
                    fontWeight="700"
                  >
                    {totalMembers}
                  </text>
                  <text
                    x="90"
                    y="106"
                    textAnchor="middle"
                    fill="#5A5F64"
                    fontFamily="Instrument Sans, sans-serif"
                    fontSize="11"
                    fontWeight="600"
                  >
                    Total Members
                  </text>
                </svg>
              );
            })()}
          </div>

          <ul className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            <li className="flex items-center justify-between gap-gutter-sm">
              <span className="flex items-center gap-gutter-xs font-body text-body-sm text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                <span>Learners</span>
              </span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                {totalLearners}
              </span>
            </li>
            <li className="flex items-center justify-between gap-gutter-sm">
              <span className="flex items-center gap-gutter-xs font-body text-body-sm text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary inline-block" />
                <span>Trainers</span>
              </span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                {totalTrainers}
              </span>
            </li>
            <li className="flex items-center justify-between gap-gutter-sm">
              <span className="flex items-center gap-gutter-xs font-body text-body-sm text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" />
                <span>Administrators</span>
              </span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                {totalAdmins}
              </span>
            </li>
          </ul>
        </article>
      </section>

      {/* Main Lower Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-md">
          {/* Course Overview Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <header className="px-gutter-md md:px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-sm text-on-surface">Course Overview</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Active courses, enrollment counts, and published quizzes
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('courses')}
                className="font-label text-label-md text-primary hover:underline shrink-0"
              >
                View All Courses
              </button>
            </header>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    <th className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                      Course Name
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                      Enrolled Learners
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                      Total Topics
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                      Published Quizzes
                    </th>
                    <th className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {visibleCourses.map((course) => {
                    const courseQuizCount = data.quizzes.filter(
                      (q) => q.courseId === course.id && q.status === 'Published'
                    ).length;
                    return (
                      <tr key={course.id} className="hover:bg-surface-container-low/50">
                        <td className="px-gutter-lg py-gutter-md">
                          <button
                            type="button"
                            onClick={() => navigate('course-detail', { courseId: course.id })}
                            className="font-title text-title-md text-on-surface hover:text-primary text-left"
                          >
                            {course.title}
                          </button>
                        </td>
                        <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-on-surface text-right tabular-nums">
                          {course.enrolledCount}
                        </td>
                        <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-on-surface text-right tabular-nums">
                          {course.topics.length}
                        </td>
                        <td className="px-gutter-md py-gutter-md font-mono text-mono-md text-on-surface text-right tabular-nums">
                          {courseQuizCount}
                        </td>
                        <td className="px-gutter-lg py-gutter-md text-right relative">
                          <button
                            type="button"
                            aria-label={`Actions for ${course.title}`}
                            onClick={() =>
                              setOpenCourseMenuId((prev) =>
                                prev === course.id ? null : course.id
                              )
                            }
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                          >
                            <Icon name="more_vert" className="text-title-md" />
                          </button>
                          {openCourseMenuId === course.id && (
                            <div className="absolute right-6 top-11 w-48 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg p-gutter-xs flex flex-col gap-gutter-xs z-20 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenCourseMenuId(null);
                                  navigate('course-detail', { courseId: course.id, tab: 'overview' });
                                }}
                                className="px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low text-left"
                              >
                                View Course Details
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenCourseMenuId(null);
                                  navigate('course-detail', { courseId: course.id, tab: 'tutor' });
                                }}
                                className="px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low text-left"
                              >
                                Open AI Tutor
                              </button>
                              {isStaff && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCourseMenuId(null);
                                    navigate('course-detail', {
                                      courseId: course.id,
                                      tab: 'material',
                                    });
                                  }}
                                  className="px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low text-left"
                                >
                                  Manage Materials
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Quick Actions</h2>
              <div className="flex items-center gap-gutter-xs">
                <label
                  htmlFor="quick-course-select"
                  className="font-label text-label-sm text-on-surface-variant"
                >
                  Target course:
                </label>
                <select
                  id="quick-course-select"
                  value={quickCourseId}
                  onChange={(e) => setQuickCourseId(e.target.value)}
                  className="rounded border border-outline-variant bg-surface text-on-surface pl-gutter-sm pr-gutter-lg py-1 font-body text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
              {isStaff ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('courses')}
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/30 text-left"
                  >
                    <Icon name="add_circle" className="text-title-md text-primary shrink-0" />
                    <span className="font-label text-label-sm sm:text-label-md text-on-surface">
                      Create New Course
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(isAdmin ? 'invitations' : 'team')}
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/30 text-left"
                  >
                    <Icon name="school" className="text-title-md text-secondary shrink-0" />
                    <span className="font-label text-label-sm sm:text-label-md text-on-surface">
                      Invite Trainer
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(isAdmin ? 'invitations' : 'team')}
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/30 text-left"
                  >
                    <Icon name="person_add" className="text-title-md text-primary shrink-0" />
                    <span className="font-label text-label-sm sm:text-label-md text-on-surface">
                      Invite Learner
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(isAdmin ? 'team' : 'courses')}
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/30 text-left"
                  >
                    <Icon name="manage_accounts" className="text-title-md text-secondary shrink-0" />
                    <span className="font-label text-label-sm sm:text-label-md text-on-surface">
                      Manage Team
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('course-detail', { courseId: quickCourseId, tab: 'material' })
                    }
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/30 text-left"
                  >
                    <Icon name="upload_file" className="text-title-md text-primary shrink-0" />
                    <span className="font-label text-label-sm sm:text-label-md text-on-surface">
                      Upload Course Material
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('course-detail', { courseId: quickCourseId, tab: 'quizzes' })
                    }
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/30 text-left"
                  >
                    <Icon name="auto_awesome" className="text-title-md text-secondary shrink-0" />
                    <span className="font-label text-label-sm sm:text-label-md text-on-surface">
                      Generate AI Quiz
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('course-detail', { courseId: quickCourseId, tab: 'overview' })
                    }
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary text-left"
                  >
                    <Icon name="menu_book" className="text-title-md text-primary shrink-0" />
                    <span className="font-label text-label-md text-on-surface">Open Course</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('course-detail', { courseId: quickCourseId, tab: 'quizzes' })
                    }
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary text-left"
                  >
                    <Icon name="quiz" className="text-title-md text-secondary shrink-0" />
                    <span className="font-label text-label-md text-on-surface">Take a Quiz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('course-detail', { courseId: quickCourseId, tab: 'tutor' })
                    }
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary text-left"
                  >
                    <Icon name="auto_awesome" className="text-title-md text-primary shrink-0" />
                    <span className="font-label text-label-md text-on-surface">Ask AI Tutor</span>
                  </button>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Recent Activity + Upcoming Deadlines */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-md">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Recent Activity</h2>
              <Icon name="history" className="text-on-surface-variant text-title-md" />
            </div>
            <ul className="flex flex-col gap-gutter-sm">
              {data.activities.slice(0, 5).map((act, idx) => (
                <li
                  key={act.id}
                  className={`flex items-start gap-gutter-sm ${
                    idx < 4 ? 'pb-gutter-sm border-b border-outline-variant' : ''
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${
                      act.tone === 'success'
                        ? 'bg-success-container text-success'
                        : act.tone === 'secondary'
                        ? 'bg-secondary-container text-secondary'
                        : 'bg-primary-container text-primary'
                    }`}
                  >
                    <Icon name={act.icon} className="text-body-md" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-body-sm text-on-surface">{act.text}</p>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {act.timeAgo}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Upcoming Deadlines
              </h2>
              <Icon name="event" className="text-on-surface-variant text-title-md" />
            </div>
            <ul className="flex flex-col gap-gutter-sm">
              <li className="rounded border border-outline-variant border-l-4 border-l-error bg-error-container/30 p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-start justify-between gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    RAG Pipeline Evaluation
                  </span>
                  <span className="inline-flex items-center rounded-full bg-error-container text-on-error-container px-gutter-xs py-0.5 font-label text-label-sm shrink-0">
                    Overdue
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  RAG and LLM Applications · Assignment
                </p>
                <div className="flex items-center justify-between gap-gutter-xs pt-1">
                  <span className="font-mono text-mono-sm text-error">Dec 15</span>
                  <button
                    type="button"
                    onClick={() => navigate('assignments')}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    View details
                  </button>
                </div>
              </li>

              <li className="rounded border border-outline-variant border-l-4 border-l-warning bg-warning-container/30 p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-start justify-between gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Week 3 Transformer Quiz
                  </span>
                  <span className="inline-flex items-center rounded-full bg-warning-container text-on-warning-container px-gutter-xs py-0.5 font-label text-label-sm shrink-0">
                    Due Soon
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Generative AI Training · Quiz
                </p>
                <div className="flex items-center justify-between gap-gutter-xs pt-1">
                  <span className="font-mono text-mono-sm text-warning">Dec 18</span>
                  <button
                    type="button"
                    onClick={() => navigate('quizzes')}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    View details
                  </button>
                </div>
              </li>

              <li className="rounded border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-start justify-between gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Prompt Chaining Lab
                  </span>
                  <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-gutter-xs py-0.5 font-label text-label-sm shrink-0">
                    Assignment
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Prompt Engineering · Assignment
                </p>
                <div className="flex items-center justify-between gap-gutter-xs pt-1">
                  <span className="font-mono text-mono-sm text-on-surface-variant">Dec 22</span>
                  <button
                    type="button"
                    onClick={() => navigate('assignments')}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    View details
                  </button>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Optional AI Monitoring Section (Admin) */}
      {isAdmin && (
        <section
          aria-label="Optional AI monitoring"
          className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <Icon name="monitoring" className="text-title-md text-secondary" />
              <h2 className="font-headline text-headline-sm text-on-surface">
                AI Monitoring &amp; Processing
              </h2>
              <span className="inline-flex items-center rounded-full bg-surface-container-low border border-outline-variant px-gutter-sm py-0.5 font-label text-label-sm text-on-surface-variant">
                Optional Module
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAiModule((v) => !v)}
              className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
            >
              {showAiModule ? 'Hide module' : 'Show module'}
            </button>
          </div>

          {showAiModule && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
              <article className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-md text-on-surface">AI Usage Overview</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Current billing cycle token consumption and estimated spend
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('usage')}
                    className="inline-flex items-center gap-gutter-xs rounded bg-surface-container-lowest text-primary border border-outline-variant px-gutter-sm py-gutter-xs font-label text-label-md hover:bg-surface-container-low"
                  >
                    <span>View Detailed Usage</span>
                    <Icon name="arrow_forward" className="text-title-md" />
                  </button>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                  <div className="rounded bg-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Total AI Requests
                    </span>
                    <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                      {data.aiRequestsCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="rounded bg-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Token Consumption
                    </span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      {(data.aiInputTokens / 1000000).toFixed(1)}M in ·{' '}
                      {Math.round(data.aiOutputTokens / 1000)}K out
                    </span>
                  </div>
                  <div className="rounded bg-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Est. Monthly Cost
                    </span>
                    <span className="font-headline text-headline-sm text-primary tabular-nums">
                      ${estCost} USD
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      AI Tutor
                    </span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      6,410 req
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Quiz Generation
                    </span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      3,180 req
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Embeddings
                    </span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      3,920 req
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Grading
                    </span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      1,310 req
                    </span>
                  </div>
                </div>
              </article>

              <article className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
                <header className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">
                    Document Processing
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Course material indexing pipeline status
                  </p>
                </header>

                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between p-gutter-sm rounded bg-success-container/50 border border-outline-variant">
                    <span className="flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
                      <Icon name="check_circle" className="text-title-md text-success" />
                      <span>Ready</span>
                    </span>
                    <span className="font-mono text-mono-md text-success tabular-nums">
                      {readyCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-gutter-sm rounded bg-warning-container/50 border border-outline-variant">
                    <span className="flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
                      <Icon name="sync" className="text-title-md text-warning" />
                      <span>Processing</span>
                    </span>
                    <span className="font-mono text-mono-md text-warning tabular-nums">
                      {processingCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-gutter-sm rounded bg-error-container/50 border border-outline-variant">
                    <span className="flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
                      <Icon name="error" className="text-title-md text-error" />
                      <span>Failed</span>
                    </span>
                    <span className="font-mono text-mono-md text-error tabular-nums">
                      {failedCount}
                    </span>
                  </div>
                </div>
              </article>
            </div>
          )}
        </section>
      )}
    </WorkspaceShell>
  );
}
