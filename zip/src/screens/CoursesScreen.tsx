import {
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Database,
  Play,
  Sparkles,
} from 'lucide-react';
import { CourseItem, NavRoute, NotificationItem } from '../types';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface CoursesScreenProps {
  courses: CourseItem[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  onToggleLesson: (courseId: string, moduleId: string, lessonId: string) => void;
  onStartQuiz: (topicFilter?: string) => void;
  onAskTutor: (prompt: string) => void;
  onNavigate: (route: NavRoute) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
}

function getCourseIcon(iconKey: CourseItem['iconKey']) {
  if (iconKey === 'sparkles') return Sparkles;
  if (iconKey === 'database') return Database;
  return Code2;
}

export function CoursesScreen({
  courses,
  selectedCourseId,
  onSelectCourse,
  onToggleLesson,
  onStartQuiz,
  onAskTutor,
  onNavigate,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
}: CoursesScreenProps) {
  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) ?? courses[0];

  if (!activeCourse) return null;

  const totalLessons = activeCourse.modules.reduce(
    (sum, m) => sum + m.lessons.length,
    0,
  );
  const completedLessons = activeCourse.modules.reduce(
    (sum, m) => sum + m.lessons.filter((l) => l.completed).length,
    0,
  );

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[1400px] w-full mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              My Courses
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Track lesson completion across your enrolled cohort modules.
            </p>
          </div>
        </div>
        <NotificationsButton
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
        />
      </header>

      {/* Course selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {courses.map((course) => {
          const Icon = getCourseIcon(course.iconKey);
          const isSelected = course.id === activeCourse.id;
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className={`ml-card-hover text-left rounded-md border p-5 flex flex-col gap-3 ${
                isSelected
                  ? 'bg-surface-container-lowest border-primary ring-1 ring-primary'
                  : 'bg-surface-container-lowest border-outline-variant'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${course.accentClass}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface tabular-nums">
                  {course.progress}%
                </span>
              </div>
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  {course.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  {course.instructor}
                </p>
              </div>
              <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full ml-progress-fill"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Course Curriculum */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-5 md:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-outline-variant">
            <div className="max-w-xl">
              <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container">
                Active curriculum
              </span>
              <h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface mt-2">
                {activeCourse.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                {activeCourse.description}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-headline-md text-primary tabular-nums">
                {activeCourse.progress}%
              </p>
              <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                {completedLessons} of {totalLessons} lessons done
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {activeCourse.modules.map((mod) => {
              const modDone = mod.lessons.filter((l) => l.completed).length;
              return (
                <div
                  key={mod.id}
                  className="border border-outline-variant rounded-md overflow-hidden"
                >
                  <div className="px-4 py-3 bg-surface-container-low/70 flex items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-on-surface">
                      {mod.title}
                    </h3>
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      {modDone}/{mod.lessons.length} complete
                    </span>
                  </div>
                  <ul className="divide-y divide-outline-variant">
                    {mod.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleLesson(activeCourse.id, mod.id, lesson.id)
                          }
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-surface-container-low/40"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            {lesson.completed ? (
                              <CheckCircle2
                                className="w-5 h-5 text-success shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Circle
                                className="w-5 h-5 text-outline shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`font-body text-body-md ${
                                lesson.completed
                                  ? 'text-on-surface-variant line-through'
                                  : 'text-on-surface'
                              }`}
                            >
                              {lesson.title}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant shrink-0">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {lesson.duration}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side Actions */}
        <aside className="xl:col-span-4 flex flex-col gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <h3 className="font-title text-title-md text-on-surface">
              Up next
            </h3>
            <p className="font-label text-label-sm text-secondary">
              {activeCourse.lastModuleLabel}
            </p>
            <p className="font-body text-body-md text-on-surface">
              {activeCourse.lastLesson}
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => onStartQuiz('asyncio')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Practice Module Quiz</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Summarize the key concepts from "${activeCourse.lastLesson}" in ${activeCourse.title} with a short code example.`,
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-secondary/40 bg-secondary-container/50 text-on-secondary-container font-label text-label-md hover:bg-secondary hover:text-on-secondary"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Ask AI Tutor About This Lesson</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(NavRoute.Assignments)}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded border border-outline-variant text-on-surface font-label text-label-md hover:border-primary hover:text-primary"
              >
                View Related Assignments
              </button>
            </div>
          </div>

          <div className="bg-surface-container-low/60 border border-outline-variant rounded-md p-5 flex flex-col gap-2">
            <p className="font-label text-label-sm text-on-surface-variant">
              Instructor
            </p>
            <p className="font-title text-title-md text-on-surface">
              {activeCourse.instructor}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Check off any lesson to update your course progress ring across the dashboard automatically.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
