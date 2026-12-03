import React, { createContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AuthState, AuthUser } from '../types/auth';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebase';
import { loginWithEmail, logoutFirebase } from '../services/authService';
import { DEMO_USERS } from '../assets/demoData';
import api from '../services/api';

interface AuthContextValue extends AuthState {
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInDemo: (role: 'site_manager' | 'supervisor') => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_STORAGE_KEY = 'aarvith_demo_role';
const isDemoEnabled = import.meta.env.VITE_ENABLE_DEMO_AUTH !== 'false';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      if (isDemoEnabled) {
        const savedRole = localStorage.getItem(DEMO_STORAGE_KEY) as
          | 'site_manager'
          | 'supervisor'
          | null;
        setState({
          user: savedRole ? DEMO_USERS[savedRole] : null,
          loading: false,
          error: null,
        });
      } else {
        setState({ user: null, loading: false, error: null });
      }
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!fbUser) {
        setState({ user: null, loading: false, error: null });
        return;
      }
      try {
        const res = await api.get<AuthUser>('/auth/me');
        setState({ user: res.data, loading: false, error: null });
      } catch {
        setState({
          user: null,
          loading: false,
          error: 'Unable to verify user profile with backend.',
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed';
      setState({ user: null, loading: false, error: message });
      throw err;
    }
  }, []);

  const signInDemo = useCallback((role: 'site_manager' | 'supervisor') => {
    if (!isDemoEnabled) return;
    localStorage.setItem(DEMO_STORAGE_KEY, role);
    setState({ user: DEMO_USERS[role], loading: false, error: null });
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem(DEMO_STORAGE_KEY);
    await logoutFirebase();
    setState({ user: null, loading: false, error: null });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isDemoMode: !isFirebaseConfigured && isDemoEnabled,
        signIn,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
