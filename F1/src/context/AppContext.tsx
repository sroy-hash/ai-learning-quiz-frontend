import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppDataState,
  Course,
  CourseTab,
  Invitation,
  MaterialItem,
  Quiz,
  QuizAttempt,
  ScreenId,
  Topic,
  TutorMessage,
  UserProfile,
  UserRole,
} from '../types';
import { SEED_STATE } from '../data/seed';

const STORAGE_KEY = 'meridian_learn_state_v1';
const SESSION_KEY = 'meridian_learn_session_v1';

interface SessionState {
  isAuthenticated: boolean;
  userId: string;
  role: UserRole;
}

interface ToastState {
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  data: AppDataState;
  session: SessionState | null;
  currentUser: UserProfile | null;
  activeOrg: AppDataState['organisations'][number];
  screen: ScreenId;
  selectedCourseId: string;
  selectedCourseTab: CourseTab;
  selectedInviteToken: string;
  tutorPrefill: string;
  toast: ToastState | null;
  navigate: (screen: ScreenId, options?: { courseId?: string; tab?: CourseTab; inviteToken?: string; tutorPrompt?: string }) => void;
  setSelectedCourseTab: (tab: CourseTab) => void;
  clearTutorPrefill: () => void;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;
  login: (email: string, password: string, preferredRole?: UserRole) => { ok: boolean; error?: string };
  signup: (fullName: string, email: string, password: string) => { ok: boolean; error?: string };
  acceptInvite: (token: string, fullName: string, password: string) => { ok: boolean; error?: string };
  switchRole: (role: UserRole) => void;
  switchOrg: (orgId: string) => void;
  logout: () => void;
  createCourse: (title: string, description: string) => Course;
  updateCourse: (courseId: string, title: string, description: string) => void;
  deleteCourse: (courseId: string) => void;
  addTopic: (courseId: string, title: string, summary: string) => void;
  deleteTopic: (courseId: string, topicId: string) => void;
  moveTopic: (courseId: string, topicId: string, direction: 'up' | 'down') => void;
  addMaterial: (courseId: string, item: Omit<MaterialItem, 'id' | 'uploadedBy' | 'uploadedAt'>) => void;
  deleteMaterial: (courseId: string, materialId: string) => void;
  addQuiz: (quiz: Omit<Quiz, 'id' | 'attempts'>) => Quiz;
  toggleQuizStatus: (quizId: string) => void;
  deleteQuiz: (quizId: string) => void;
  recordQuizAttempt: (quizId: string, answers: number[]) => QuizAttempt | null;
  submitAssignment: (assignmentId: string, text: string) => void;
  enrollLearnerInCourse: (courseId: string, memberId: string) => void;
  removeLearnerFromCourse: (courseId: string, memberId: string) => void;
  createInvitation: (email: string, role: UserRole) => Invitation;
  deleteInvitation: (inviteId: string) => void;
  updateMemberRole: (memberId: string, role: UserRole) => void;
  updateOrgSettings: (name: string, workspace: string) => void;
  appendTutorMessage: (courseId: string, message: Omit<TutorMessage, 'id' | 'timestamp'>) => void;
  clearTutorHistory: (courseId: string) => void;
  trackAiRequest: (inputTokens: number, outputTokens: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ML';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function loadInitialData(): AppDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDataState;
      if (parsed && Array.isArray(parsed.courses) && Array.isArray(parsed.members)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return SEED_STATE;
}

function loadInitialSession(): SessionState | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionState;
      if (parsed && parsed.isAuthenticated && parsed.userId) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppDataState>(loadInitialData);
  const [session, setSession] = useState<SessionState | null>(loadInitialSession);
  const [screen, setScreen] = useState<ScreenId>(() => {
    const params = new URLSearchParams(window.location.search);
    const screenParam = params.get('screen') as ScreenId | null;
    if (screenParam) return screenParam;
    return loadInitialSession()?.isAuthenticated ? 'dashboard' : 'landing';
  });
  const [selectedCourseId, setSelectedCourseId] = useState<string>('c1');
  const [selectedCourseTab, setSelectedCourseTab] = useState<CourseTab>('overview');
  const [selectedInviteToken, setSelectedInviteToken] = useState<string>('ravi-learner-2026');
  const [tutorPrefill, setTutorPrefill] = useState<string>('');
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [session]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const activeOrg = useMemo(
    () => data.organisations.find((o) => o.id === data.activeOrgId) ?? data.organisations[0],
    [data.organisations, data.activeOrgId]
  );

  const currentUser = useMemo<UserProfile | null>(() => {
    if (!session) return null;
    const matched = data.members.find((m) => m.id === session.userId);
    if (matched) return { ...matched, role: session.role };
    const fallback = data.members.find((m) => m.role === session.role) ?? data.members[0];
    return fallback ? { ...fallback, role: session.role } : null;
  }, [session, data.members]);

  const showToast = (message: string, tone: ToastState['tone'] = 'success') => {
    setToast({ message, tone });
  };

  const dismissToast = () => setToast(null);

  const navigate: AppContextValue['navigate'] = (nextScreen, options) => {
    if (options?.courseId) setSelectedCourseId(options.courseId);
    if (options?.tab) setSelectedCourseTab(options.tab);
    else if (nextScreen === 'course-detail') setSelectedCourseTab('overview');
    if (options?.inviteToken) setSelectedInviteToken(options.inviteToken);
    if (options?.tutorPrompt) setTutorPrefill(options.tutorPrompt);
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login: AppContextValue['login'] = (email, password, preferredRole) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Enter a valid work email address.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Enter your password to continue.' };
    }

    const found = data.members.find((m) => m.email.toLowerCase() === cleanEmail);
    if (found) {
      const role = preferredRole ?? found.role;
      setSession({ isAuthenticated: true, userId: found.id, role });
      setScreen('dashboard');
      showToast(`Signed in as ${found.name} (${role}).`);
      return { ok: true };
    }

    const role: UserRole =
      preferredRole ??
      (cleanEmail.includes('trainer')
        ? 'trainer'
        : cleanEmail.includes('learner')
        ? 'learner'
        : 'admin');
    const defaultMember = data.members.find((m) => m.role === role) ?? data.members[0];
    setSession({ isAuthenticated: true, userId: defaultMember.id, role });
    setScreen('dashboard');
    showToast(`Signed in as ${defaultMember.name}.`);
    return { ok: true };
  };

