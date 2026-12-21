import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ClipboardList,
  Code2,
  Database,
  HelpCircle,
  LogOut,
  Play,
  Settings,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  AssignmentItem,
  CourseItem,
  LearnerProfile,
  NavRoute,
  NotificationItem,
  QuizAttemptSummary,
  TutorQuizContext,
  WeakTopicItem,
} from '../types';
import { DASHBOARD_QUIZ_TREND, WEEKLY_ACTIVITY } from '../data/meridianData';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface DashboardScreenProps {
  profile: LearnerProfile;
  courses: CourseItem[];
  assignments: AssignmentItem[];
  quizAttempts: QuizAttemptSummary[];
  weakTopics: WeakTopicItem[];
  notifications: NotificationItem[];
  onNavigate: (route: NavRoute) => void;
  onSelectCourse: (courseId: string) => void;
  onOpenAssignment: (assignmentId: string) => void;
  onStartQuiz: (topicFilter?: string) => void;
  onAskTutor: (prompt?: string, context?: TutorQuizContext) => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

function getCourseIcon(iconKey: CourseItem['iconKey']) {
  if (iconKey === 'sparkles') return Sparkles;
  if (iconKey === 'database') return Database;
  return Code2;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function DashboardScreen({
  profile,
  courses,
  assignments,
  quizAttempts,
  weakTopics,
  notifications,
  onNavigate,
  onSelectCourse,
  onOpenAssignment,
  onStartQuiz,
  onAskTutor,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
  onLogout,
}: DashboardScreenProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [ringAnimated, setRingAnimated] = useState(false);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setRingAnimated(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const overallProgress =
    courses.length > 0
      ? Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length)
      : 0;
  const pendingAssignments = assignments.filter((a) => a.category === 'pending');
  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((sum, q) => sum + q.scorePct, 0) / quizAttempts.length,
        )
      : 0;
  const primaryCourse = courses[0];
  const latestQuiz = quizAttempts[0];
  const sessionsDone = WEEKLY_ACTIVITY.reduce((sum, d) => sum + d.sessions, 0);

  const ringRadius = 22;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringAnimated
    ? ringCirc * (1 - overallProgress / 100)
    : ringCirc;

  const trendBars =
    quizAttempts.length > 3
      ? [
          ...DASHBOARD_QUIZ_TREND.slice(1, 4),
          {
            label: quizAttempts[1].title.split('—')[0].trim(),
            short: 'Prev',
            date: quizAttempts[1].date,
            score: quizAttempts[1].scorePct,
            color: 'secondary' as const,
          },
          {
            label: quizAttempts[0].title.split('—')[0].trim(),
            short: 'Latest',
            date: quizAttempts[0].date,
            score: quizAttempts[0].scorePct,
            color: 'primary' as const,
          },
        ]
      : DASHBOARD_QUIZ_TREND;

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[1400px] w-full mx-auto">
      {/* Top Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight truncate">
              {getGreeting()}, {profile.firstName}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {profile.cohort} · Here is your learning snapshot for today.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant font-label text-label-md">
            <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>{getFormattedDate()}</span>
          </div>

          <NotificationsButton
            notifications={notifications}
            onMarkAllRead={onMarkAllRead}
            onSelectNotification={onSelectNotification}
          />

          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              aria-expanded={profileMenuOpen}
              aria-label="Learner profile menu"
              className="flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded border border-outline-variant bg-surface-container-lowest hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center shrink-0">
                {profile.initials}
              </span>
              <span className="hidden sm:inline font-label text-label-md text-on-surface whitespace-nowrap">
                {profile.firstName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
            </button>

            {profileMenuOpen && (
              <div className="ml-enter absolute right-0 mt-2 w-56 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg py-1.5 z-40">
                <div className="px-3.5 py-2 border-b border-outline-variant">
                  <p className="font-label text-label-md text-on-surface truncate">
                    {profile.fullName}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">
                    {profile.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onNavigate(NavRoute.Progress);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 font-body text-body-md text-on-surface hover:bg-surface-container-low text-left"
                >
                  <TrendingUp className="w-4 h-4 text-on-surface-variant" />
                  <span>Progress Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onNavigate(NavRoute.Settings);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 font-body text-body-md text-on-surface hover:bg-surface-container-low text-left"
                >
                  <Settings className="w-4 h-4 text-on-surface-variant" />
                  <span>Account Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onNavigate(NavRoute.Help);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 font-body text-body-md text-on-surface hover:bg-surface-container-low text-left"
                >
                  <HelpCircle className="w-4 h-4 text-on-surface-variant" />
                  <span>Help &amp; Support</span>
                </button>
                <div className="my-1 border-t border-outline-variant" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 font-body text-body-md text-error hover:bg-error-container/50 text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 4 KPI Summary Cards */}
      <section aria-label="Learning metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Overall Progress with SVG Ring */}
        <button
          type="button"
          onClick={() => onNavigate(NavRoute.Courses)}
          className="ml-card-hover text-left bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-label-md text-on-surface-variant">
              Overall progress
            </span>
            <span className="font-display text-headline-lg text-on-surface tabular-nums">
              {overallProgress}%
            </span>
            <span className="font-body text-body-sm text-secondary">
              Across {courses.length} active courses
            </span>
          </div>
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
              <circle
                cx="28"
                cy="28"
                r={ringRadius}
                fill="none"
                stroke="#ecefef"
                strokeWidth="5"
              />
              <circle
                cx="28"
                cy="28"
                r={ringRadius}
                fill="none"
                stroke="#284b63"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="ml-ring-progress"
              />
            </svg>
            <BookOpen className="w-4 h-4 text-primary absolute" aria-hidden="true" />
          </div>
        </button>

        {/* Pending Assignments */}
        <button
          type="button"
          onClick={() => onNavigate(NavRoute.Assignments)}
          className="ml-card-hover text-left bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="font-label text-label-md text-on-surface-variant">
              Pending assignments
            </span>
            <span className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-headline-lg text-on-surface tabular-nums">
              {pendingAssignments.length}
            </span>
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container">
              {pendingAssignments.length > 0 ? pendingAssignments[0].dueShort : 'All done'}
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant truncate">
            {pendingAssignments.length > 0
              ? pendingAssignments[0].title
              : 'Every assignment is submitted'}
          </span>
        </button>

        {/* Average Quiz Score */}
        <button
          type="button"
          onClick={() => onNavigate(NavRoute.Progress)}
          className="ml-card-hover text-left bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="font-label text-label-md text-on-surface-variant">
              Average quiz score
            </span>
            <span className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-headline-lg text-on-surface tabular-nums">
              {avgQuizScore}%
            </span>
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
              +6% trend
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant">
            {latestQuiz ? `Latest: ${latestQuiz.scorePct}% on ${latestQuiz.date}` : 'No attempts yet'}
          </span>
        </button>

        {/* Weak Topics */}
        <button
          type="button"
          onClick={() => onNavigate(NavRoute.Progress)}
          className="ml-card-hover text-left bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="font-label text-label-md text-on-surface-variant">
              Weak topics to revise
            </span>
            <span className="w-8 h-8 rounded bg-error-container text-on-error-container flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-headline-lg text-on-surface tabular-nums">
              {weakTopics.length}
            </span>
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-error-container text-on-error-container">
              Needs focus
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant truncate">
            {weakTopics[0]?.name ?? 'No weak topics flagged'}
          </span>
        </button>
      </section>

      {/* Continue Learning Featured Banner */}
      {primaryCourse && (
        <section className="bg-primary text-on-primary rounded-md p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-on-primary/15 text-on-primary">
                Continue learning
              </span>
              <span className="font-body text-body-sm text-on-primary/80">
                {primaryCourse.title} · {primaryCourse.lastModuleLabel}
              </span>
            </div>
            <h2 className="font-headline text-headline-sm md:text-headline-md text-on-primary">
              {primaryCourse.lastLesson}
            </h2>
            <div className="flex items-center gap-3 mt-1 max-w-md">
              <div className="flex-1 h-2 rounded-full bg-on-primary/20 overflow-hidden">
                <div
                  className="h-full bg-secondary-container rounded-full ml-progress-fill"
                  style={{ width: `${ringAnimated ? primaryCourse.progress : 0}%` }}
                />
              </div>
              <span className="font-label text-label-md text-on-primary tabular-nums">
                {primaryCourse.progress}%
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectCourse(primaryCourse.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-pure-white text-primary font-label text-label-lg hover:bg-primary-container"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Resume Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => onStartQuiz('asyncio')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-on-primary/35 text-on-primary font-label text-label-lg hover:bg-on-primary/10"
            >
              <span>Quick Quiz</span>
            </button>
          </div>
        </section>
      )}

      {/* My Courses Grid */}
      <section aria-labelledby="dashboard-courses-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="dashboard-courses-heading"
            className="font-headline text-headline-sm text-on-surface"
          >
            My Courses
          </h2>
          <button
            type="button"
            onClick={() => onNavigate(NavRoute.Courses)}
            className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
          >
            <span>View all courses</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map((course) => {
            const Icon = getCourseIcon(course.iconKey);
            const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
            const doneLessons = course.modules.reduce(
              (acc, m) => acc + m.lessons.filter((l) => l.completed).length,
              0,
            );
            return (
              <div
                key={course.id}
                className="ml-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${course.accentClass}`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant tabular-nums">
                      {doneLessons}/{totalLessons} lessons
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">
                      {course.title}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {course.instructor}
                    </p>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant line-clamp-2">
                    Next: {course.lastLesson}
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between font-label text-label-sm text-on-surface-variant">
                      <span>Progress</span>
                      <span className="text-on-surface tabular-nums">{course.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary ml-progress-fill"
                        style={{ width: `${ringAnimated ? course.progress : 0}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCourse(course.id)}
                    className="w-full py-2 px-3 rounded border border-outline-variant font-label text-label-md text-on-surface hover:border-primary hover:text-primary hover:bg-primary-container/40"
                  >
                    Continue Course
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Two-Column Insights Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column (7 cols) */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* Upcoming Assignments */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Upcoming Assignments
                </h2>
                <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums">
                  {pendingAssignments.length} pending
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(NavRoute.Assignments)}
                className="font-label text-label-md text-primary hover:underline"
              >
                Open Assignments
              </button>
            </div>

            <div className="divide-y divide-outline-variant">
              {assignments.map((item) => {
                const badgeClass =
                  item.category === 'pending'
                    ? 'bg-warning-container text-on-warning-container'
                    : item.category === 'submitted'
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-success-container text-on-success-container';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenAssignment(item.id)}
                    className="w-full py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-surface-container-low/60 px-2 -mx-2 rounded"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-title text-title-md text-on-surface">
                          {item.title}
                        </span>
                        <span
                          className={`font-label text-label-sm px-2 py-0.5 rounded-full ${badgeClass}`}
                        >
                          {item.statusBadge}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                        {item.courseName} · {item.dueLabel}
                      </p>
                    </div>
                    <span className="font-label text-label-md text-primary shrink-0 inline-flex items-center gap-1">
                      {item.category === 'pending' ? 'Submit' : 'View'}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recent Quiz Activity + 5-Quiz Bar Chart */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Recent Quiz Activity
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Last 5 graded checks across your enrolled courses
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(NavRoute.QuizResult)}
                className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
              >
                Latest result
              </button>
            </div>

            {/* 5-bar chart */}
            <div className="relative pt-6 pb-1 px-2 border-b border-outline-variant">
              <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-36">
                {trendBars.map((bar, idx) => {
                  const isHovered = hoveredBarIdx === idx;
                  return (
                    <div
                      key={`${bar.label}-${idx}`}
                      className="flex flex-col items-center h-full justify-end gap-2 relative"
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                    >
                      {isHovered && (
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 rounded bg-on-surface text-pure-white font-label text-label-sm shadow-sm z-10 pointer-events-none tabular-nums">
                          {bar.label}: {bar.score}%
                        </div>
                      )}
                      <span className="font-label text-label-sm text-on-surface tabular-nums">
                        {bar.score}%
                      </span>
                      <div className="w-full max-w-[44px] flex-1 flex items-end">
                        <div
                          className={`w-full rounded-t transition-all duration-500 ${
                            bar.color === 'primary' ? 'bg-primary' : 'bg-secondary'
                          } ${isHovered ? 'opacity-100' : 'opacity-90'}`}
                          style={{ height: `${ringAnimated ? Math.max(bar.score, 12) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-5 gap-3 sm:gap-5 px-2 -mt-2">
              {trendBars.map((bar, idx) => (
                <div key={`lbl-${idx}`} className="text-center">
                  <p className="font-label text-label-sm text-on-surface truncate">
                    {bar.short}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {bar.date}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols) */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          {/* Weak Topics to Revise */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Weak Topics to Revise
              </h2>
              <button
                type="button"
                onClick={() => onNavigate(NavRoute.Progress)}
                className="font-label text-label-md text-primary hover:underline"
              >
                Full breakdown
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {weakTopics.slice(0, 3).map((topic) => (
                <div
                  key={topic.id}
                  className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface">
                        {topic.name}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {topic.missedCount} missed questions
                      </p>
                    </div>
                    <span
                      className={`font-label text-label-sm px-2 py-0.5 rounded-full tabular-nums shrink-0 ${
                        topic.severity === 'error'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {topic.mastery}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ml-progress-fill ${
                        topic.severity === 'error' ? 'bg-error' : 'bg-warning'
                      }`}
                      style={{ width: `${ringAnimated ? topic.mastery : 0}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutor(
                          `Help me master ${topic.name}. Explain the core rule with a short Python example and common mistake.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container font-label text-label-sm hover:bg-secondary hover:text-on-secondary"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ask AI Tutor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartQuiz(topic.quizTopicFilter)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-sm hover:border-primary hover:text-primary"
                    >
                      <span>Practice Now</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* AI Tutor Recommendation Card */}
          <section className="ml-tutor-card bg-surface-container-lowest border border-secondary/35 rounded-md p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  AI Tutor Recommendation
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Grounded in your course notes &amp; labs
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              You missed 2 questions on <strong className="text-on-surface font-semibold">asyncio.gather()</strong> vs{' '}
              <strong className="text-on-surface font-semibold">TaskGroup</strong> exception propagation.
              Want a quick side-by-side walkthrough before Assignment 01?
            </p>
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  'Compare asyncio.gather() and asyncio.TaskGroup() exception propagation with a short runnable example.',
                )
              }
              className="self-start inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-md hover:bg-primary"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Start Guided Review</span>
            </button>
          </section>

          {/* Weekly Learning Activity 7-day Bar Chart */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Weekly Learning Activity
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Goal: {profile.weeklyGoalSessions} focused sessions / week
                </p>
              </div>
              <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container tabular-nums">
                {sessionsDone}/{profile.weeklyGoalSessions}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2 border-b border-outline-variant">
              {WEEKLY_ACTIVITY.map((d) => (
                <div
                  key={d.day}
                  className="flex flex-col items-center justify-end h-full gap-1"
                  title={`${d.day}: ${d.sessions} session${d.sessions === 1 ? '' : 's'}`}
                >
                  <div className="w-full max-w-[28px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t ${d.tone} transition-all duration-500`}
                      style={{ height: `${ringAnimated ? d.heightPct : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2 -mt-2">
              {WEEKLY_ACTIVITY.map((d) => (
                <span
                  key={`day-${d.day}`}
                  className="text-center font-label text-label-sm text-on-surface-variant"
                >
                  {d.day}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
