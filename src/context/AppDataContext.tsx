import React, { createContext, useCallback, useContext, useMemo } from 'react';
import type {
  AppDataState,
  Assignment,
  Course,
  EvaluationRun,
  MaterialItem,
  Organisation,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  Submission,
  Topic,
  TutorConversation,
  TutorMessage,
  UserProfile,
  UserRole,
} from '@/types';
import { createSeedAppData } from '@/data/mock';
import { computeInitials } from '@/services/authService';
import { AuthProvider, useInitialAppData } from './AuthContext';
import { useToast } from './ToastContext';

interface AppDataContextValue {
  data: AppDataState;
  activeOrg: Organisation;
  setActiveOrg: (orgId: string) => void;
  updateOrgName: (name: string) => void;
  // Courses & lessons
  addCourse: (course: Pick<Course, 'title' | 'description' | 'accent' | 'icon'> & { creator?: string }) => Course;
  updateCourse: (courseId: string, patch: Partial<Course>) => void;
  toggleLessonComplete: (courseId: string, moduleId: string, lessonId: string) => void;
  enrollLearnerInCourse: (courseId: string, memberId: string) => void;
  removeLearnerFromCourse: (courseId: string, memberId: string) => void;
  // Materials & topics
  addMaterial: (material: Omit<MaterialItem, 'id' | 'uploadedAt'>) => void;
  retryMaterial: (materialId: string) => void;
  deleteMaterial: (materialId: string) => void;
  addTopic: (topic: Omit<Topic, 'id' | 'order'>) => void;
  deleteTopic: (topicId: string) => void;
  // Quizzes & attempts
  createQuiz: (quiz: Omit<Quiz, 'id'>) => Quiz;
  updateQuiz: (quizId: string, patch: Partial<Quiz>) => void;
  updateQuizQuestions: (quizId: string, questions: QuizQuestion[]) => void;
  publishQuiz: (quizId: string) => void;
  deleteQuiz: (quizId: string) => void;
  submitQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => QuizAttempt;
  // Assignments & submissions
  createAssignment: (assignment: Omit<Assignment, 'id' | 'code' | 'createdAt'>) => Assignment;
  updateAssignment: (assignmentId: string, patch: Partial<Assignment>) => void;
  submitLearnerAssignment: (params: {
    assignmentId: string;
    learner: UserProfile;
    fileName: string;
    fileContent: string;
    summaryNotes: string;
  }) => Submission;
  saveSubmissionDraft: (submissionId: string, draftMarks: number, feedback: string) => void;
  publishSubmissionGrade: (submissionId: string, marks: number, feedback: string) => void;
  // Team & invitations
  createInvitation: (email: string, role: UserRole, invitedBy: string) => void;
  deleteInvitation: (inviteId: string) => void;
  updateMemberRole: (memberId: string, role: UserRole) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // AI Tutor
  createTutorConversation: (courseId: string, title?: string) => TutorConversation;
  appendTutorMessage: (conversationId: string, msg: TutorMessage) => void;
  updateTutorMessage: (conversationId: string, messageId: string, patch: Partial<TutorMessage>) => void;
  deleteTutorConversation: (conversationId: string) => void;
  // AI Evaluation
  addEvaluationRun: (courseId: string) => EvaluationRun;
  // Demo utility
  resetDemoData: () => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const { data, setData } = useInitialAppData();
  const { showToast } = useToast();

  const activeOrg = useMemo(
    () => data.organisations.find((o) => o.id === data.activeOrgId) ?? data.organisations[0],
    [data.activeOrgId, data.organisations]
  );

  const setActiveOrg = useCallback((orgId: string) => {
    setData((prev) => ({ ...prev, activeOrgId: orgId }));
  }, [setData]);

  const updateOrgName = useCallback(
    (name: string) => {
      setData((prev) => ({
        ...prev,
        organisations: prev.organisations.map((o) =>
          o.id === prev.activeOrgId ? { ...o, name: name.trim() || o.name, initials: computeInitials(name) } : o
        ),
      }));
      showToast('Organisation settings saved.', 'success');
    },
    [setData, showToast]
  );

