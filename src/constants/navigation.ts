import type { UserRole } from '@/types';

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  icon: string;
  matchPrefixes?: string[];
  badgeKey?: 'pendingAssignments' | 'pendingGrading' | 'draftQuizzes';
  tintSecondary?: boolean;
  section?: 'workspace' | 'admin' | 'footer';
}

export const ADMIN_NAV: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'dashboard', section: 'workspace' },
  { id: 'courses', label: 'Courses', path: '/courses', icon: 'menu_book', matchPrefixes: ['/courses'], section: 'workspace' },
  { id: 'team', label: 'Team Members', path: '/settings/team', icon: 'group', section: 'workspace' },
  { id: 'quizzes', label: 'Quizzes', path: '/quizzes', icon: 'quiz', section: 'workspace' },
  { id: 'assignments', label: 'Assignments', path: '/courses/c1/assignments', icon: 'assignment', section: 'workspace' },
  { id: 'analytics', label: 'Analytics', path: '/analytics', icon: 'insights', section: 'workspace' },
  { id: 'invitations', label: 'Invitations', path: '/settings/team?tab=invitations', icon: 'mail', section: 'admin' },
  { id: 'usage', label: 'AI Usage & Cost', path: '/settings/usage', icon: 'token', section: 'admin' },
  { id: 'settings', label: 'Org Settings', path: '/settings', icon: 'settings', section: 'admin' },
];

export const TRAINER_NAV: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'dashboard', section: 'workspace' },
  { id: 'courses', label: 'My Courses', path: '/courses', icon: 'menu_book', matchPrefixes: ['/courses'], section: 'workspace' },
  { id: 'materials', label: 'Materials & Topics', path: '/courses/c1/material', icon: 'folder_open', matchPrefixes: ['/courses/c1/material', '/courses/c1/topics'], section: 'workspace' },
  { id: 'learners', label: 'Learners', path: '/courses/c1/learners', icon: 'group', section: 'workspace' },
  { id: 'quizzes', label: 'Quizzes', path: '/quizzes', icon: 'quiz', badgeKey: 'draftQuizzes', matchPrefixes: ['/quizzes'], section: 'workspace' },
  { id: 'assignments', label: 'Assignments', path: '/courses/c1/assignments', icon: 'assignment', badgeKey: 'pendingGrading', matchPrefixes: ['/assignments'], section: 'workspace' },
  { id: 'quality', label: 'AI Quality', path: '/courses/c1/evaluation', icon: 'verified', section: 'workspace' },
  { id: 'profile', label: 'Profile & Prefs', path: '/settings', icon: 'settings', section: 'footer' },
];

export const LEARNER_NAV: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'dashboard', section: 'workspace' },
  { id: 'courses', label: 'My Courses', path: '/courses', icon: 'menu_book', matchPrefixes: ['/courses'], section: 'workspace' },
  { id: 'assignments', label: 'Assignments', path: '/courses/c1/assignments', icon: 'assignment', badgeKey: 'pendingAssignments', section: 'workspace' },
  { id: 'quizzes', label: 'Quizzes', path: '/quizzes', icon: 'quiz', matchPrefixes: ['/quizzes', '/attempts'], section: 'workspace' },
  { id: 'progress', label: 'My Progress', path: '/progress', icon: 'trending_up', section: 'workspace' },
  { id: 'tutor', label: 'AI Tutor', path: '/courses/c1/tutor', icon: 'auto_awesome', tintSecondary: true, section: 'workspace' },
  { id: 'settings', label: 'Settings', path: '/settings', icon: 'settings', section: 'footer' },
  { id: 'help', label: 'Help Center', path: '/help', icon: 'help', section: 'footer' },
];

export function getNavForRole(role: UserRole): NavItemConfig[] {
  if (role === 'admin') return ADMIN_NAV;
  if (role === 'trainer') return TRAINER_NAV;
  return LEARNER_NAV;
}

export interface CourseTabConfig {
  id: string;
  label: string;
  path: (courseId: string) => string;
  roles: UserRole[];
}

export const COURSE_TABS: CourseTabConfig[] = [
  { id: 'overview', label: 'Overview', path: (id) => `/courses/${id}`, roles: ['admin', 'trainer', 'learner'] },
  { id: 'material', label: 'Materials', path: (id) => `/courses/${id}/material`, roles: ['trainer'] },
  { id: 'topics', label: 'Topics', path: (id) => `/courses/${id}/topics`, roles: ['trainer'] },
  { id: 'learners', label: 'Learners', path: (id) => `/courses/${id}/learners`, roles: ['trainer'] },
  { id: 'quizzes', label: 'Quizzes', path: (id) => `/courses/${id}/quizzes`, roles: ['trainer'] },
  { id: 'assignments', label: 'Assignments', path: (id) => `/courses/${id}/assignments`, roles: ['trainer', 'learner'] },
  { id: 'tutor', label: 'AI Tutor', path: (id) => `/courses/${id}/tutor`, roles: ['learner'] },
  { id: 'evaluation', label: 'AI Quality', path: (id) => `/courses/${id}/evaluation`, roles: ['trainer'] },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin Workspace',
  trainer: 'Trainer Portal',
  learner: 'Learner Portal',
};
