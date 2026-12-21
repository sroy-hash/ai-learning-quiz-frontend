import { useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { useMeridianStore } from './store/useMeridianStore';
import type { NavRoute } from './types';
import { AIQualityReport } from './views/AIQualityReport';
import { GradeSubmissions } from './views/GradeSubmissions';
import {
  AnalyticsView,
  AssignmentsView,
  CoursesView,
  LearnersView,
  MaterialsView,
  QuizzesView,
  TutorView,
} from './views/SecondaryViews';
import { TrainerDashboard } from './views/TrainerDashboard';
import { TrainerProfile } from './views/TrainerProfile';

export default function App() {
  const {
    state,
    setSidebarCollapsed,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile,
    updatePreferences,
    saveSubmissionDraft,
    publishSubmissionGrade,
    addEvaluationRun,
    retryMaterial,
    publishQuiz,
    addTutorMessage,
  } = useMeridianStore();

  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('CRS-101');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('a-rag');
  const [profileSection, setProfileSection] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const navigate = (route: NavRoute, options?: { assignmentId?: string; sectionHash?: string }) => {
    if (options?.assignmentId) {
      setSelectedAssignmentId(options.assignmentId);
    }
    setProfileSection(options?.sectionHash);
    setActiveRoute(route);
    if (!options?.sectionHash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const totalQuizzes = useMemo(
    () => state.quizzes.filter((q) => q.status === 'Published').length,
    [state.quizzes]
  );

  const pendingGradingCount = useMemo(() => {
    return state.assignments.reduce((sum, a) => {
      const localGraded = a.submissions.filter((s) => s.status === 'Graded').length;
      const graded = Math.min(a.submittedBase, a.gradedBase + localGraded);
      return sum + Math.max(0, a.submittedBase - graded);
    }, 0);
  }, [state.assignments]);

  const activeAssignment =
    state.assignments.find((a) => a.id === selectedAssignmentId) ?? state.assignments[0];

  const breadcrumbs = useMemo(() => {
    switch (activeRoute) {
      case 'dashboard':
        return { parent: 'Trainer Workspace', current: 'Dashboard' };
      case 'courses':
        return { parent: 'Trainer Workspace', current: 'My Courses' };
      case 'materials':
        return { parent: 'Trainer Workspace', current: 'Materials & Topics' };
      case 'learners':
        return { parent: 'Trainer Workspace', current: 'Learners' };
      case 'quizzes':
        return { parent: 'Trainer Workspace', current: 'Quizzes' };
      case 'assignments':
        return { parent: 'Trainer Workspace', current: 'Assignments' };
      case 'grade':
        return { parent: 'Assignments', current: `${activeAssignment.title} · Grade` };
      case 'analytics':
        return { parent: 'Trainer Workspace', current: 'Results & Analytics' };
      case 'tutor':
        return { parent: 'Trainer Workspace', current: 'AI Tutor' };
      case 'quality':
        return { parent: 'Trainer Workspace', current: 'AI Quality Report' };
      case 'profile':
        return { parent: 'Trainer Workspace', current: 'Trainer Profile' };
    }
  }, [activeRoute, activeAssignment.title]);

  return (
    <>
      <AppShell
        activeRoute={activeRoute}
        breadcrumbParent={breadcrumbs.parent}
        breadcrumbCurrent={breadcrumbs.current}
        showBackToAssignments={activeRoute === 'grade'}
        showCourseTabs={activeRoute === 'quality'}
        sidebarCollapsed={state.sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed(!state.sidebarCollapsed)}
        onNavigate={(route, sectionHash) => navigate(route, { sectionHash })}
        profile={state.profile}
        notifications={state.notifications}
        onMarkRead={markNotificationRead}
        onMarkAllRead={markAllNotificationsRead}
        onSignOutToast={() => showToast('Session locked — trainer workspace remains active.')}
      >
        {activeRoute === 'dashboard' && (
          <TrainerDashboard
            profile={state.profile}
            courses={state.courses}
            selectedCourseId={selectedCourseId}
            totalQuizzes={totalQuizzes}
            pendingGradingCount={pendingGradingCount}
            onSelectCourse={(id) => setSelectedCourseId(id)}
            onNavigate={(route, opts) => navigate(route, { assignmentId: opts?.assignmentId })}
          />
        )}

        {activeRoute === 'grade' && (
          <GradeSubmissions
            assignments={state.assignments}
            selectedAssignmentId={selectedAssignmentId}
            onSelectAssignment={(id) => setSelectedAssignmentId(id)}
            onSaveDraft={saveSubmissionDraft}
            onPublishGrade={publishSubmissionGrade}
          />
        )}

        {activeRoute === 'quality' && (
          <AIQualityReport runs={state.evalRuns} onRunEvaluation={addEvaluationRun} />
        )}

        {activeRoute === 'profile' && (
          <TrainerProfile
            profile={state.profile}
            courses={state.courses}
            focusSection={profileSection}
            onUpdateProfile={updateProfile}
            onUpdatePreferences={updatePreferences}
            onOpenCourse={(courseId, route) => {
              setSelectedCourseId(courseId);
              navigate(route);
            }}
          />
        )}

        {activeRoute === 'courses' && (
          <CoursesView
            courses={state.courses}
            onOpenCourse={(courseId) => {
              setSelectedCourseId(courseId);
              navigate('dashboard');
            }}
          />
        )}

        {activeRoute === 'materials' && (
          <MaterialsView
            materials={state.materials}
            onRetry={(id) => {
              retryMaterial(id);
              showToast('Re-indexing material document…');
            }}
          />
        )}

        {activeRoute === 'learners' && <LearnersView courses={state.courses} />}

        {activeRoute === 'quizzes' && (
          <QuizzesView
            quizzes={state.quizzes}
            onPublish={(id) => {
              publishQuiz(id);
              showToast('Quiz published to assigned learners.');
            }}
          />
        )}

        {activeRoute === 'assignments' && (
          <AssignmentsView
            assignments={state.assignments}
            onGradeAssignment={(assignmentId) => {
              setSelectedAssignmentId(assignmentId);
              navigate('grade', { assignmentId });
            }}
          />
        )}

        {activeRoute === 'analytics' && (
          <AnalyticsView courses={state.courses} onNavigate={(r) => navigate(r)} />
        )}

        {activeRoute === 'tutor' && (
          <TutorView messages={state.tutorMessages} onSendMessage={addTutorMessage} />
        )}
      </AppShell>

      {toast && (
        <div
          role="status"
          className="meridian-enter fixed bottom-6 right-6 z-50 rounded-md border border-success bg-success-container text-on-success-container px-gutter-md py-gutter-sm shadow-lg flex items-center gap-gutter-sm"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-md">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss toast"
            className="cursor-pointer opacity-75 hover:opacity-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
