export type UserRole = 'admin' | 'trainer' | 'learner';

export type ScreenId =
  | 'landing'
  | 'signup'
  | 'login'
  | 'accept-invite'
  | 'dashboard'
  | 'courses'
  | 'course-detail'
  | 'team'
  | 'quizzes'
  | 'assignments'
  | 'analytics'
  | 'invitations'
  | 'usage'
  | 'settings';

export type CourseTab = 'overview' | 'material' | 'quizzes' | 'assignments' | 'tutor' | 'learners';

export interface Organisation {
  id: string;
  name: string;
  workspace: string;
  initials: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  orgId: string;
  status: 'Active' | 'Pending';
  joinedAt: string;
  enrolledCourseIds: string[];
}

export interface Topic {
  id: string;
  order: number;
  title: string;
  summary: string;
}

export interface MaterialItem {
  id: string;
  title: string;
  fileType: 'PDF' | 'DOCX' | 'MD' | 'TXT';
  sizeLabel: string;
  pages: number;
  chunks: number;
  status: 'Processed' | 'Processing' | 'Failed';
  uploadedBy: string;
  uploadedAt: string;
  summary: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  userName: string;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  completedAt: string;
  answers: number[];
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeLimitMin: number;
  dueDate: string;
  status: 'Published' | 'Draft';
  questions: QuizQuestion[];
  attempts: QuizAttempt[];
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'Published' | 'Overdue' | 'Due Soon' | 'Draft';
  submissionsCount: number;
  submittedByMe?: boolean;
  submissionText?: string;
}

export interface Course {
  id: string;
  orgId: string;
  title: string;
  description: string;
  creator: string;
  icon: string;
  accent: 'primary' | 'secondary';
  topics: Topic[];
  materials: MaterialItem[];
  enrolledCount: number;
  enrolledMemberIds: string[];
}

export interface Invitation {
  id: string;
  orgId: string;
  orgName: string;
  orgInitials: string;
  email: string;
  role: UserRole;
  status: 'Pending' | 'Accepted';
  invitedBy: string;
  createdAt: string;
  token: string;
}

export interface ActivityItem {
  id: string;
  icon: string;
  tone: 'primary' | 'secondary' | 'success';
  text: string;
  timeAgo: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citation?: string;
  timestamp: string;
  error?: boolean;
}

export interface AppDataState {
  organisations: Organisation[];
  activeOrgId: string;
  members: UserProfile[];
  courses: Course[];
  quizzes: Quiz[];
  assignments: Assignment[];
  invitations: Invitation[];
  activities: ActivityItem[];
  tutorHistory: Record<string, TutorMessage[]>;
  aiRequestsCount: number;
  aiInputTokens: number;
  aiOutputTokens: number;
}
