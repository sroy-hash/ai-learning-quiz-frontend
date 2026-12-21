import { useEffect, useState } from 'react';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_COURSES,
  INITIAL_EVAL_RUNS,
  INITIAL_MATERIALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_QUIZZES,
  INITIAL_TUTOR_MESSAGES,
} from '../data/seed';
import type {
  Assignment,
  Course,
  EvaluationRun,
  MaterialItem,
  NotificationItem,
  ProfileData,
  QuizItem,
  TutorMessage,
} from '../types';

const STORAGE_KEY = 'meridian_learn_state_v1';

export interface MeridianState {
  profile: ProfileData;
  courses: Course[];
  assignments: Assignment[];
  evalRuns: EvaluationRun[];
  notifications: NotificationItem[];
  materials: MaterialItem[];
  quizzes: QuizItem[];
  tutorMessages: TutorMessage[];
  sidebarCollapsed: boolean;
}

function getInitialState(): MeridianState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MeridianState>;
      return {
        profile: parsed.profile ?? INITIAL_PROFILE,
        courses: parsed.courses ?? INITIAL_COURSES,
        assignments: parsed.assignments ?? INITIAL_ASSIGNMENTS,
        evalRuns: parsed.evalRuns ?? INITIAL_EVAL_RUNS,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        materials: parsed.materials ?? INITIAL_MATERIALS,
        quizzes: parsed.quizzes ?? INITIAL_QUIZZES,
        tutorMessages: parsed.tutorMessages ?? INITIAL_TUTOR_MESSAGES,
        sidebarCollapsed: parsed.sidebarCollapsed ?? false,
      };
    }
  } catch {
    // Fallback to initial seed
  }
  return {
    profile: INITIAL_PROFILE,
    courses: INITIAL_COURSES,
    assignments: INITIAL_ASSIGNMENTS,
    evalRuns: INITIAL_EVAL_RUNS,
    notifications: INITIAL_NOTIFICATIONS,
    materials: INITIAL_MATERIALS,
    quizzes: INITIAL_QUIZZES,
    tutorMessages: INITIAL_TUTOR_MESSAGES,
    sidebarCollapsed: false,
  };
}

