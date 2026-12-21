import type { AppDataState, AuthSession } from '@/types';

export const APP_DATA_STORAGE_KEY = 'meridian_app_data_v1';
export const AUTH_SESSION_STORAGE_KEY = 'meridian_auth_session_v1';

export function loadAppData(): AppDataState | null {
  try {
    const raw = window.localStorage.getItem(APP_DATA_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppDataState;
  } catch {
    return null;
  }
}

export function saveAppData(data: AppDataState): void {
  try {
    window.localStorage.setItem(APP_DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadAuthSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.isAuthenticated || !parsed?.userId || !parsed?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession | null): void {
  try {
    if (session) {
      window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
