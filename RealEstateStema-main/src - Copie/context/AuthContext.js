// Shares the logged-in user with all the screens: useAuth().
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import * as authService from '../services/authService';
import { ROLE_LABELS } from '../utils/format';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // undefined = not known yet (app starting), null = nobody logged in
  const [session, setSession] = useState(undefined);
  const [loadedProfile, setLoadedProfile] = useState({ userId: null, profile: null });
  const [chosenRole, setChosenRole] = useState(null);
  const [roleError, setRoleError] = useState('');

  // 1. Follow the login state (app start, login, logout)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. When a user is logged in, load their profile (name + role)
  const userId = session?.user?.id ?? null;
  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    authService
      .getProfile(userId)
      .then((profile) => {
        if (cancelled) return;
        // wrong user type chosen on Login: log out again
        if (chosenRole && profile.role !== chosenRole) {
          setRoleError(
            `This account is a ${ROLE_LABELS[profile.role]} account. Choose “${ROLE_LABELS[profile.role]}” to log in.`
          );
          authService.signOut();
          return;
        }
        setLoadedProfile({ userId, profile });
      })
      .catch(() => {
        if (!cancelled) setLoadedProfile({ userId, profile: null });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, chosenRole]);

  async function signIn(email, password, role) {
    setRoleError('');
    setChosenRole(role);
    await authService.signIn(email, password);
  }

  const profileIsForThisUser = userId !== null && loadedProfile.userId === userId;
  const value = {
    session: session ?? null,
    profile: profileIsForThisUser ? loadedProfile.profile : null,
    loading: session === undefined || (userId !== null && !profileIsForThisUser),
    signIn,
    roleError,
    signUp: authService.signUp,
    signOut: authService.signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth() must be used inside <AuthProvider>');
  return context;
}