export function useMeridianStore() {
  const [state, setState] = useState<MeridianState>(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const setSidebarCollapsed = (collapsed: boolean) => {
    setState((prev) => ({ ...prev, sidebarCollapsed: collapsed }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateProfile = (patch: Partial<Pick<ProfileData, 'name' | 'email' | 'phone' | 'timezone'>>) => {
    setState((prev) => {
      const nextName = patch.name?.trim() || prev.profile.name;
      const parts = nextName.split(/\s+/).filter(Boolean);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : nextName.slice(0, 2).toUpperCase();
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
          name: nextName,
          initials,
        },
      };
    });
  };

  const updatePreferences = (preferences: ProfileData['preferences']) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        preferences,
      },
    }));
  };

  const saveSubmissionDraft = (assignmentId: string, submissionId: string, marks: number | null, feedback: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id !== assignmentId
          ? a
          : {
              ...a,
              submissions: a.submissions.map((s) =>
                s.id !== submissionId ? s : { ...s, draftMarks: marks, trainerFeedback: feedback }
              ),
            }
      ),
    }));
  };

  const publishSubmissionGrade = (assignmentId: string, submissionId: string, marks: number, feedback: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id !== assignmentId
          ? a
          : {
              ...a,
              submissions: a.submissions.map((s) =>
                s.id !== submissionId
                  ? s
                  : {
                      ...s,
                      marks,
                      draftMarks: null,
                      trainerFeedback: feedback,
                      status: 'Graded',
                    }
              ),
            }
      ),
    }));
  };

  const addEvaluationRun = () => {
    setState((prev) => {
      const latest = prev.evalRuns[0];
      const nextNumber = latest.runNumber + 1;
      const faithfulness = Math.min(99.2, Number((latest.faithfulness + 0.7).toFixed(1)));
      const distractorQuality = Math.min(98.5, Number((latest.distractorQuality + 0.8).toFixed(1)));
      const hallucinationRate = Math.max(0.6, Number((latest.hallucinationRate - 0.2).toFixed(1)));
      const meanLatency = Math.max(0.82, Number((latest.meanLatency - 0.06).toFixed(2)));
      const p95Latency = Math.max(1.45, Number((latest.p95Latency - 0.09).toFixed(2)));
      const compositeScore = Math.min(99, Math.round((faithfulness + distractorQuality) / 2 + 2));

      const nextRun: EvaluationRun = {
        runNumber: nextNumber,
        timestamp: 'Just now',
        promptsCount: latest.promptsCount,
        faithfulness,
        distractorQuality,
        hallucinationRate,
        meanLatency,
        p95Latency,
        compositeScore,
      };

      const nextNotification: NotificationItem = {
        id: `n-eval-${nextNumber}`,
        kind: 'quality',
        tone: 'secondary',
        title: 'AI quality evaluation completed',
        desc: `Run #${nextNumber} finished with ${faithfulness.toFixed(1)}% citation faithfulness.`,
        time: 'Just now',
        read: false,
        actionLabel: 'View AI Quality',
        targetRoute: 'quality',
      };

      return {
        ...prev,
        evalRuns: [nextRun, ...prev.evalRuns],
        notifications: [nextNotification, ...prev.notifications],
      };
    });
  };

  const retryMaterial = (materialId: string) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) => (m.id === materialId ? { ...m, status: 'Processing' } : m)),
    }));
    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        materials: prev.materials.map((m) =>
          m.id === materialId ? { ...m, status: 'Ready', topics: 4, uploadedAt: 'Just now' } : m
        ),
      }));
    }, 900);
  };

  const publishQuiz = (quizId: string) => {
    setState((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) =>
        q.id === quizId ? { ...q, status: 'Published', dueLabel: 'Due Dec 29' } : q
      ),
    }));
  };

  const addTutorMessage = (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const userMsg: TutorMessage = {
      id: `tm-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      time: now,
    };

    const lower = trimmed.toLowerCase();
    let replyText =
      'Based on your indexed course materials across CRS-101, CRS-102, and CRS-103, learners perform best on structured outputs (88% avg) and show the highest friction in TaskGroup cancellation (61%) and hybrid BM25 reranking (64%). I recommend adding one short guided lab covering exception propagation before Week 4.';
    let citations = ['CRS-101 Analytics Summary', 'rag_architecture_slides.pdf §3.1'];

    if (lower.includes('rag') || lower.includes('chunk') || lower.includes('bm25')) {
      replyText =
        'For RAG chunking benchmarks, 512-token chunks with 64-token overlap yielded 0.84 Recall@5 versus 0.76 for 1024-token chunks. Pairing dense retrieval with BM25 via Reciprocal Rank Fusion (k=60) improved Recall@5 to 0.89 on multi-step procedural queries.';
      citations = ['rag_architecture_slides.pdf §2.4', 'hybrid_bm25_eval_notes.md'];
    } else if (lower.includes('quiz') || lower.includes('grade') || lower.includes('submission')) {
      replyText =
        'You currently have one unpublished quiz draft (Week 4 Tool Calling Check, 25 questions) and pending assignment submissions in RAG Chunking Benchmark and Async HTTP Rate-Limited Fetcher. Reviewing the AI rubric breakdown can cut grading time per learner.';
      citations = ['Week 4 Tool Calling Check', 'Assignments Queue'];
    }

    const aiMsg: TutorMessage = {
      id: `tm-a-${Date.now() + 1}`,
      role: 'assistant',
      content: replyText,
      citations,
      time: now,
    };

    setState((prev) => ({
      ...prev,
      tutorMessages: [...prev.tutorMessages, userMsg, aiMsg],
    }));
  };

  return {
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
  };
}
