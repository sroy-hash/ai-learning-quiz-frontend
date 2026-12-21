import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AppDataState, AuthSession, Invitation, UserProfile, UserRole } from '@/types';
import { computeInitials, validateEmail } from '@/services/authService';
import { loadAppData, loadAuthSession, saveAppData, saveAuthSession } from '@/services/storageService';
import { createSeedAppData } from '@/data/mock';
import { useToast } from './ToastContext';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  session: AuthSession | null;
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, preferredRole?: UserRole) => AuthResult;
  signup: (fullName: string, email: string, password: string, role?: UserRole) => AuthResult;
  acceptInvite: (token: string, fullName: string, password: string) => AuthResult;
  logout: () => void;
  updateCurrentUser: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  data,
  setData,
  children,
}: {
  data: AppDataState;
  setData: React.Dispatch<React.SetStateAction<AppDataState>>;
  children: React.ReactNode;
}) {
  const { showToast } = useToast();
  const [session, setSession] = useState<AuthSession | null>(() => loadAuthSession());

  useEffect(() => {
    saveAuthSession(session);
  }, [session]);

  const currentUser = session?.isAuthenticated
    ? data.members.find((m) => m.id === session.userId) ??
      data.members.find((m) => m.role === session.role) ??
      null
    : null;

  const login = useCallback(
    (email: string, password: string, preferredRole?: UserRole): AuthResult => {
      const cleanEmail = email.trim().toLowerCase();
      if (!validateEmail(cleanEmail)) {
        return { ok: false, error: 'Enter a valid work email address.' };
      }
      if (!password || password.length < 4) {
        return { ok: false, error: 'Enter your password (at least 4 characters) to continue.' };
      }

      const found = data.members.find((m) => m.email.toLowerCase() === cleanEmail);
      if (found) {
        const role = preferredRole ?? found.role;
        setSession({ isAuthenticated: true, userId: found.id, role });
        showToast(`Signed in as ${found.name} (${role}).`, 'success');
        return { ok: true };
      }

      const role: UserRole =
        preferredRole ??
        (cleanEmail.includes('trainer')
          ? 'trainer'
          : cleanEmail.includes('learner')
          ? 'learner'
          : 'admin');
      const fallback = data.members.find((m) => m.role === role) ?? data.members[0];
      setSession({ isAuthenticated: true, userId: fallback.id, role });
      showToast(`Signed in as demo ${role} (${fallback.name}).`, 'success');
      return { ok: true };
    },
    [data.members, showToast]
  );

  const signup = useCallback(
    (fullName: string, email: string, password: string, role: UserRole = 'admin'): AuthResult => {
      const cleanName = fullName.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!validateEmail(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid work email address.' };
      }
      if (password.length < 8) {
        return { ok: false, error: 'Password must be at least 8 characters long.' };
      }

      const existing = data.members.find((m) => m.email.toLowerCase() === cleanEmail);
      if (existing) {
        setSession({ isAuthenticated: true, userId: existing.id, role: existing.role });
        showToast(`Welcome back, ${existing.name}!`, 'success');
        return { ok: true };
      }

      const newUser: UserProfile = {
        id: `u-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        role,
        initials: computeInitials(cleanName),
        orgId: data.activeOrgId,
        status: 'Active',
        joinedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        }),
        enrolledCourseIds: ['c1', 'c2'],
        designation: role === 'admin' ? 'Platform Administrator' : role === 'trainer' ? 'Trainer' : 'Learner',
        cohort: role === 'learner' ? 'Cohort 2026-Q4 · Applied AI' : undefined,
      };

      setData((prev) => ({
        ...prev,
        members: [...prev.members, newUser],
        activities: [
          {
            id: `act-${Date.now()}`,
            icon: 'person_add',
            tone: 'success',
            text: `${cleanName} joined the workspace as ${role}.`,
            timeAgo: 'Just now',
            role: 'admin',
          },
          ...prev.activities,
        ],
      }));
      setSession({ isAuthenticated: true, userId: newUser.id, role });
      showToast(`Account created! Welcome, ${cleanName}.`, 'success');
      return { ok: true };
    },
    [data.activeOrgId, data.members, setData, showToast]
  );

  const acceptInvite = useCallback(
    (token: string, fullName: string, password: string): AuthResult => {
      const cleanName = fullName.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (password.length < 8) {
        return { ok: false, error: 'Password must be at least 8 characters long.' };
      }

      const invite: Invitation | undefined = data.invitations.find((i) => i.token === token);
      const role: UserRole = invite?.role ?? 'learner';
      const email = invite?.email ?? `${cleanName.toLowerCase().replace(/\s+/g, '.')}@nisum.com`;

      const existing = data.members.find((m) => m.email.toLowerCase() === email.toLowerCase());
      const userId = existing?.id ?? `u-${Date.now()}`;

      setData((prev) => ({
        ...prev,
        invitations: prev.invitations.map((inv) =>
          inv.token === token ? { ...inv, status: 'Accepted' } : inv
        ),
        members: existing
          ? prev.members
          : [
              ...prev.members,
              {
                id: userId,
                name: cleanName,
                email,
                role,
                initials: computeInitials(cleanName),
                orgId: invite?.orgId ?? prev.activeOrgId,
                status: 'Active',
                joinedAt: 'Just now',
                enrolledCourseIds: ['c1', 'c2'],
              },
            ],
      }));

      setSession({ isAuthenticated: true, userId, role });
      showToast(`Invitation accepted! Welcome, ${cleanName}.`, 'success');
      return { ok: true };
    },
    [data.invitations, setData, showToast]
  );

  const logout = useCallback(() => {
    setSession(null);
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  const updateCurrentUser = useCallback(
    (patch: Partial<UserProfile>) => {
      if (!currentUser) return;
      setData((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === currentUser.id
            ? {
                ...m,
                ...patch,
                initials: patch.name ? computeInitials(patch.name) : m.initials,
              }
            : m
        ),
      }));
      showToast('Profile updated.', 'success');
    },
    [currentUser, setData, showToast]
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        currentUser,
        isAuthenticated: Boolean(session?.isAuthenticated && currentUser),
        login,
        signup,
        acceptInvite,
        logout,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function useInitialAppData() {
  const [data, setData] = useState<AppDataState>(() => loadAppData() ?? createSeedAppData());

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  return { data, setData };
}