  const addCourse: AppDataContextValue['addCourse'] = useCallback(
    (input) => {
      const nextNum = data.courses.length + 1;
      const newCourse: Course = {
        id: `c-${Date.now()}`,
        code: `CRS-${100 + nextNum}`,
        orgId: data.activeOrgId,
        title: input.title.trim(),
        shortTitle: input.title.trim().slice(0, 22),
        description: input.description.trim() || 'Structured AI-assisted training course.',
        creator: input.creator ?? 'Rohan Mehta',
        instructor: `${input.creator ?? 'Rohan Mehta'} · Trainer`,
        icon: input.icon || 'menu_book',
        iconKey: 'sparkles',
        accent: input.accent,
        status: 'Active',
        enrolledCount: 0,
        enrolledMemberIds: ['u-learner'],
        pendingGrading: 0,
        avgScore: 0,
        progress: 0,
        lastModuleLabel: 'Module 1 · Getting Started',
        lastLesson: 'Course orientation',
        modules: [
          {
            id: `m-${Date.now()}`,
            title: 'Module 1: Foundations',
            lessons: [{ id: `l-${Date.now()}`, title: 'Course orientation & goals', duration: '10 min', completed: false }],
          },
        ],
      };
      setData((prev) => ({
        ...prev,
        courses: [newCourse, ...prev.courses],
        activities: [
          {
            id: `act-${Date.now()}`,
            icon: 'add_circle',
            tone: 'success',
            text: `Created new course "${newCourse.title}".`,
            timeAgo: 'Just now',
            role: 'all',
          },
          ...prev.activities,
        ],
      }));
      showToast(`Course "${newCourse.title}" created.`, 'success');
      return newCourse;
    },
    [data.activeOrgId, data.courses.length, setData, showToast]
  );

