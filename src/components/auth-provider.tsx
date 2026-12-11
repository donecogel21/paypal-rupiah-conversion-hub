import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

type AuthValue = { user: User | null; isAdmin: boolean; ready: boolean; signOut: () => Promise<void> };
const AuthContext = createContext<AuthValue>({ user: null, isAdmin: false, ready: false, signOut: async () => {} });

// The app's only auth listener: it keeps the header in step with the session and refreshes
// cached data when the signed-in person changes.
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const userId = user?.id;

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  useEffect(() => {
    if (!userId) { setIsAdmin(false); return; }
    let cancelled = false;
    void supabase.rpc('has_role', { _user_id: userId, _role: 'admin' }).then(({ data }) => {
      if (!cancelled) setIsAdmin(data === true);
    });
    return () => { cancelled = true; };
  }, [userId]);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: '/auth', replace: true });
  };

  return <AuthContext.Provider value={{ user, isAdmin, ready, signOut }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
