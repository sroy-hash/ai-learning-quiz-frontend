export type RouteId =
  | 'dashboard'
  | 'courses'
  | 'material'
  | 'topics'
  | 'learners'
  | 'quizzes'
  | 'generate-quiz'
  | 'quiz-review-edit'
  | 'quiz-results-trainer'
  | 'quiz-result'
  | 'take-quiz'
  | 'assignments'
  | 'grade'
  | 'analytics'
  | 'profile'
  | 'ai-tutor'
  | 'ai-quality';

export type UserRole = 'trainer' | 'learner';

export type DocStatus = 'Ready' | 'Processing' | 'Uploading' | 'Failed';

export interface CourseDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  chunks: number;
  status: DocStatus;
  progress: number;
  uploaded: string;
  error?: string;
  contentPreview?: string;
}

export interface CourseTopic {
  id: string;
  name: string;
  desc: string;
  docs: number;
  questions: number;
}

export type QuestionType = 'mcq' | 'fib';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  topic: string;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  acceptedAnswers?: string[];
  explanation: string;
  sourceCitation: string;
  sourcePassage: string;
}

export type QuizStatus = 'Draft' | 'Published' | 'Closed';
export type LearnerQuizStatus = 'Due soon' | 'Completed' | 'Not started';

export interface QuizItem {
  id: string;
  title: string;
  description?: string;
  topic: string;
  questionsCount: number;
  timeLimit: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: QuizStatus;
  learnerStatus: LearnerQuizStatus;
  dueIso: string;
  dueLabel: string;
  cohortAvg: string;
  learnerScore: string;
  sourceDocs?: string[];
  questions?: QuizQuestion[];
}

export interface LearnerAttemptAnswer {
  questionId: string;
  topic: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface LearnerAttemptResult {
  quizId: string;
  quizTitle: string;
  learnerName: string;
  completedDate: string;
  duration: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  answers: LearnerAttemptAnswer[];
}

export interface QuizLearnerRow {
  id: string;
  initials: string;
  avatarTone: 'primary' | 'secondary' | 'warning' | 'neutral';
  name: string;
  status: 'submitted' | 'pending';
  statusLabel: string;
  scorePct: number | null;
  scoreText: string;
  duration: string;
  submittedLabel: string;
  reminded?: boolean;
}

export interface AssignmentItem {
  id: string;
  title: string;
  course: string;
  topic: string;
  sourceDoc?: string;
  created: string;
  dueIso: string;
  dueLabel: string;
  marks: number;
  status: 'Draft' | 'Published' | 'Closed' | 'Completed';
  enrolled: number;
  submitted: number;
  graded: number;
  pending: number;
  desc: string;
  rubric?: string;
  instructions?: string;
}

export interface LearnerEnrolment {
  courseId: string;
  courseName: string;
  date: string;
  progress: number;
  status: 'Active' | 'Completed' | 'Pending';
  completedTopics: string;
}

export interface LearnerQuizRecord {
  name: string;
  courseId: string;
  topic: string;
  score: string;
  pct: number | null;
  status: 'Passed' | 'Failed' | 'Pending';
  date: string;
  attempts: number;
}

export interface LearnerAssignmentRecord {
  title: string;
  courseId: string;
  due: string;
  submitted: string;
  marks: number | null;
  total: number;
  grading: 'Graded' | 'Awaiting Grading' | 'Not Submitted';
  feedback: string;
}

export interface LearnerActivity {
  icon: string;
  text: string;
  time: string;
}

export interface LearnerProfile {
  id: string;
  initials: string;
  name: string;
  email: string;
  phone: string;
  accountStatus: string;
  joined: string;
  activityStatus: 'On track' | 'Needs attention' | 'Completed';
  overallProgress: number;
  enrolments: LearnerEnrolment[];
  quizzes: LearnerQuizRecord[];
  assignments: LearnerAssignmentRecord[];
  weakTopics: string[];
  activity: LearnerActivity[];
}

export interface EligibleLearner {
  id: string;
  initials: string;
  name: string;
  email: string;
}

export interface NotificationItem {
  id: string;
  icon: string;
  tone: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  actionLabel: string;
  targetRoute: RouteId;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  contextLabel?: string;
}