  const updateCourse = useCallback(
    (courseId: string, patch: Partial<Course>) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === courseId ? { ...c, ...patch } : c)),
      }));
    },
    [setData]
  );

  const toggleLessonComplete = useCallback(
    (courseId: string, moduleId: string, lessonId: string) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const modules = c.modules.map((m) =>
            m.id !== moduleId
              ? m
              : {
                  ...m,
                  lessons: m.lessons.map((l) =>
                    l.id === lessonId ? { ...l, completed: !l.completed } : l
                  ),
                }
          );
          const total = modules.reduce((sum, m) => sum + m.lessons.length, 0);
          const done = modules.reduce((sum, m) => sum + m.lessons.filter((l) => l.completed).length, 0);
          const progress = total > 0 ? Math.round((done / total) * 100) : 0;
          return { ...c, modules, progress };
        }),
      }));
    },
    [setData]
  );

  const enrollLearnerInCourse = useCallback(
    (courseId: string, memberId: string) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId || c.enrolledMemberIds.includes(memberId)) return c;
          return {
            ...c,
            enrolledMemberIds: [...c.enrolledMemberIds, memberId],
            enrolledCount: c.enrolledCount + 1,
          };
        }),
        members: prev.members.map((m) =>
          m.id === memberId && !m.enrolledCourseIds.includes(courseId)
            ? { ...m, enrolledCourseIds: [...m.enrolledCourseIds, courseId] }
            : m
        ),
      }));
      showToast('Learner enrolled in course.', 'success');
    },
    [setData, showToast]
  );

  const removeLearnerFromCourse = useCallback(
    (courseId: string, memberId: string) => {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          return {
            ...c,
            enrolledMemberIds: c.enrolledMemberIds.filter((id) => id !== memberId),
            enrolledCount: Math.max(0, c.enrolledCount - 1),
          };
        }),
      }));
      showToast('Learner removed from course.', 'info');
    },
    [setData, showToast]
  );

  const addMaterial: AppDataContextValue['addMaterial'] = useCallback(
    (mat) => {
      const created: MaterialItem = {
        ...mat,
        id: `doc-${Date.now()}`,
        uploadedAt: 'Just now',
      };
      setData((prev) => ({
        ...prev,
        materials: [created, ...prev.materials],
        activities: [
          {
            id: `act-${Date.now()}`,
            icon: 'upload_file',
            tone: 'primary',
            text: `Uploaded ${created.title}.`,
            timeAgo: 'Just now',
            role: 'all',
          },
          ...prev.activities,
        ],
      }));
      showToast(`${created.title} uploaded and indexed.`, 'success');
    },
    [setData, showToast]
  );

  const retryMaterial = useCallback(
    (materialId: string) => {
      setData((prev) => ({
        ...prev,
        materials: prev.materials.map((m) =>
          m.id === materialId ? { ...m, status: 'Ready', progress: 100, chunks: m.chunks || 24, error: undefined } : m
        ),
      }));
      showToast('Material re-indexed and marked Ready.', 'success');
    },
    [setData, showToast]
  );

  const deleteMaterial = useCallback(
    (materialId: string) => {
      setData((prev) => ({
        ...prev,
        materials: prev.materials.filter((m) => m.id !== materialId),
      }));
      showToast('Material removed.', 'info');
    },
    [setData, showToast]
  );

  const addTopic: AppDataContextValue['addTopic'] = useCallback(
    (topic) => {
      setData((prev) => ({
        ...prev,
        topics: [
          ...prev.topics,
          {
            ...topic,
            id: `top-${Date.now()}`,
            order: prev.topics.filter((t) => t.courseId === topic.courseId).length + 1,
          },
        ],
      }));
      showToast(`Topic "${topic.title}" added.`, 'success');
    },
    [setData, showToast]
  );

  const deleteTopic = useCallback(
    (topicId: string) => {
      setData((prev) => ({
        ...prev,
        topics: prev.topics.filter((t) => t.id !== topicId),
      }));
      showToast('Topic deleted.', 'info');
    },
    [setData, showToast]
  );

  const createQuiz: AppDataContextValue['createQuiz'] = useCallback(
    (quiz) => {
      const created: Quiz = { ...quiz, id: `q-${Date.now()}` };
      setData((prev) => ({
        ...prev,
        quizzes: [created, ...prev.quizzes],
        aiRequestsCount: prev.aiRequestsCount + 1,
        aiInputTokens: prev.aiInputTokens + 1800,
        aiOutputTokens: prev.aiOutputTokens + 1200,
        activities: [
          {
            id: `act-${Date.now()}`,
            icon: 'quiz',
            tone: 'secondary',
            text: `Generated quiz "${created.title}" (${created.status}).`,
            timeAgo: 'Just now',
            role: 'all',
          },
          ...prev.activities,
        ],
      }));
      return created;
    },
    [setData]
  );

  const updateQuiz = useCallback(
    (quizId: string, patch: Partial<Quiz>) => {
      setData((prev) => ({
        ...prev,
        quizzes: prev.quizzes.map((q) => (q.id === quizId ? { ...q, ...patch } : q)),
      }));
    },
    [setData]
  );

  const updateQuizQuestions = useCallback(
    (quizId: string, questions: QuizQuestion[]) => {
      setData((prev) => ({
        ...prev,
        quizzes: prev.quizzes.map((q) => (q.id === quizId ? { ...q, questions } : q)),
      }));
    },
    [setData]
  );

  const publishQuiz = useCallback(
    (quizId: string) => {
      setData((prev) => {
        const quiz = prev.quizzes.find((q) => q.id === quizId);
        return {
          ...prev,
          quizzes: prev.quizzes.map((q) => (q.id === quizId ? { ...q, status: 'Published' } : q)),
          notifications: quiz
            ? [
                {
                  id: `n-${Date.now()}`,
                  role: 'learner',
                  kind: 'publish',
                  tone: 'primary',
                  title: `New quiz published: ${quiz.title}`,
                  description: `${quiz.questions.length} questions · ${quiz.timeLimitMin} min · Ready to attempt.`,
                  time: 'Just now',
                  read: false,
                  actionLabel: 'Take Quiz',
                  targetPath: `/quizzes/${quiz.id}/take`,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
      showToast('Quiz published and now visible to learners.', 'success');
    },
    [setData, showToast]
  );

  const deleteQuiz = useCallback(
    (quizId: string) => {
      setData((prev) => ({
        ...prev,
        quizzes: prev.quizzes.filter((q) => q.id !== quizId),
      }));
      showToast('Quiz deleted.', 'info');
    },
    [setData, showToast]
  );

  const submitQuizAttempt: AppDataContextValue['submitQuizAttempt'] = useCallback(
    (attempt) => {
      const created: QuizAttempt = { ...attempt, id: `attempt-${Date.now()}` };
      setData((prev) => {
        const missedTopics = created.answers.filter((a) => !a.isCorrect).map((a) => a.topic);
        const updatedWeak = [...prev.weakTopics];
        missedTopics.forEach((topicName) => {
          const existing = updatedWeak.find((w) => w.name === topicName);
          if (existing) {
            existing.missedCount += 1;
            existing.mastery = Math.max(35, existing.mastery - 4);
          } else {
            updatedWeak.push({
              id: `wt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              courseId: created.courseId,
              name: topicName,
              mastery: created.scorePercent,
              missedCount: 1,
              severity: created.scorePercent < 60 ? 'error' : 'warning',
              description: `Review missed concepts from "${created.quizTitle}".`,
              quizTopicFilter: topicName,
            });
          }
        });

        return {
          ...prev,
          attempts: [created, ...prev.attempts],
          weakTopics: updatedWeak,
          notifications: [
            {
              id: `n-${Date.now()}`,
              role: 'trainer',
              kind: 'quiz_done',
              tone: 'success',
              title: `${created.userName} completed ${created.quizTitle}`,
              description: `Scored ${created.scorePercent}% (${created.correctCount}/${created.totalCount}).`,
              time: 'Just now',
              read: false,
              actionLabel: 'View Results',
              targetPath: `/quizzes/${created.quizId}/results`,
            },
            ...prev.notifications,
          ],
          activities: [
            {
              id: `act-${Date.now()}`,
              icon: 'quiz',
              tone: created.scorePercent >= 70 ? 'success' : 'warning',
              text: `${created.userName} scored ${created.scorePercent}% on ${created.quizTitle}.`,
              timeAgo: 'Just now',
              role: 'all',
            },
            ...prev.activities,
          ],
        };
      });
      return created;
    },
    [setData]
  );

  const createAssignment: AppDataContextValue['createAssignment'] = useCallback(
    (input) => {
      const nextCode = `Assignment ${String(data.assignments.length + 1).padStart(2, '0')}`;
      const created: Assignment = {
        ...input,
        id: `a-${Date.now()}`,
        code: nextCode,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      };
      setData((prev) => ({
        ...prev,
        assignments: [created, ...prev.assignments],
        notifications: [
          {
            id: `n-${Date.now()}`,
            role: 'learner',
            kind: 'deadline',
            tone: 'primary',
            title: `New assignment: ${created.title}`,
            description: `${created.courseTitle} · Due ${created.dueDate}.`,
            time: 'Just now',
            read: false,
            actionLabel: 'Open Assignment',
            targetPath: `/courses/${created.courseId}/assignments`,
          },
          ...prev.notifications,
        ],
      }));
      showToast(`Assignment "${created.title}" created.`, 'success');
      return created;
    },
    [data.assignments.length, setData, showToast]
  );

  const updateAssignment = useCallback(
    (assignmentId: string, patch: Partial<Assignment>) => {
      setData((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) => (a.id === assignmentId ? { ...a, ...patch } : a)),
      }));
    },
    [setData]
  );

  const submitLearnerAssignment: AppDataContextValue['submitLearnerAssignment'] = useCallback(
    ({ assignmentId, learner, fileName, fileContent, summaryNotes }) => {
      const assignment = data.assignments.find((a) => a.id === assignmentId);
      const existing = data.submissions.find(
        (s) => s.assignmentId === assignmentId && s.learnerId === learner.id
      );

      const newSub: Submission = existing
        ? {
            ...existing,
            status: 'Submitted',
            submittedAt: 'Just now',
            fileName: fileName || existing.fileName,
            fileContent: fileContent || existing.fileContent,
            summaryNotes: summaryNotes || existing.summaryNotes,
          }
        : {
            id: `sub-${Date.now()}`,
            assignmentId,
            learnerId: learner.id,
            learnerName: learner.name,
            initials: learner.initials,
            status: 'Submitted',
            submittedAt: 'Just now',
            marks: null,
            draftMarks: null,
            aiMarks: 86,
            aiFeedback: 'Automated pre-check complete: structure looks solid and matches rubric requirements.',
            trainerFeedback: '',
            summaryNotes: summaryNotes || 'Submitted via Learner Portal.',
            fileName: fileName || 'submission_artifact.zip',
            fileMeta: 'Uploaded just now',
            fileContent: fileContent || '// Learner submission artifact',
            benchmarkOutput: 'Pre-check passed: all required sections detected.',
            rubric: (assignment?.rubric ?? []).map((r) => ({
              criterion: r.criterion,
              points: r.points,
              score: Math.round(r.points * 0.85),
            })),
          };

      setData((prev) => ({
        ...prev,
        submissions: existing
          ? prev.submissions.map((s) => (s.id === existing.id ? newSub : s))
          : [newSub, ...prev.submissions],
        notifications: [
          {
            id: `n-${Date.now()}`,
            role: 'trainer',
            kind: 'submission',
            tone: 'warning',
            title: `${learner.name} submitted ${assignment?.title ?? 'an assignment'}`,
            description: 'Ready for trainer grading and feedback.',
            time: 'Just now',
            read: false,
            actionLabel: 'Grade Now',
            targetPath: `/assignments/${assignmentId}/submissions`,
          },
          ...prev.notifications,
        ],
      }));
      showToast('Assignment submitted! Your trainer can now grade it.', 'success');
      return newSub;
    },
    [data.assignments, data.submissions, setData, showToast]
  );

  const saveSubmissionDraft = useCallback(
    (submissionId: string, draftMarks: number, feedback: string) => {
      setData((prev) => ({
        ...prev,
        submissions: prev.submissions.map((s) =>
          s.id === submissionId ? { ...s, draftMarks, trainerFeedback: feedback } : s
        ),
      }));
      showToast('Grading draft saved.', 'info');
    },
    [setData, showToast]
  );

  const publishSubmissionGrade = useCallback(
    (submissionId: string, marks: number, feedback: string) => {
      setData((prev) => {
        const sub = prev.submissions.find((s) => s.id === submissionId);
        const assignment = prev.assignments.find((a) => a.id === sub?.assignmentId);
        return {
          ...prev,
          submissions: prev.submissions.map((s) =>
            s.id === submissionId
              ? { ...s, status: 'Graded', marks, draftMarks: marks, trainerFeedback: feedback }
              : s
          ),
          notifications: sub
            ? [
                {
                  id: `n-${Date.now()}`,
                  role: 'learner',
                  kind: 'quiz_done',
                  tone: 'success',
                  title: `Grade published: ${marks}/${assignment?.totalMarks ?? 100}`,
                  description: `${assignment?.title ?? 'Assignment'} feedback is now available.`,
                  time: 'Just now',
                  read: false,
                  actionLabel: 'View Feedback',
                  targetPath: `/courses/${assignment?.courseId ?? 'c1'}/assignments`,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
      showToast('Grade published! Learner can now view marks and feedback.', 'success');
    },
    [setData, showToast]
  );

  const createInvitation = useCallback(
    (email: string, role: UserRole, invitedBy: string) => {
      const token = `inv-${Date.now().toString(36)}`;
      setData((prev) => ({
        ...prev,
        invitations: [
          {
            id: `inv-${Date.now()}`,
            orgId: prev.activeOrgId,
            orgName: activeOrg.name,
            orgInitials: activeOrg.initials,
            email: email.trim().toLowerCase(),
            role,
            status: 'Pending',
            invitedBy,
            createdAt: 'Just now',
            token,
          },
          ...prev.invitations,
        ],
      }));
      showToast(`Invitation sent to ${email}. Token: ${token}`, 'success');
    },
    [activeOrg.initials, activeOrg.name, setData, showToast]
  );

  const deleteInvitation = useCallback(
    (inviteId: string) => {
      setData((prev) => ({
        ...prev,
        invitations: prev.invitations.filter((i) => i.id !== inviteId),
      }));
      showToast('Invitation revoked.', 'info');
    },
    [setData, showToast]
  );

  const updateMemberRole = useCallback(
    (memberId: string, role: UserRole) => {
      setData((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
      }));
      showToast(`Member role updated to ${role}.`, 'success');
    },
    [setData, showToast]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [setData]
  );

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'success');
  }, [setData, showToast]);

  const createTutorConversation = useCallback(
    (courseId: string, title = 'New study session'): TutorConversation => {
      const conv: TutorConversation = {
        id: `conv-${Date.now()}`,
        courseId,
        title,
        metaDate: 'Just now',
        citationCount: 0,
        messages: [],
      };
      setData((prev) => ({
        ...prev,
        tutorConversations: [conv, ...prev.tutorConversations],
      }));
      return conv;
    },
    [setData]
  );

  const appendTutorMessage = useCallback(
    (conversationId: string, msg: TutorMessage) => {
      setData((prev) => ({
        ...prev,
        tutorConversations: prev.tutorConversations.map((c) => {
          if (c.id !== conversationId) return c;
          const nextTitle =
            c.messages.length === 0 && msg.role === 'user'
              ? msg.content.slice(0, 36) + (msg.content.length > 36 ? '…' : '')
              : c.title;
          return {
            ...c,
            title: nextTitle,
            metaDate: 'Just now',
            citationCount: c.citationCount + (msg.citations?.length ?? 0),
            messages: [...c.messages, msg],
          };
        }),
        aiRequestsCount: msg.role === 'assistant' ? prev.aiRequestsCount + 1 : prev.aiRequestsCount,
      }));
    },
    [setData]
  );

  const updateTutorMessage = useCallback(
    (conversationId: string, messageId: string, patch: Partial<TutorMessage>) => {
      setData((prev) => ({
        ...prev,
        tutorConversations: prev.tutorConversations.map((c) =>
          c.id !== conversationId
            ? c
            : {
                ...c,
                messages: c.messages.map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
              }
        ),
      }));
    },
    [setData]
  );

  const deleteTutorConversation = useCallback(
    (conversationId: string) => {
      setData((prev) => ({
        ...prev,
        tutorConversations: prev.tutorConversations.filter((c) => c.id !== conversationId),
      }));
    },
    [setData]
  );

  const addEvaluationRun = useCallback(
    (courseId: string): EvaluationRun => {
      const nextNum = data.evaluationRuns.length + 1;
      const run: EvaluationRun = {
        id: `ev-${Date.now()}`,
        courseId,
        runNumber: nextNum,
        timestamp: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        promptsCount: 50,
        faithfulness: Math.min(98.5, Number((94.2 + Math.random() * 2.2).toFixed(1))),
        distractorQuality: Math.min(95.0, Number((88.5 + Math.random() * 3.0).toFixed(1))),
        hallucinationRate: Math.max(0.8, Number((1.9 - Math.random() * 0.6).toFixed(1))),
        meanLatency: Number((1.25 + Math.random() * 0.25).toFixed(2)),
        p95Latency: Number((1.95 + Math.random() * 0.35).toFixed(2)),
        compositeScore: Math.min(96.5, Number((91.8 + Math.random() * 2.0).toFixed(1))),
      };
      setData((prev) => ({
        ...prev,
        evaluationRuns: [...prev.evaluationRuns, run],
        aiRequestsCount: prev.aiRequestsCount + 50,
      }));
      showToast(`Evaluation Run #${run.runNumber} completed (${run.compositeScore}% composite).`, 'success');
      return run;
    },
    [data.evaluationRuns.length, setData, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedAppData();
    setData(fresh);
    showToast('Demo data reset to defaults.', 'info');
  }, [setData, showToast]);

  return (
    <AppDataContext.Provider
      value={{
        data,
        activeOrg,
        setActiveOrg,
        updateOrgName,
        addCourse,
        updateCourse,
        toggleLessonComplete,
        enrollLearnerInCourse,
        removeLearnerFromCourse,
        addMaterial,
        retryMaterial,
        deleteMaterial,
        addTopic,
        deleteTopic,
        createQuiz,
        updateQuiz,
        updateQuizQuestions,
        publishQuiz,
        deleteQuiz,
        submitQuizAttempt,
        createAssignment,
        updateAssignment,
        submitLearnerAssignment,
        saveSubmissionDraft,
        publishSubmissionGrade,
        createInvitation,
        deleteInvitation,
        updateMemberRole,
        markNotificationRead,
        markAllNotificationsRead,
        createTutorConversation,
        appendTutorMessage,
        updateTutorMessage,
        deleteTutorConversation,
        addEvaluationRun,
        resetDemoData,
      }}
    >
      <AuthProvider data={data} setData={setData}>
        {children}
      </AuthProvider>
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppProviders');
  return ctx;
}
