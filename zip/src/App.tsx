import { useCallback, useEffect, useState } from 'react';
import {
  AssignmentItem,
  CourseItem,
  LearnerProfile,
  NavRoute,
  NotificationItem,
  QuizAttemptSummary,
  QuizReviewQuestion,
  ToastMessage,
  TutorConversation,
  TutorQuizContext,
} from './types';
import {
  DEFAULT_PROFILE,
  INITIAL_ASSIGNMENTS,
  INITIAL_CONVERSATIONS,
  INITIAL_COURSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_REVIEW_QUESTIONS,
  STRONG_TOPICS,
  WEAK_TOPICS,
} from './data/meridianData';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { ToastHost } from './components/ToastHost';
import { DashboardScreen } from './screens/DashboardScreen';
import { CoursesScreen } from './screens/CoursesScreen';
import { AssignmentsScreen } from './screens/AssignmentsScreen';
import { QuizzesScreen } from './screens/QuizzesScreen';
import { TakeQuizScreen } from './screens/TakeQuizScreen';
import { QuizResultScreen } from './screens/QuizResultScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { AiTutorScreen } from './screens/AiTutorScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { HelpScreen } from './screens/HelpScreen';

const STORAGE_KEY = 'meridian_learn_state_v1';

interface PersistedState {
  profile: LearnerProfile;
  courses: CourseItem[];
  assignments: AssignmentItem[];
  quizAttempts: QuizAttemptSummary[];
  latestReview: QuizReviewQuestion[];
  conversations: TutorConversation[];
  notifications: NotificationItem[];
  sidebarCollapsed: boolean;
}

