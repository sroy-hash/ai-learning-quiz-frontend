import { useAuth } from '@/context/AuthContext';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminQuizzesHub } from '@/pages/admin/AdminQuizzesHub';
import { OrgSettings } from '@/pages/admin/OrgSettings';
import { TrainerDashboard } from '@/pages/trainer/TrainerDashboard';
import { TrainerAssignments } from '@/pages/trainer/TrainerAssignments';
import { QuizList } from '@/pages/trainer/QuizList';
import { TrainerProfile } from '@/pages/trainer/TrainerProfile';
import { LearnerDashboard } from '@/pages/learner/LearnerDashboard';
import { LearnerAssignments } from '@/pages/learner/LearnerAssignments';
import { LearnerQuizzes } from '@/pages/learner/LearnerQuizzes';
import { LearnerSettings } from '@/pages/learner/LearnerSettings';
import { Unauthorized } from '@/pages/errors/Unauthorized';

export function RoleDashboard() {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'admin') return <AdminDashboard />;
  if (currentUser?.role === 'trainer') return <TrainerDashboard />;
  return <LearnerDashboard />;
}

export function RoleAssignments() {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'trainer' || currentUser?.role === 'admin') {
    return <TrainerAssignments />;
  }
  if (currentUser?.role === 'learner') {
    return <LearnerAssignments />;
  }
  return <Unauthorized />;
}

export function RoleQuizzes() {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'admin') return <AdminQuizzesHub />;
  if (currentUser?.role === 'trainer') return <QuizList global />;
  return <LearnerQuizzes />;
}

export function RoleSettings() {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'admin') return <OrgSettings />;
  if (currentUser?.role === 'trainer') return <TrainerProfile />;
  return <LearnerSettings />;
}