  const signup: AppContextValue['signup'] = (fullName, email, password) => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Enter your full name and a valid email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }

    const existing = data.members.find((m) => m.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { ok: false, error: 'An account with this email already exists. Please log in.' };
    }

    const userId = 'u-' + Date.now();
    const newUser: UserProfile = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      role: 'learner',
      initials: makeInitials(cleanName),
      orgId: activeOrg.id,
      status: 'Active',
      joinedAt: 'Just now',
      enrolledCourseIds: data.courses.slice(0, 2).map((c) => c.id),
    };

    setData((prev) => ({
      ...prev,
      members: [newUser, ...prev.members],
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'person_add',
          tone: 'secondary',
          text: `${cleanName} created an account.`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));

    setSession({ isAuthenticated: true, userId, role: 'learner' });
    setScreen('dashboard');
    showToast(`Welcome to Meridian Learn, ${cleanName}.`);
    return { ok: true };
  };

  const acceptInvite: AppContextValue['acceptInvite'] = (token, fullName, password) => {
    if (!fullName.trim()) {
      return { ok: false, error: 'Enter your full name to continue.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }

    const inv =
      data.invitations.find((i) => i.token === token) ?? data.invitations[0];
    const userId = 'u-' + Date.now();
    const role: UserRole = inv?.role ?? 'learner';
    const newUser: UserProfile = {
      id: userId,
      name: fullName.trim(),
      email: inv?.email ?? 'ravi@acme.ai',
      role,
      initials: makeInitials(fullName),
      orgId: inv?.orgId ?? data.activeOrgId,
      status: 'Active',
      joinedAt: 'Just now',
      enrolledCourseIds: ['c1'],
    };

    setData((prev) => ({
      ...prev,
      members: [newUser, ...prev.members],
      invitations: prev.invitations.map((i) =>
        i.id === inv?.id ? { ...i, status: 'Accepted' } : i
      ),
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'person_add',
          tone: 'primary',
          text: `${newUser.name} accepted their invitation.`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));

    setSession({ isAuthenticated: true, userId, role });
    setScreen('dashboard');
    showToast(`Welcome to ${inv?.orgName ?? activeOrg.name}, ${newUser.name}!`);
    return { ok: true };
  };

  const switchRole = (role: UserRole) => {
    const match = data.members.find((m) => m.role === role) ?? data.members[0];
    setSession({ isAuthenticated: true, userId: match.id, role });
    showToast(`Switched preview role to ${role.charAt(0).toUpperCase() + role.slice(1)}.`, 'info');
  };

  const switchOrg = (orgId: string) => {
    setData((prev) => ({ ...prev, activeOrgId: orgId }));
    const org = data.organisations.find((o) => o.id === orgId);
    if (org) showToast(`Switched workspace to ${org.name}.`, 'info');
  };

  const logout = () => {
    setSession(null);
    setScreen('login');
  };

  const createCourse = (title: string, description: string): Course => {
    const course: Course = {
      id: 'c-' + Date.now(),
      orgId: data.activeOrgId,
      title: title.trim(),
      description: description.trim() || 'Organisation learning course.',
      creator: currentUser?.name ?? 'Sana Tiwari',
      icon: 'menu_book',
      accent: 'primary',
      enrolledCount: 0,
      enrolledMemberIds: [],
      topics: [],
      materials: [],
    };
    setData((prev) => ({
      ...prev,
      courses: [course, ...prev.courses],
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'menu_book',
          tone: 'primary',
          text: `Course "${course.title}" was created.`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));
    showToast('Course created successfully.');
    return course;
  };

  const updateCourse = (courseId: string, title: string, description: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, title: title.trim(), description: description.trim() } : c
      ),
    }));
    showToast('Course updated successfully.');
  };

  const deleteCourse = (courseId: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
      quizzes: prev.quizzes.filter((q) => q.courseId !== courseId),
      assignments: prev.assignments.filter((a) => a.courseId !== courseId),
    }));
    if (selectedCourseId === courseId) {
      setSelectedCourseId(data.courses.find((c) => c.id !== courseId)?.id ?? 'c1');
    }
    showToast('Course deleted.');
  };

  const addTopic = (courseId: string, title: string, summary: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const nextTopic: Topic = {
          id: 't-' + Date.now(),
          order: c.topics.length + 1,
          title: title.trim(),
          summary: summary.trim() || 'Structured course topic.',
        };
        return { ...c, topics: [...c.topics, nextTopic] };
      }),
    }));
    showToast('Topic added.');
  };

  const deleteTopic = (courseId: string, topicId: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const filtered = c.topics
          .filter((t) => t.id !== topicId)
          .map((t, i) => ({ ...t, order: i + 1 }));
        return { ...c, topics: filtered };
      }),
    }));
    showToast('Topic removed.');
  };

  const moveTopic = (courseId: string, topicId: string, direction: 'up' | 'down') => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const idx = c.topics.findIndex((t) => t.id === topicId);
        if (idx === -1) return c;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= c.topics.length) return c;
        const copy = [...c.topics];
        const [item] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, item);
        return { ...c, topics: copy.map((t, i) => ({ ...t, order: i + 1 })) };
      }),
    }));
  };

  const addMaterial = (
    courseId: string,
    item: Omit<MaterialItem, 'id' | 'uploadedBy' | 'uploadedAt'>
  ) => {
    const mat: MaterialItem = {
      ...item,
      id: 'm-' + Date.now(),
      uploadedBy: currentUser?.name ?? 'Sana Tiwari',
      uploadedAt: 'Just now',
    };
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, materials: [mat, ...c.materials] } : c
      ),
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'check_circle',
          tone: 'success',
          text: `Material "${mat.title}" added to course.`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));
    showToast(`Uploaded "${mat.title}".`);
  };

  const deleteMaterial = (courseId: string, materialId: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, materials: c.materials.filter((m) => m.id !== materialId) } : c
      ),
    }));
    showToast('Material removed.');
  };

  const addQuiz = (quizInput: Omit<Quiz, 'id' | 'attempts'>): Quiz => {
    const quiz: Quiz = {
      ...quizInput,
      id: 'q-' + Date.now(),
      attempts: [],
    };
    setData((prev) => ({
      ...prev,
      quizzes: [quiz, ...prev.quizzes],
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'quiz',
          tone: 'secondary',
          text: `Quiz "${quiz.title}" created (${quiz.status}).`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));
    showToast(`Quiz "${quiz.title}" saved.`);
    return quiz;
  };

  const toggleQuizStatus = (quizId: string) => {
    setData((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) =>
        q.id === quizId
          ? { ...q, status: q.status === 'Published' ? 'Draft' : 'Published' }
          : q
      ),
    }));
    showToast('Quiz status updated.');
  };

  const deleteQuiz = (quizId: string) => {
    setData((prev) => ({
      ...prev,
      quizzes: prev.quizzes.filter((q) => q.id !== quizId),
    }));
    showToast('Quiz deleted.');
  };

  const recordQuizAttempt = (quizId: string, answers: number[]): QuizAttempt | null => {
    const quiz = data.quizzes.find((q) => q.id === quizId);
    if (!quiz) return null;
    const correctCount = quiz.questions.reduce(
      (sum, question, idx) => sum + (answers[idx] === question.correctIndex ? 1 : 0),
      0
    );
    const totalCount = quiz.questions.length || 1;
    const scorePercent = Math.round((correctCount / totalCount) * 100);
    const attempt: QuizAttempt = {
      id: 'att-' + Date.now(),
      userId: currentUser?.id ?? 'u-learner',
      userName: currentUser?.name ?? 'Asha Kulkarni',
      scorePercent,
      correctCount,
      totalCount,
      completedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      answers,
    };
    setData((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) =>
        q.id === quizId ? { ...q, attempts: [attempt, ...q.attempts] } : q
      ),
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'quiz',
          tone: 'success',
          text: `${attempt.userName} scored ${scorePercent}% on "${quiz.title}".`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));
    return attempt;
  };

  const submitAssignment = (assignmentId: string, text: string) => {
    setData((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              submittedByMe: true,
              submissionText: text.trim(),
              submissionsCount: a.submittedByMe ? a.submissionsCount : a.submissionsCount + 1,
            }
          : a
      ),
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'assignment_turned_in',
          tone: 'secondary',
          text: `${currentUser?.name ?? 'Learner'} submitted an assignment.`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));
    showToast('Assignment submitted.');
  };

  const enrollLearnerInCourse = (courseId: string, memberId: string) => {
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
    showToast('Learner enrolled in course.');
  };

  const removeLearnerFromCourse = (courseId: string, memberId: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId || !c.enrolledMemberIds.includes(memberId)) return c;
        return {
          ...c,
          enrolledMemberIds: c.enrolledMemberIds.filter((id) => id !== memberId),
          enrolledCount: Math.max(0, c.enrolledCount - 1),
        };
      }),
    }));
    showToast('Learner removed from course.');
  };

  const createInvitation = (email: string, role: UserRole): Invitation => {
    const token = `${email.split('@')[0].replace(/[^a-z0-9]/gi, '')}-${Date.now().toString(36)}`;
    const inv: Invitation = {
      id: 'inv-' + Date.now(),
      orgId: activeOrg.id,
      orgName: activeOrg.name,
      orgInitials: activeOrg.initials,
      email: email.trim().toLowerCase(),
      role,
      status: 'Pending',
      invitedBy: currentUser?.name ?? 'Sana Tiwari',
      createdAt: 'Just now',
      token,
    };
    setData((prev) => ({
      ...prev,
      invitations: [inv, ...prev.invitations],
      activities: [
        {
          id: 'act-' + Date.now(),
          icon: 'mail',
          tone: 'primary',
          text: `Invitation sent to ${inv.email} (${inv.role}).`,
          timeAgo: 'Just now',
        },
        ...prev.activities,
      ],
    }));
    showToast(`Invitation created for ${inv.email}.`);
    return inv;
  };

  const deleteInvitation = (inviteId: string) => {
    setData((prev) => ({
      ...prev,
      invitations: prev.invitations.filter((i) => i.id !== inviteId),
    }));
    showToast('Invitation revoked.');
  };

  const updateMemberRole = (memberId: string, role: UserRole) => {
    setData((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
    }));
    showToast('Member role updated.');
  };

  const updateOrgSettings = (name: string, workspace: string) => {
    setData((prev) => ({
      ...prev,
      organisations: prev.organisations.map((o) =>
        o.id === prev.activeOrgId
          ? { ...o, name: name.trim(), workspace: workspace.trim(), initials: makeInitials(name) }
          : o
      ),
    }));
    showToast('Organisation settings saved.');
  };

  const appendTutorMessage = (
    courseId: string,
    message: Omit<TutorMessage, 'id' | 'timestamp'>
  ) => {
    const msg: TutorMessage = {
      ...message,
      id: 'tm-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      timestamp: nowTimeLabel(),
    };
    setData((prev) => ({
      ...prev,
      tutorHistory: {
        ...prev.tutorHistory,
        [courseId]: [...(prev.tutorHistory[courseId] ?? []), msg],
      },
    }));
  };

  const clearTutorHistory = (courseId: string) => {
    setData((prev) => ({
      ...prev,
      tutorHistory: {
        ...prev.tutorHistory,
        [courseId]: [],
      },
    }));
    showToast('Conversation cleared.', 'info');
  };

  const trackAiRequest = (inputTokens: number, outputTokens: number) => {
    setData((prev) => ({
      ...prev,
      aiRequestsCount: prev.aiRequestsCount + 1,
      aiInputTokens: prev.aiInputTokens + inputTokens,
      aiOutputTokens: prev.aiOutputTokens + outputTokens,
    }));
  };

  return (
    <AppContext.Provider
      value={{
        data,
        session,
        currentUser,
        activeOrg,
        screen,
        selectedCourseId,
        selectedCourseTab,
        selectedInviteToken,
        tutorPrefill,
        toast,
        navigate,
        setSelectedCourseTab,
        clearTutorPrefill: () => setTutorPrefill(''),
        showToast,
        dismissToast,
        login,
        signup,
        acceptInvite,
        switchRole,
        switchOrg,
        logout,
        createCourse,
        updateCourse,
        deleteCourse,
        addTopic,
        deleteTopic,
        moveTopic,
        addMaterial,
        deleteMaterial,
        addQuiz,
        toggleQuizStatus,
        deleteQuiz,
        recordQuizAttempt,
        submitAssignment,
        enrollLearnerInCourse,
        removeLearnerFromCourse,
        createInvitation,
        deleteInvitation,
        updateMemberRole,
        updateOrgSettings,
        appendTutorMessage,
        clearTutorHistory,
        trackAiRequest,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
