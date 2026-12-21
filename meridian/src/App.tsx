import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AiQualityView } from './views/AiQualityView';
import { AiTutorView } from './views/AiTutorView';
import { AssignmentsView } from './views/AssignmentsView';
import { CourseMaterialView } from './views/CourseMaterialView';
import { CourseTopicsView } from './views/CourseTopicsView';
import { DashboardView } from './views/DashboardView';
import { GenerateQuizView } from './views/GenerateQuizView';
import { LearnersView } from './views/LearnersView';
import { QuizListView } from './views/QuizListView';
import { QuizResultLearnerView } from './views/QuizResultLearnerView';
import { QuizResultsTrainerView } from './views/QuizResultsTrainerView';
import { QuizReviewEditView } from './views/QuizReviewEditView';
import { TakeQuizView } from './views/TakeQuizView';

function AppRouter() {
  const { route, selectedQuiz } = useApp();

  switch (route) {
    case 'material':
      return <CourseMaterialView />;
    case 'topics':
      return <CourseTopicsView />;
    case 'learners':
      return <LearnersView />;
    case 'dashboard':
      return (
        <AppShell activeNav="dashboard" breadcrumbs={[{ label: 'Dashboard' }]}>
          <DashboardView />
        </AppShell>
      );
    case 'quizzes':
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Course Setup', route: 'material' },
            { label: 'Quizzes' },
          ]}
        >
          <QuizListView />
        </AppShell>
      );
    case 'generate-quiz':
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Quizzes', route: 'quizzes' },
            { label: 'Generate Quiz' },
          ]}
        >
          <GenerateQuizView />
        </AppShell>
      );
    case 'quiz-review-edit':
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Quizzes', route: 'quizzes' },
            { label: selectedQuiz?.title || 'Review & Edit' },
          ]}
        >
          <QuizReviewEditView />
        </AppShell>
      );
    case 'quiz-results-trainer':
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Quizzes', route: 'quizzes' },
            { label: 'Results' },
          ]}
        >
          <QuizResultsTrainerView />
        </AppShell>
      );
    case 'quiz-result':
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Quizzes', route: 'quizzes' },
            { label: 'Attempt Result' },
          ]}
        >
          <QuizResultLearnerView />
        </AppShell>
      );
    case 'take-quiz':
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Quizzes', route: 'quizzes' },
            { label: 'Take Quiz' },
          ]}
        >
          <TakeQuizView />
        </AppShell>
      );
    case 'assignments':
      return (
        <AppShell
          activeNav="assignments"
          breadcrumbs={[
            { label: 'Course Setup', route: 'material' },
            { label: 'Assignments' },
          ]}
        >
          <AssignmentsView />
        </AppShell>
      );
    case 'ai-tutor':
      return (
        <AppShell activeNav="ai-tutor" breadcrumbs={[{ label: 'AI Tutor' }]}>
          <AiTutorView />
        </AppShell>
      );
    case 'ai-quality':
      return (
        <AppShell
          activeNav="ai-quality"
          breadcrumbs={[
            { label: 'Course Setup', route: 'material' },
            { label: 'AI Quality' },
          ]}
        >
          <AiQualityView />
        </AppShell>
      );
    default:
      return (
        <AppShell
          activeNav="quizzes"
          breadcrumbs={[
            { label: 'Course Setup', route: 'material' },
            { label: 'Quizzes' },
          ]}
        >
          <QuizListView />
        </AppShell>
      );
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
