import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ASSIGNMENTS,
  DEFAULT_DOCS,
  DEFAULT_LEARNERS,
  DEFAULT_LEARNER_RESULT,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_QUIZZES,
  DEFAULT_TOPICS,
  DEFAULT_TRAINER_RESULT_ROWS,
} from '../data/seedData';
import type {
  AssignmentItem,
  ChatMessage,
  CourseDocument,
  CourseTopic,
  LearnerAttemptResult,
  LearnerProfile,
  NotificationItem,
  QuizItem,
  QuizLearnerRow,
  RouteId,
  UserRole,
} from '../types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

interface ToastState {
  message: string;
  tone?: 'info' | 'success' | 'error';
}

interface AppContextValue {
  route: RouteId;
  navigate: (next: RouteId) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;

  docs: CourseDocument[];
  setDocs: React.Dispatch<React.SetStateAction<CourseDocument[]>>;

  topics: CourseTopic[];
  setTopics: React.Dispatch<React.SetStateAction<CourseTopic[]>>;

  quizzes: QuizItem[];
  setQuizzes: React.Dispatch<React.SetStateAction<QuizItem[]>>;
  selectedQuizId: string;
  setSelectedQuizId: (id: string) => void;
  selectedQuiz: QuizItem;

  trainerResultRows: QuizLearnerRow[];
  setTrainerResultRows: React.Dispatch<React.SetStateAction<QuizLearnerRow[]>>;

  learnerResult: LearnerAttemptResult;
  setLearnerResult: React.Dispatch<React.SetStateAction<LearnerAttemptResult>>;

  assignments: AssignmentItem[];
  setAssignments: React.Dispatch<React.SetStateAction<AssignmentItem[]>>;

  learners: LearnerProfile[];
  setLearners: React.Dispatch<React.SetStateAction<LearnerProfile[]>>;

  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;

  tutorContext: string;
  openTutorWithContext: (contextPrompt: string) => void;
  tutorMessages: ChatMessage[];
  setTutorMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;

  toast: ToastState | null;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  clearToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteId>('quizzes');
  const [role, setRole] = useState<UserRole>('trainer');

  const [docs, setDocs] = useState<CourseDocument[]>(() =>
    readStorage<CourseDocument[]>('meridian_s07_docs', DEFAULT_DOCS)
  );
  const [topics, setTopics] = useState<CourseTopic[]>(() =>
    readStorage<CourseTopic[]>('meridian_s08_topics', DEFAULT_TOPICS)
  );
  const [quizzes, setQuizzes] = useState<QuizItem[]>(() =>
    readStorage<QuizItem[]>('meridian_quizzes_v2', DEFAULT_QUIZZES)
  );
  const [selectedQuizId, setSelectedQuizId] = useState<string>('q-week3');
  const [trainerResultRows, setTrainerResultRows] = useState<QuizLearnerRow[]>(() =>
    readStorage<QuizLearnerRow[]>('meridian_result_rows', DEFAULT_TRAINER_RESULT_ROWS)
  );
  const [learnerResult, setLearnerResult] = useState<LearnerAttemptResult>(() =>
    readStorage<LearnerAttemptResult>('meridian_learner_result', DEFAULT_LEARNER_RESULT)
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() =>
    readStorage<AssignmentItem[]>('meridian_assignments', DEFAULT_ASSIGNMENTS)
  );
  const [learners, setLearners] = useState<LearnerProfile[]>(() =>
    readStorage<LearnerProfile[]>('meridian_learners', DEFAULT_LEARNERS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>('meridian_notifications', DEFAULT_NOTIFICATIONS)
  );
  const [tutorContext, setTutorContext] = useState<string>('');
  const [tutorMessages, setTutorMessages] = useState<ChatMessage[]>(() =>
    readStorage<ChatMessage[]>('meridian_tutor_messages', [
      {
        id: 'tm-welcome',
        role: 'assistant',
        text: 'Hi! I am your Meridian Learn AI Tutor for GenAI Engineering Foundations. Ask me about asyncio event loops, gather() vs TaskGroup, Pydantic v2 schemas, or any question from your quiz results.',
        timestamp: 'Ready',
      },
    ])
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_s07_docs', JSON.stringify(docs));
    } catch {}
  }, [docs]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_s08_topics', JSON.stringify(topics));
    } catch {}
  }, [topics]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_quizzes_v2', JSON.stringify(quizzes));
    } catch {}
  }, [quizzes]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_result_rows', JSON.stringify(trainerResultRows));
    } catch {}
  }, [trainerResultRows]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_learner_result', JSON.stringify(learnerResult));
    } catch {}
  }, [learnerResult]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_assignments', JSON.stringify(assignments));
    } catch {}
  }, [assignments]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_learners', JSON.stringify(learners));
    } catch {}
  }, [learners]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_notifications', JSON.stringify(notifications));
    } catch {}
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_tutor_messages', JSON.stringify(tutorMessages));
    } catch {}
  }, [tutorMessages]);

  const navigate = useCallback((next: RouteId) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, tone });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const openTutorWithContext = useCallback(
    (contextPrompt: string) => {
      setTutorContext(contextPrompt);
      setRoute('ai-tutor');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const selectedQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        role,
        setRole,
        docs,
        setDocs,
        topics,
        setTopics,
        quizzes,
        setQuizzes,
        selectedQuizId,
        setSelectedQuizId,
        selectedQuiz,
        trainerResultRows,
        setTrainerResultRows,
        learnerResult,
        setLearnerResult,
        assignments,
        setAssignments,
        learners,
        setLearners,
        notifications,
        setNotifications,
        tutorContext,
        openTutorWithContext,
        tutorMessages,
        setTutorMessages,
        toast,
        showToast,
        clearToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