function loadPersistedState(): Partial<PersistedState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export default function App() {
  const [persisted] = useState<Partial<PersistedState>>(() => loadPersistedState());

  const [activeRoute, setActiveRoute] = useState<NavRoute>(NavRoute.Dashboard);
  const [profile, setProfile] = useState<LearnerProfile>(
    persisted.profile ?? DEFAULT_PROFILE,
  );
  const [courses, setCourses] = useState<CourseItem[]>(
    persisted.courses ?? INITIAL_COURSES,
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(
    persisted.assignments ?? INITIAL_ASSIGNMENTS,
  );
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptSummary[]>(
    persisted.quizAttempts ?? INITIAL_QUIZ_ATTEMPTS,
  );
  const [latestReview, setLatestReview] = useState<QuizReviewQuestion[]>(
    persisted.latestReview ?? INITIAL_REVIEW_QUESTIONS,
  );
  const [conversations, setConversations] = useState<TutorConversation[]>(
    persisted.conversations ?? INITIAL_CONVERSATIONS,
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    persisted.notifications ?? INITIAL_NOTIFICATIONS,
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
    persisted.sidebarCollapsed ?? false,
  );

  // Ephemeral UI / handoff state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    INITIAL_COURSES[0].id,
  );
  const [initialAssignmentId, setInitialAssignmentId] = useState<string | null>(
    null,
  );
  const [quizTopicFilter, setQuizTopicFilter] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string>(
    (persisted.conversations ?? INITIAL_CONVERSATIONS)[0]?.id ?? 'conv-1',
  );
  const [historyCollapsed, setHistoryCollapsed] = useState(false);
  const [tutorContext, setTutorContext] = useState<TutorQuizContext | null>(null);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        courses,
        assignments,
        quizAttempts,
        latestReview,
        conversations,
        notifications,
        sidebarCollapsed,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    profile,
    courses,
    assignments,
    quizAttempts,
    latestReview,
    conversations,
    notifications,
    sidebarCollapsed,
  ]);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  const navigate = useCallback((route: NavRoute) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleLesson = useCallback(
    (courseId: string, moduleId: string, lessonId: string) => {
      setCourses((prev) =>
        prev.map((course) => {
          if (course.id !== courseId) return course;
          const modules = course.modules.map((mod) => {
            if (mod.id !== moduleId) return mod;
            return {
              ...mod,
              lessons: mod.lessons.map((l) =>
                l.id === lessonId ? { ...l, completed: !l.completed } : l,
              ),
            };
          });
          const total = modules.reduce((s, m) => s + m.lessons.length, 0);
          const done = modules.reduce(
            (s, m) => s + m.lessons.filter((l) => l.completed).length,
            0,
          );
          const progress = total > 0 ? Math.round((done / total) * 100) : 0;
          return { ...course, modules, progress };
        }),
      );
    },
    [],
  );

  const handleSubmitAssignment = useCallback(
    (
      assignmentId: string,
      payload: {
        repoUrl: string;
        notes: string;
        fileName?: string;
        fileSize?: string;
      },
    ) => {
      const stamp = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const time = new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      });
      const artifact = payload.fileName
        ? `File: ${payload.fileName} ${payload.fileSize ?? ''}`.trim()
        : `Repository: ${payload.repoUrl}`;

      setAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId
            ? {
                ...a,
                category: 'submitted',
                statusBadge: 'Submitted',
                secondaryBadge: 'Under Review',
                dueLabel: `Submitted ${stamp.replace(', 2026', '')}`,
                dueShort: 'Submitted',
                dueDetail: `Submitted ${stamp} at ${time}`,
                daysLeftLabel: 'Under review',
                submittedAt: `Submitted ${stamp} at ${time}`,
                artifact,
                repoDraft: payload.repoUrl,
                notesDraft: payload.notes,
                fileNameDraft: payload.fileName,
                fileSizeDraft: payload.fileSize,
              }
            : a,
        ),
      );
    },
    [],
  );

  const handleCompleteQuiz = useCallback(
    (attempt: QuizAttemptSummary, reviewQuestions: QuizReviewQuestion[]) => {
      setQuizAttempts((prev) => [attempt, ...prev]);
      setLatestReview(reviewQuestions);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Quiz graded: ${attempt.scorePct}%`,
          subtitle: `${attempt.title} · View feedback`,
          read: false,
          targetRoute: NavRoute.QuizResult,
        },
        ...prev,
      ]);
      showToast(`Quiz graded: ${attempt.scorePct}%`, 'success');
    },
    [showToast],
  );

  const handleCreateConversation = useCallback((): string => {
    const newId = `conv-${Date.now()}`;
    const newConv: TutorConversation = {
      id: newId,
      title: 'New chat',
      metaDate: 'Just now',
      citationCount: 0,
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newId);
    return newId;
  }, []);

  const handleUpdateConversation = useCallback(
    (id: string, updater: (conv: TutorConversation) => TutorConversation) => {
      setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
    },
    [],
  );

  const handleDeleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (activeConversationId === id) {
          setActiveConversationId(next[0]?.id ?? '');
        }
        return next;
      });
      showToast('Conversation deleted.', 'info');
    },
    [activeConversationId, showToast],
  );

  const handleAskTutor = useCallback(
    (prompt?: string, context?: TutorQuizContext) => {
      if (context) {
        setTutorContext(context);
      }
      if (prompt) {
        const newId = handleCreateConversation();
        setActiveConversationId(newId);
        setPendingTutorPrompt(prompt);
      }
      navigate(NavRoute.AiTutor);
    },
    [handleCreateConversation, navigate],
  );

  const handleStartQuiz = useCallback(
    (topicFilter?: string) => {
      setQuizTopicFilter(topicFilter ?? null);
      navigate(NavRoute.TakeQuiz);
    },
    [navigate],
  );

  const handleSelectCourse = useCallback(
    (courseId: string) => {
      setSelectedCourseId(courseId);
      navigate(NavRoute.Courses);
    },
    [navigate],
  );

  const handleOpenAssignment = useCallback(
    (assignmentId: string) => {
      setInitialAssignmentId(assignmentId);
      navigate(NavRoute.Assignments);
    },
    [navigate],
  );

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const handleSelectNotification = useCallback(
    (notif: NotificationItem) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
      );
      navigate(notif.targetRoute);
    },
    [navigate],
  );

  const handleResetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setProfile(DEFAULT_PROFILE);
    setCourses(INITIAL_COURSES);
    setAssignments(INITIAL_ASSIGNMENTS);
    setQuizAttempts(INITIAL_QUIZ_ATTEMPTS);
    setLatestReview(INITIAL_REVIEW_QUESTIONS);
    setConversations(INITIAL_CONVERSATIONS);
    setActiveConversationId(INITIAL_CONVERSATIONS[0].id);
    setNotifications(INITIAL_NOTIFICATIONS);
    setTutorContext(null);
    showToast('Local cohort data restored.', 'success');
    navigate(NavRoute.Dashboard);
  }, [navigate, showToast]);

  const pendingAssignmentsCount = assignments.filter(
    (a) => a.category === 'pending',
  ).length;
  const latestAttempt = quizAttempts[0] ?? INITIAL_QUIZ_ATTEMPTS[0];

  // Focused full-screen exam layout for TakeQuiz
  if (activeRoute === NavRoute.TakeQuiz) {
    return (
      <>
        <TakeQuizScreen
          initialTopicFilter={quizTopicFilter}
          autosaveEnabled={profile.autosaveQuizzes}
          onExit={() => navigate(NavRoute.Quizzes)}
          onCompleteQuiz={handleCompleteQuiz}
          onViewResult={() => navigate(NavRoute.QuizResult)}
        />
        <ToastHost toasts={toasts} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={navigate}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        pendingAssignmentsCount={pendingAssignmentsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={() => setLogoutModalOpen(true)}
        showExpandHistoryBtn={activeRoute === NavRoute.AiTutor && historyCollapsed}
        onExpandHistory={() => setHistoryCollapsed(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <main className="flex-1 flex flex-col min-w-0">
          {activeRoute === NavRoute.Dashboard && (
            <DashboardScreen
              profile={profile}
              courses={courses}
              assignments={assignments}
              quizAttempts={quizAttempts}
              weakTopics={WEAK_TOPICS}
              notifications={notifications}
              onNavigate={navigate}
              onSelectCourse={handleSelectCourse}
              onOpenAssignment={handleOpenAssignment}
              onStartQuiz={handleStartQuiz}
              onAskTutor={handleAskTutor}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onLogout={() => setLogoutModalOpen(true)}
            />
          )}

          {activeRoute === NavRoute.Courses && (
            <CoursesScreen
              courses={courses}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              onToggleLesson={handleToggleLesson}
              onStartQuiz={handleStartQuiz}
              onAskTutor={(prompt) => handleAskTutor(prompt)}
              onNavigate={navigate}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />
          )}

          {activeRoute === NavRoute.Assignments && (
            <AssignmentsScreen
              assignments={assignments}
              initialSelectedId={initialAssignmentId}
              onClearInitialSelected={() => setInitialAssignmentId(null)}
              onSubmitAssignment={handleSubmitAssignment}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onShowToast={showToast}
            />
          )}

          {activeRoute === NavRoute.Quizzes && (
            <QuizzesScreen
              attempts={quizAttempts}
              onStartQuiz={handleStartQuiz}
              onViewResult={() => navigate(NavRoute.QuizResult)}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />
          )}

          {activeRoute === NavRoute.QuizResult && (
            <QuizResultScreen
              attempt={latestAttempt}
              reviewQuestions={latestReview}
              onBackToQuizzes={() => navigate(NavRoute.Quizzes)}
              onPracticeTopic={handleStartQuiz}
              onAskTutorWithContext={(ctx, prompt) => handleAskTutor(prompt, ctx)}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />
          )}

          {activeRoute === NavRoute.Progress && (
            <ProgressScreen
              weakTopics={WEAK_TOPICS}
              strongTopics={STRONG_TOPICS}
              onStartQuiz={handleStartQuiz}
              onAskTutor={(prompt) => handleAskTutor(prompt)}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />
          )}

          {activeRoute === NavRoute.AiTutor && (
            <AiTutorScreen
              conversations={conversations}
              activeConversationId={activeConversationId}
              onSelectConversation={setActiveConversationId}
              onCreateConversation={handleCreateConversation}
              onUpdateConversation={handleUpdateConversation}
              onDeleteConversation={handleDeleteConversation}
              historyCollapsed={historyCollapsed}
              onToggleHistoryCollapsed={() => setHistoryCollapsed((v) => !v)}
              quizContext={tutorContext}
              onDismissQuizContext={() => setTutorContext(null)}
              pendingPrompt={pendingTutorPrompt}
              onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onShowToast={showToast}
              onOpenCourse={handleSelectCourse}
            />
          )}

          {activeRoute === NavRoute.Settings && (
            <SettingsScreen
              profile={profile}
              onSaveProfile={setProfile}
              onResetDemoData={handleResetDemoData}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onShowToast={showToast}
            />
          )}

          {activeRoute === NavRoute.Help && (
            <HelpScreen
              onAskTutor={(prompt) => handleAskTutor(prompt)}
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onSelectNotification={handleSelectNotification}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />
          )}
        </main>

        {activeRoute !== NavRoute.AiTutor && (
          <Footer onNavigate={navigate} onShowToast={(t) => showToast(t, 'info')} />
        )}
      </div>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/50 ml-modal-backdrop"
            onClick={() => setLogoutModalOpen(false)}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-sm bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4">
            <h2 id="logout-modal-title" className="font-headline text-headline-sm text-on-surface">
              Sign out?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Your local learning progress stays saved in this browser for when you return.
            </p>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutModalOpen(false);
                  showToast('Signed out of demo session.', 'info');
                  navigate(NavRoute.Dashboard);
                }}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastHost toasts={toasts} />
    </div>
  );
}
