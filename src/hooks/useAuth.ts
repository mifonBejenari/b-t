import { useState, useCallback } from 'react';
import type { AuthView, Session } from '../types';
import * as storage from '../store/storage';

export function useAuth() {
  const [session, setSessionState] = useState<Session | null>(() =>
    storage.getSession(),
  );
  const [authView, setAuthView] = useState<AuthView>('login');

  const login = useCallback((userId: string) => {
    storage.setSession(userId);
    setSessionState(storage.getSession());
  }, []);

  const logout = useCallback(() => {
    storage.clearSession();
    setSessionState(null);
    setAuthView('login');
  }, []);

  const isLoggedIn = session !== null;
  const userId = session?.userId ?? null;

  return { isLoggedIn, userId, authView, setAuthView, login, logout };
}
