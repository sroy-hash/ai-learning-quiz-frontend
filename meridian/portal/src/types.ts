export type NavRoute =
  | 'dashboard'
  | 'courses'
  | 'materials'
  | 'learners'
  | 'quizzes'
  | 'assignments'
  | 'grade'
  | 'analytics'
  | 'tutor'
  | 'quality'
  | 'profile';

export interface Learner {
  uid: string;
  name: string;
  email: string;
  progress: number;
  status: 'On track' | 'Ahead' | 'Needs review';
  lastActive: string;
  quizAvg: number;
}

export interface Course {
  id: string;
  title: string;
  desc: string;
  learnersCount: number;
  topics: number;
  materialsIndexed: number;
  status: 'Active' | 'Draft';
  quizzes: number;
  pendingGrading: number;
  avgScore: number;
  learners: Learner[];
}

export interface RubricCriterion {
  label: string;
  score: number;
  max: number;
}

export interface Submission {
  id: string;
  initials: string;
  name: string;
  status: 'Submitted' | 'Graded' | 'Not submitted';
  submittedAt: string;
  marks: number | null;
  draftMarks: number | null;
  aiMarks: number | null;
  aiFeedback: string;
  trainerFeedback: string;
  summaryNotes: string;
  fileName: string;
  fileMeta: string;
  fileContent: string;
  benchmarkOutput: string;
  rubric: RubricCriterion[];
}

export interface Assignment {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  dueLabel: string;
  daysLeft: number;
  totalMarks: number;
  enrolled: number;
  submittedBase: number;
  gradedBase: number;
  status: 'Open' | 'Draft' | 'Closed';
  submissions: Submission[];
}

export interface EvaluationRun {
  runNumber: number;
  timestamp: string;
  promptsCount: number;
  faithfulness: number;
  distractorQuality: number;
  hallucinationRate: number;
  meanLatency: number;
  p95Latency: number;
  compositeScore: number;
}

export interface NotificationItem {
  id: string;
  kind: 'enrollment' | 'ready' | 'error' | 'quiz_ai' | 'publish' | 'quiz_done' | 'submission' | 'pending' | 'deadline' | 'quality';
  tone: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  title: string;
  desc: string;
  time: string;
  read: boolean;
  actionLabel: string;
  targetRoute: NavRoute;
}

export interface MaterialItem {
  id: string;
  courseId: string;
  name: string;
  type: 'PDF' | 'VTT' | 'MD' | 'IPYNB';
  size: string;
  topics: number;
  status: 'Ready' | 'Processing' | 'Timeout';
  uploadedAt: string;
}

export interface QuizItem {
  id: string;
  courseId: string;
  title: string;
  questionsCount: number;
  attempts: number;
  avgScore: number | null;
  status: 'Published' | 'Draft';
  dueLabel: string;
}

export interface ProfileData {
  name: string;
  initials: string;
  email: string;
  phone: string;
  role: string;
  designation: string;
  organisation: string;
  joinedDate: string;
  timezone: string;
  twoFactorEnabled: boolean;
  preferences: {
    docProcessing: boolean;
    quizCompletions: boolean;
    assignmentSubmissions: boolean;
    aiQualityReports: boolean;
  };
}

export interface DeadlineItem {
  id: string;
  title: string;
  courseLabel: string;
  dueDate: string;
  daysLeft: number;
  tone: 'warning' | 'secondary' | 'primary';
  targetRoute: NavRoute;
  assignmentId?: string;
}

export interface PendingTaskItem {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  variant: 'primary' | 'outline';
  isError?: boolean;
  targetRoute: NavRoute;
  assignmentId?: string;
}

export interface ActivityItem {
  id: string;
  kind: 'submission' | 'quiz' | 'enrollment' | 'upload';
  actor?: string;
  action: string;
  target: string;
  meta: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: string[];
  time: string;
}
