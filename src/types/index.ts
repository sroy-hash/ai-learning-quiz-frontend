export type UserRole = 'admin' | 'trainer' | 'learner';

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
  designation?: string;
  phone?: string;
  timezone?: string;
  twoFactorEnabled?: boolean;
  cohort?: string;
  weeklyGoalSessions?: number;
  preferences?: {
    docProcessing: boolean;
    quizCompletions: boolean;
    assignmentSubmissions: boolean;
    aiQualityReports: boolean;
    emailReminders: boolean;
    autosaveQuizzes: boolean;
  };
}

export interface AuthSession {
  isAuthenticated: boolean;
  userId: string;
  role: UserRole;
}

export interface Topic {
  id: string;
  courseId: string;
  order: number;
  title: string;
  summary: string;
  docsCount: number;
  questionsCount: number;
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

export interface MaterialItem {
  id: string;
  courseId: string;
  title: string;
  fileType: 'PDF' | 'DOCX' | 'MD' | 'TXT' | 'VTT' | 'IPYNB';
  sizeLabel: string;
  pages: number;
  chunks: number;
  status: 'Ready' | 'Processing' | 'Uploading' | 'Failed';
  progress: number;
  uploadedBy: string;
  uploadedAt: string;
  summary: string;
  error?: string;
}

export interface Course {
  id: string;
  code: string;
  orgId: string;
  title: string;
  shortTitle: string;
  description: string;
  creator: string;
  instructor: string;
  icon: string;
  iconKey: 'code' | 'sparkles' | 'database';
  accent: 'primary' | 'secondary';
  status: 'Active' | 'Draft';
  enrolledCount: number;
  enrolledMemberIds: string[];
  pendingGrading: number;
  avgScore: number;
  progress: number;
  lastModuleLabel: string;
  lastLesson: string;
  modules: CourseModule[];
}

export type QuestionType = 'mcq' | 'fib';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  acceptedAnswers?: string[];
  explanation: string;
  sourceCitation: string;
  sourcePassage?: string;
}

export interface QuizAttemptAnswer {
  questionId: string;
  topic: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  courseId: string;
  courseTitle: string;
  userId: string;
  userName: string;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  incorrectCount: number;
  unansweredCount: number;
  duration: string;
  completedAt: string;
  status: 'Passed' | 'Needs Review';
  answers: QuizAttemptAnswer[];
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeLimitMin: number;
  dueDate: string;
  dueIso: string;
  status: 'Published' | 'Draft' | 'Closed';
  sourceDocs?: string[];
  questions: QuizQuestion[];
}

export interface RubricCriterion {
  criterion: string;
  points: number;
  score?: number;
}

export interface Submission {
  id: string;
  assignmentId: string;
  learnerId: string;
  learnerName: string;
  initials: string;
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
  code: string;
  courseId: string;
  courseTitle: string;
  topic: string;
  sourceDoc?: string;
  title: string;
  description: string;
  instructions: string;
  requirements: string;
  createdAt: string;
  dueDate: string;
  dueIso: string;
  daysLeftLabel: string;
  totalMarks: number;
  status: 'Open' | 'Published' | 'Draft' | 'Closed' | 'Completed';
  enrolled: number;
  resubmittable: boolean;
  rubric: RubricCriterion[];
}

export interface EvaluationRun {
  id: string;
  courseId: string;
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

export interface NotificationItem {
  id: string;
  role?: UserRole | 'all';
  kind:
    | 'enrollment'
    | 'ready'
    | 'error'
    | 'quiz_ai'
    | 'publish'
    | 'quiz_done'
    | 'submission'
    | 'pending'
    | 'deadline'
    | 'quality';
  tone: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  title: string;
  description: string;
  time: string;
  read: boolean;
  actionLabel: string;
  targetPath: string;
}

export interface ActivityItem {
  id: string;
  icon: string;
  tone: 'primary' | 'secondary' | 'success' | 'warning';
  text: string;
  timeAgo: string;
  role?: UserRole | 'all';
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[];
  feedback?: 'up' | 'down' | null;
  stopped?: boolean;
}

export interface TutorConversation {
  id: string;
  courseId: string;
  title: string;
  metaDate: string;
  citationCount: number;
  messages: TutorMessage[];
}

export interface SourceCitation {
  id: string;
  badge: string;
  title: string;
  meta: string;
  excerpt: string;
  courseId: string;
}

export interface WeakTopicItem {
  id: string;
  courseId: string;
  name: string;
  mastery: number;
  missedCount: number;
  severity: 'error' | 'warning';
  description: string;
  quizTopicFilter: string;
}

export interface StrongTopicItem {
  id: string;
  courseId: string;
  name: string;
  mastery: number;
  missedLabel: string;
}

export interface AppDataState {
  organisations: Organisation[];
  activeOrgId: string;
  members: UserProfile[];
  courses: Course[];
  topics: Topic[];
  materials: MaterialItem[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  assignments: Assignment[];
  submissions: Submission[];
  invitations: Invitation[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  tutorConversations: TutorConversation[];
  evaluationRuns: EvaluationRun[];
  weakTopics: WeakTopicItem[];
  strongTopics: StrongTopicItem[];
  aiRequestsCount: number;
  aiInputTokens: number;
  aiOutputTokens: number;
}

export interface ToastMessage {
  id: number;
  text: string;
  variant?: 'info' | 'warning' | 'error' | 'success';
}
