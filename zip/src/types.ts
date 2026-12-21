export enum NavRoute {
  Dashboard = 'dashboard',
  Courses = 'courses',
  Assignments = 'assignments',
  Quizzes = 'quizzes',
  TakeQuiz = 'take-quiz',
  QuizResult = 'quiz-result',
  Progress = 'progress',
  AiTutor = 'ai-tutor',
  Settings = 'settings',
  Help = 'help',
}

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseItem {
  id: string;
  title: string;
  shortTitle: string;
  instructor: string;
  description: string;
  lastModuleLabel: string;
  lastLesson: string;
  progress: number;
  iconKey: 'code' | 'sparkles' | 'database';
  accentClass: string;
  modules: CourseModule[];
}

export type AssignmentCategory = 'pending' | 'submitted' | 'graded';

export interface RubricItem {
  criterion: string;
  points: number;
}

export interface AssignmentItem {
  id: string;
  code: string;
  title: string;
  courseName: string;
  courseTopic: string;
  summary: string;
  dueLabel: string;
  dueShort: string;
  dueDetail: string;
  daysLeftLabel: string;
  marks: number;
  category: AssignmentCategory;
  statusBadge: string;
  secondaryBadge: string;
  dueOrder: number;
  recentOrder: number;
  statusOrder: number;
  instructions: string;
  requirements: string;
  rubric: RubricItem[];
  resubmittable: boolean;
  submittedAt?: string;
  artifact?: string;
  notesDraft?: string;
  repoDraft?: string;
  fileNameDraft?: string;
  fileSizeDraft?: string;
  score?: number;
  gradedDates?: string;
  feedback?: string;
}

export interface QuizQuestion {
  num: number;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttemptSummary {
  id: string;
  title: string;
  course: string;
  date: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  incorrectCount: number;
  unansweredCount: number;
  timeTaken: string;
  status: 'Passed' | 'Needs Review';
}

export interface QuizReviewQuestion {
  id: string;
  number: number;
  topic: string;
  question: string;
  learnerAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface WeakTopicItem {
  id: string;
  name: string;
  mastery: number;
  missedCount: number;
  severity: 'error' | 'warning';
  description: string;
  quizTopicFilter: string;
}

export interface StrongTopicItem {
  id: string;
  name: string;
  mastery: number;
  missedLabel: string;
}

export interface SourceCitation {
  id: string;
  badge: string;
  title: string;
  meta: string;
  excerpt: string;
  courseId: string;
}

export interface TutorQuizContext {
  sourceLabel: string;
  question?: string;
  userAnswer: string;
  correctAnswer: string;
  topic?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[];
  feedback?: 'up' | 'down' | null;
  stopped?: boolean;
  error?: string;
}

export interface TutorConversation {
  id: string;
  title: string;
  metaDate: string;
  citationCount: number;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  read: boolean;
  targetRoute: NavRoute;
}

export interface LearnerProfile {
  fullName: string;
  firstName: string;
  initials: string;
  cohort: string;
  email: string;
  weeklyGoalSessions: number;
  emailReminders: boolean;
  autosaveQuizzes: boolean;
}

export interface ToastMessage {
  id: number;
  text: string;
  variant?: 'info' | 'warning' | 'error' | 'success';
}
