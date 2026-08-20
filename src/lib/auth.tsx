import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import type { AdminInfo, Student } from './types';

type SessionMode = 'student' | 'admin' | null;

interface AuthContextValue {
  mode: SessionMode;
  student: Student | null;
  admin: AdminInfo | null;
  loading: boolean;
  signInStudent: (roomNumber: string, name: string) => Promise<{ error?: string }>;
  signInAdmin: (username: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Derive a stable internal email from a room number so we can use Supabase email/password
// auth without exposing real student emails. Students never see this.
function emailFor(roomNumber: string): string {
  const slug = roomNumber.toLowerCase().replace(/[^a-z0-9]/g, '');
  return `h2-${slug}@gecbuxar-h2.internal`;
}
const PASSWORD_SECRET = 'gecbuxar-h2-mess-2024';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<SessionMode>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [admin, setAdmin] = useState<AdminInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    // Restore admin from localStorage
    const storedAdmin = localStorage.getItem('h2-admin');
    if (storedAdmin) {
      try {
        const parsed = JSON.parse(storedAdmin) as AdminInfo;
        if (mounted) {
          setAdmin(parsed);
          setMode('admin');
        }
      } catch {
        localStorage.removeItem('h2-admin');
      }
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      if (data.session) {
        const { data: profile } = await supabase
          .from('students')
          .select('id, hostel_id, room_number, name')
          .eq('id', data.session.user.id)
          .maybeSingle();
        if (profile && mounted) {
          setStudent(profile as Student);
          setMode('student');
        }
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (!session) {
          setStudent(null);
          if (mounted && !admin) setMode(null);
          return;
        }
        const { data: profile } = await supabase
          .from('students')
          .select('id, hostel_id, room_number, name')
          .eq('id', session.user.id)
          .maybeSingle();
        if (profile && mounted) {
          setStudent(profile as Student);
          setMode('student');
        }
      })();
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [admin]);

  const signInStudent: AuthContextValue['signInStudent'] = async (roomNumber, name) => {
    const email = emailFor(roomNumber);
    const password = `${PASSWORD_SECRET}:h2-${roomNumber.toLowerCase()}`;
    // Try sign in first
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (!signInError) {
      return {};
    }
    // If user doesn't exist, sign up (create account + profile)
    if (signInError.message.toLowerCase().includes('invalid login credentials')) {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) return { error: signUpError.message };
      const userId = signUpData.user?.id;
      if (!userId) return { error: 'Could not create account.' };
      const { error: profileError } = await supabase.from('students').insert({
        id: userId,
        hostel_id: `H2-${roomNumber}`,
        room_number: roomNumber,
        name,
      });
      if (profileError) {
        return { error: 'Account created but profile save failed: ' + profileError.message };
      }
      return {};
    }
    return { error: signInError.message };
  };

  const signInAdmin: AuthContextValue['signInAdmin'] = async (username, password) => {
    const fnUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-api?action=login`;
    const res = await fetch(fnUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error ?? 'Login failed' };
    localStorage.setItem('h2-admin', JSON.stringify(data.admin));
    setAdmin(data.admin as AdminInfo);
    setMode('admin');
    return {};
  };

  const signOut = async () => {
    if (mode === 'admin') {
      localStorage.removeItem('h2-admin');
      setAdmin(null);
      setMode(null);
    } else {
      await supabase.auth.signOut();
      setStudent(null);
      setMode(null);
    }
  };

  return (
    <AuthContext.Provider value={{ mode, student, admin, loading, signInStudent, signInAdmin, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
